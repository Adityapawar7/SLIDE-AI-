import React, { useState, useRef } from 'react';
import { type Template } from '@/constants';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  SlidersHorizontal,
  Link2,
  FileText,
  X,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  Users,
  Target,
  LayoutList,
  Eye,
} from 'lucide-react';
import {
  useSlideStore,
  AI_ENGINE_OPTIONS,
  type AIModelEngine,
} from '@/store/slideStore';
import {
  parseDocumentFileClientSide,
  ingestUrlContent,
  sanitizeTopicText,
  normalizeTopicAndSuggestAngles,
  generatePresentationOutline,
  AGENTIC_LAYOUT_META,
  SCOPING_AUDIENCE_OPTIONS,
  type IngestedDocumentResult,
  type OutlineSlideItem,
  type AgenticLayoutType,
} from '@/lib/geminiService';
import { toast } from 'sonner';

interface GeneratorSectionProps {
  topic: string;
  setTopic: (topic: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  selectedTemplate: string;
  setSelectedTemplate: (template: string) => void;
  templates: Template[];
  handleGenerate: (options?: {
    slideCount?: number;
    tone?: string;
    model?: AIModelEngine;
    descriptionOverride?: string;
    normalizedTopic?: string;
    audience?: string;
    angle?: string;
    outline?: OutlineSlideItem[];
  }) => void;
  isGenerating: boolean;
  generationProgress: number;
}

const EXAMPLE_PROMPTS = [
  {
    label: 'Series A Pitch Deck',
    prompt: 'Series A pitch deck: B2B developer platform for real-time observability',
  },
  {
    label: 'Quarterly Product Review',
    prompt: 'Quarterly product review: enterprise expansion & reliability metrics',
  },
  {
    label: 'Design System Rollout',
    prompt: 'Design system rollout guide: principles and components for product teams',
  },
];

const TONES = [
  { id: 'executive', label: 'Executive' },
  { id: 'persuasive', label: 'Persuasive' },
  { id: 'technical', label: 'Technical' },
  { id: 'educational', label: 'Educational' },
];

const SLIDE_COUNTS: (6 | 8 | 10 | 12)[] = [6, 8, 10, 12];

export const GeneratorSection: React.FC<GeneratorSectionProps> = ({
  topic,
  setTopic,
  description,
  setDescription,
  selectedTemplate,
  setSelectedTemplate: _setSelectedTemplate,
  templates,
  handleGenerate,
  isGenerating,
  generationProgress,
}) => {
  const { selectedModel, setSelectedModel } = useSlideStore();
  const [slideCount, setSlideCount] = useState<6 | 8 | 10 | 12>(8);
  const [tone, setTone] = useState<string>('executive');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // ── 2-Stage Agentic Pipeline State (Prompt -> Stage 1 Scoping -> Stage 1 Outline Plan -> Stage 2 Synthesis) ──
  const [pipelineStage, setPipelineStage] = useState<'prompt' | 'scoping' | 'outline'>('prompt');
  const [rawSubmittedPrompt, setRawSubmittedPrompt] = useState<string>('');
  const [normalizedTopic, setNormalizedTopic] = useState<string>('');
  const [audience, setAudience] = useState<string>('Executive Stakeholders');
  const [suggestedAngles, setSuggestedAngles] = useState<string[]>([]);
  const [selectedAngle, setSelectedAngle] = useState<string>('');
  const [outlineCards, setOutlineCards] = useState<OutlineSlideItem[]>([]);
  const [isGeneratingOutline, setIsGeneratingOutline] = useState<boolean>(false);

  // Feature 1: Multi-Format Document & URL Ingestion State
  const [ingestUrl, setIngestUrl] = useState<string>('');
  const [isIngesting, setIsIngesting] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [ingestedSource, setIngestedSource] = useState<IngestedDocumentResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTemplate = templates.find((t) => t.id === selectedTemplate) || templates[0];
  const activeEngine =
    AI_ENGINE_OPTIONS.find((m) => m.id === selectedModel) || AI_ENGINE_OPTIONS[0];
  void _setSelectedTemplate;

  const getPhaseStatusLabel = () => {
    if (generationProgress < 35) {
      return `Step 1 of 3 · ${activeEngine.badge}: Validating approved outline & narrative arc...`;
    }
    if (generationProgress < 75) {
      return `Step 2 of 3 · Synthesizing ${outlineCards.length || slideCount} structured slides via responseSchema...`;
    }
    if (generationProgress < 100) {
      return `Step 3 of 3 · Applying ${activeTemplate?.name || 'Editorial'} visual layout & art direction...`;
    }
    return 'Presentation ready · Opening SlideAI Studio Editor...';
  };

  const handleFileUpload = async (file: File) => {
    setIsIngesting(true);
    try {
      const result = await parseDocumentFileClientSide(file);
      const cleanFallback =
        file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() ||
        'Executive Strategy Briefing';
      const safeTopic = sanitizeTopicText(result.suggestedTopic, cleanFallback);
      setIngestedSource({ ...result, suggestedTopic: safeTopic });
      setTopic(safeTopic);
      setDescription(result.extractedSummary);
      toast.success(
        `Extracted ${result.wordCount} words & key metrics from "${result.sourceName}"`
      );
    } catch {
      toast.error('Could not parse document. Try a .txt, .md, .csv, .json, .pdf, or .docx file.');
    } finally {
      setIsIngesting(false);
    }
  };

  const handleUrlIngest = async () => {
    const clean = ingestUrl.trim();
    if (!clean) {
      toast.error('Please enter a URL to extract.');
      return;
    }
    setIsIngesting(true);
    try {
      const result = await ingestUrlContent(clean);
      setIngestedSource(result);
      setTopic(result.suggestedTopic);
      setDescription(result.extractedSummary);
      setIngestUrl('');
      toast.success(`Parsed thesis & structure from ${result.sourceName}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to parse URL.');
    } finally {
      setIsIngesting(false);
    }
  };

  // Step 1A Trigger: Normalize spelling & intent and open the 3-Question Scoping Card
  const handleStartScoping = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGenerating || isGeneratingOutline) return;

    const rawTrimmed = topic.trim();
    if (!rawTrimmed) {
      toast.error('Please enter a presentation topic to begin.');
      return;
    }

    const cleanedRaw = sanitizeTopicText(
      rawTrimmed,
      ingestedSource?.sourceName?.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') ||
        'Executive Strategy Briefing'
    );

    const scoped = normalizeTopicAndSuggestAngles(cleanedRaw, description);
    setRawSubmittedPrompt(rawTrimmed);
    setNormalizedTopic(scoped.normalizedTopic);
    setSuggestedAngles(scoped.suggestedAngles);
    setSelectedAngle(scoped.suggestedAngles[0] || '');

    // Default audience based on selected tone
    if (tone === 'technical') {
      setAudience('Technical Builders');
    } else if (tone === 'educational') {
      setAudience('Beginners & Curious Professionals');
    } else if (tone === 'persuasive') {
      setAudience('Investors');
    } else {
      setAudience('Executive Stakeholders');
    }

    setPipelineStage('scoping');
  };

  // Step 1B Trigger: Call /api/generate-outline and open "Review the Plan"
  const handleRequestOutline = async () => {
    if (isGeneratingOutline || isGenerating) return;
    const effectiveTopic = normalizedTopic.trim() || topic.trim();
    if (!effectiveTopic) {
      toast.error('Please provide a presentation topic.');
      return;
    }

    setIsGeneratingOutline(true);
    try {
      const result = await generatePresentationOutline({
        topic: effectiveTopic,
        audience,
        angle: selectedAngle || suggestedAngles[0] || 'Strategic Overview & Execution',
        deckDepth: slideCount,
        description,
        model: selectedModel,
      });

      setNormalizedTopic(result.normalizedTopic || effectiveTopic);
      if (result.suggestedAngles && result.suggestedAngles.length > 0) {
        setSuggestedAngles(result.suggestedAngles);
      }
      setOutlineCards(result.outline);
      setTopic(result.normalizedTopic || effectiveTopic);
      setPipelineStage('outline');
      toast.success(`Generated ${result.outline.length}-slide plan ready for review!`);
    } catch {
      toast.error('Failed to generate outline plan.');
    } finally {
      setIsGeneratingOutline(false);
    }
  };

  // Outline Editing Handlers
  const handleUpdateCardTitle = (index: number, newTitle: string) => {
    setOutlineCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, title: newTitle } : card))
    );
  };

  const handleUpdateCardLayout = (index: number, newLayout: AgenticLayoutType) => {
    setOutlineCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, layoutType: newLayout } : card))
    );
  };

  const handleUpdateCardKeyPoint = (cardIdx: number, pointIdx: number, val: string) => {
    setOutlineCards((prev) =>
      prev.map((card, i) => {
        if (i !== cardIdx) return card;
        const nextPoints = [...card.keyPoints];
        nextPoints[pointIdx] = val;
        return { ...card, keyPoints: nextPoints };
      })
    );
  };

  const handleAddCardKeyPoint = (cardIdx: number) => {
    setOutlineCards((prev) =>
      prev.map((card, i) =>
        i === cardIdx
          ? {
              ...card,
              keyPoints: [...card.keyPoints, `Additional supporting argument for ${card.title}`],
            }
          : card
      )
    );
  };

  const handleRemoveCardKeyPoint = (cardIdx: number, pointIdx: number) => {
    setOutlineCards((prev) =>
      prev.map((card, i) => {
        if (i !== cardIdx || card.keyPoints.length <= 1) return card;
        return {
          ...card,
          keyPoints: card.keyPoints.filter((_, pIdx) => pIdx !== pointIdx),
        };
      })
    );
  };

  const handleUpdateCardVisualConcept = (index: number, newConcept: string) => {
    setOutlineCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, visualConcept: newConcept } : card))
    );
  };

  const handleMoveCard = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= outlineCards.length) return;
    setOutlineCards((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy.map((c, idx) => ({ ...c, slideNumber: idx + 1 }));
    });
  };

  const handleDeleteCard = (index: number) => {
    if (outlineCards.length <= 2) {
      toast.error('A presentation must have at least 2 slides.');
      return;
    }
    setOutlineCards((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((c, idx) => ({ ...c, slideNumber: idx + 1 }))
    );
  };

  const handleAddCard = () => {
    setOutlineCards((prev) => {
      const nextNum = prev.length + 1;
      const newCard: OutlineSlideItem = {
        slideNumber: nextNum,
        title: `Strategic Deep-Dive: ${normalizedTopic.split(':')[0] || 'Core Dimension'}`,
        layoutType: 'PILLAR_CARDS',
        keyPoints: [
          `Key architectural capability tailored for ${audience}`,
          `Operational milestone supporting ${selectedAngle || 'our primary objective'}`,
          `Measurable quality and governance verification`,
        ],
        visualConcept: `Three-column editorial layout illustrating ${normalizedTopic.split(':')[0]}`,
      };
      return [...prev, newCard];
    });
  };

  // Stage 2 Trigger: Call /api/generate-deck with the approved outline
  const handleConfirmGenerateDeck = () => {
    if (isGenerating) return;
    const finalTopic = normalizedTopic.trim() || topic.trim() || 'Executive Presentation';
    setTopic(finalTopic);

    const cleanExisting = description
      .replace(
        /Target length:\s*\d+\s*slides\.?\s*(Tone:\s*[a-zA-Z]+\.?)?\s*(Engine:\s*[a-zA-Z0-9.-]+\.?)?/gi,
        ''
      )
      .trim();
    const metaNote = `Target length: ${outlineCards.length} slides. Tone: ${tone}. Engine: ${selectedModel}.`;
    const nextDescription = cleanExisting ? `${cleanExisting}\n\n${metaNote}` : metaNote;
    setDescription(nextDescription);

    handleGenerate({
      slideCount: outlineCards.length,
      tone,
      model: selectedModel,
      descriptionOverride: nextDescription,
      normalizedTopic: finalTopic,
      audience,
      angle: selectedAngle,
      outline: outlineCards,
    });
  };

  return (
    <div id="generator" className="scroll-mt-28 w-full max-w-3xl mx-auto">
      <div
        className={`bg-white rounded-3xl border p-5 sm:p-7 transition-colors duration-150 relative shadow-[0_20px_50px_rgba(15,23,42,0.08)] ${
          isGenerating ? 'border-[#2563EB]' : 'border-white/90'
        }`}
      >
        {/* Step Progress Header */}
        {pipelineStage !== 'prompt' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium">
              <span
                className={`px-2.5 py-1 rounded-full ${
                  pipelineStage === 'scoping'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                1. Scope intent
              </span>
              <span className="text-slate-300">→</span>
              <span
                className={`px-2.5 py-1 rounded-full ${
                  pipelineStage === 'outline'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                2. Review outline
              </span>
            </div>
            <div className="text-xs font-medium text-slate-500">
              Engine: <strong className="text-[#0F172A]">{activeEngine.badge}</strong>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════════
            STAGE 0: INITIAL PROMPT & DOCUMENT INGESTION
           ══════════════════════════════════════════════════════════════════════════ */}
        {pipelineStage === 'prompt' && (
          <form onSubmit={handleStartScoping} className="space-y-4">
            {/* Buildify AI Prompt Input Box */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className={`rounded-2xl bg-[#F4F6FA] border transition-colors duration-150 p-4 ${
                isDragOver ? 'border-[#2563EB] bg-blue-50/50' : 'border-slate-200/70'
              }`}
            >
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#2563EB] shrink-0 mt-1" />
                <textarea
                  id="deck-topic-input"
                  aria-label="Presentation Topic or Narrative Brief"
                  rows={3}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      handleStartScoping(e);
                    }
                  }}
                  disabled={isGenerating}
                  placeholder="Generate a Series A pitch deck for an autonomous cloud security platform..."
                  className="w-full bg-transparent border-0 focus:ring-0 p-0 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Ingested document badge if active */}
              {ingestedSource && (
                <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    <span className="font-semibold text-[#0F172A] truncate max-w-[220px]">
                      {ingestedSource.sourceName}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">{ingestedSource.wordCount} words parsed</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIngestedSource(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              )}

              {/* Buildify AI Bottom Action Toolbar inside Prompt Box */}
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,.csv,.json,.pdf,.docx,.doc"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={isGenerating || isIngesting}
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload PDF, DOCX, MD, TXT, CSV, or JSON"
                    className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-slate-300 flex items-center justify-center text-[#0F172A] transition-colors duration-150 cursor-pointer shrink-0"
                  >
                    {isIngesting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="h-9 px-3.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-[#0F172A] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Options ({slideCount} slides)</span>
                  </button>

                  {/* Quick-Try Prompt Pills */}
                  <div className="hidden sm:flex items-center gap-1.5">
                    {EXAMPLE_PROMPTS.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => setTopic(item.prompt)}
                        className="h-9 px-3 rounded-full bg-white/80 hover:bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-[#2563EB] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Royal Blue Pill Button (Buildify AI Exact Match) */}
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="h-10 px-6 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGenerating ? 'Generating...' : 'Generate'}</span>
                </button>
              </div>
            </div>

            {/* Expandable Options Drawer (URL Ingestion, Slide Count, Tone, Model, Notes) */}
            {showAdvanced && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      Slide count
                    </label>
                    <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border border-slate-200">
                      {SLIDE_COUNTS.map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setSlideCount(count)}
                          className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            slideCount === count
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      Narrative tone
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl border border-slate-200">
                      {TONES.slice(0, 2).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTone(item.id)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer ${
                            tone === item.id
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      AI engine
                    </label>
                    <div className="relative">
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value as AIModelEngine)}
                        className="w-full appearance-none rounded-xl bg-white border border-slate-200 px-3 py-2 pr-8 text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB] cursor-pointer truncate"
                      >
                        {AI_ENGINE_OPTIONS.map((engine) => (
                          <option key={engine.id} value={engine.id}>
                            {engine.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={ingestUrl}
                      onChange={(e) => setIngestUrl(e.target.value)}
                      placeholder="Paste web / Notion / memo URL to extract outline..."
                      className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-slate-200 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isIngesting || !ingestUrl.trim()}
                    onClick={handleUrlIngest}
                    className="h-9 px-4 rounded-xl bg-[#0F172A] hover:bg-[#2563EB] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Extract URL
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional: Paste raw metrics, bullet points, or custom outline notes..."
                  className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] resize-none"
                />
              </div>
            )}
          </form>
        )}

        {/* ══════════════════════════════════════════════════════════════════════════
            STAGE 1A: INTERACTIVE 3-QUESTION SCOPING CARD (SLIDEAI AGENTIC PIPELINE)
           ══════════════════════════════════════════════════════════════════════════ */}
        {pipelineStage === 'scoping' && (
          <div className="space-y-6">
            {/* Normalized Topic & Intent Header */}
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Stage 1 · Normalized Intent &amp; Topic Scoping
                </span>
                {rawSubmittedPrompt &&
                  rawSubmittedPrompt.toLowerCase() !== normalizedTopic.toLowerCase() && (
                    <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md font-medium">
                      Normalized from &ldquo;{rawSubmittedPrompt}&rdquo;
                    </span>
                  )}
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Presentation Headline Topic (Editable)
                </label>
                <input
                  type="text"
                  value={normalizedTopic}
                  onChange={(e) => setNormalizedTopic(e.target.value)}
                  className="w-full rounded-xl bg-white border border-slate-200/90 focus:border-[#2563EB] px-3.5 py-2.5 text-sm font-semibold text-[#152036] focus:outline-none"
                />
              </div>
            </div>

            {/* Question 1: Target Audience */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <label className="text-xs font-semibold uppercase tracking-wider text-[#152036]">
                  1. Target Audience
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCOPING_AUDIENCE_OPTIONS.map((opt) => {
                  const isSelected = audience === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAudience(opt.id)}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#2563EB] ring-2 ring-[#2563EB]/15'
                          : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#152036]">{opt.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#2563EB] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question 2: Primary Goal / Angle */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#2563EB]" />
                <label className="text-xs font-semibold uppercase tracking-wider text-[#152036]">
                  2. Primary Goal / Angle (Auto-Suggested for Topic)
                </label>
              </div>
              <div className="space-y-2">
                {suggestedAngles.map((ang, idx) => {
                  const isSelected = selectedAngle === ang;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedAngle(ang)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#2563EB] text-[#152036]'
                          : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90 text-slate-700'
                      }`}
                    >
                      <span>{ang}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#2563EB] shrink-0" />}
                    </button>
                  );
                })}
                <div className="pt-1">
                  <input
                    type="text"
                    value={selectedAngle}
                    onChange={(e) => setSelectedAngle(e.target.value)}
                    placeholder="Or customize your exact presentation angle..."
                    className="w-full rounded-xl bg-white border border-slate-200/90 focus:border-[#2563EB] px-3.5 py-2 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Question 3: Deck Depth */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <LayoutList className="w-4 h-4 text-[#2563EB]" />
                <label className="text-xs font-semibold uppercase tracking-wider text-[#152036]">
                  3. Deck Depth
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { count: 6 as const, label: '6 Slides', desc: 'Concise Executive Brief' },
                  { count: 8 as const, label: '8 Slides', desc: 'Standard Board Deck' },
                  { count: 10 as const, label: '10 Slides', desc: 'Strategic Deep-Dive' },
                  { count: 12 as const, label: '12 Slides', desc: 'Comprehensive Playbook' },
                ].map((item) => {
                  const isSelected = slideCount === item.count;
                  return (
                    <button
                      key={item.count}
                      type="button"
                      onClick={() => setSlideCount(item.count)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#2563EB] ring-2 ring-[#2563EB]/15'
                          : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#152036]">{item.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scoping Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPipelineStage('prompt')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 text-xs font-semibold text-[#152036] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Prompt</span>
              </button>

              <button
                type="button"
                disabled={isGeneratingOutline}
                onClick={handleRequestOutline}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#152036] hover:bg-[#2563EB] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer"
              >
                {isGeneratingOutline ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#00A3FF]" />
                    <span>Synthesizing Structured Outline...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#00A3FF]" />
                    <span>Generate Outline Plan ({slideCount} Slides)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════════
            STAGE 1B: "REVIEW THE PLAN" EDITABLE OUTLINE VIEW (SLIDEAI AGENTIC PIPELINE)
           ══════════════════════════════════════════════════════════════════════════ */}
        {pipelineStage === 'outline' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/90">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
                    Review the Plan · Editable Slide Outline
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] text-[11px] font-bold">
                    {outlineCards.length} Slides
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#152036] mt-0.5">{normalizedTopic}</h3>
                <p className="text-xs text-slate-500">
                  Audience: <strong className="text-[#152036]">{audience}</strong> · Angle:{' '}
                  <strong className="text-[#152036]">{selectedAngle}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddCard}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200/90 text-xs font-semibold text-[#2563EB] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Slide Card</span>
                </button>
              </div>
            </div>

            {/* Editable Outline Cards List */}
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {outlineCards.map((card, idx) => (
                <div
                  key={`${card.slideNumber}-${idx}`}
                  className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/90 transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
                      <span className="w-7 h-7 rounded-lg bg-[#152036] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => handleUpdateCardTitle(idx, e.target.value)}
                        aria-label={`Slide ${idx + 1} Title`}
                        className="flex-1 rounded-xl bg-white border border-slate-200/90 focus:border-[#2563EB] px-3 py-1.5 text-sm font-bold text-[#152036] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={card.layoutType}
                        onChange={(e) =>
                          handleUpdateCardLayout(idx, e.target.value as AgenticLayoutType)
                        }
                        aria-label={`Slide ${idx + 1} Layout Type`}
                        className="rounded-lg bg-blue-50/80 border border-blue-200/80 px-2.5 py-1.5 text-[11px] font-mono font-semibold text-[#2563EB] focus:outline-none cursor-pointer"
                      >
                        {AGENTIC_LAYOUT_META.map((meta) => (
                          <option key={meta.id} value={meta.id}>
                            {meta.id} ({meta.label})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveCard(idx, -1)}
                        title="Move slide up"
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#152036] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === outlineCards.length - 1}
                        onClick={() => handleMoveCard(idx, 1)}
                        title="Move slide down"
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#152036] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCard(idx)}
                        title="Delete slide card"
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Key Points List */}
                  <div className="pl-9 space-y-1.5">
                    {card.keyPoints.map((pt, ptIdx) => (
                      <div key={ptIdx} className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400">•</span>
                        <input
                          type="text"
                          value={pt}
                          onChange={(e) => handleUpdateCardKeyPoint(idx, ptIdx, e.target.value)}
                          className="flex-1 rounded-lg bg-white border border-slate-200/80 focus:border-[#2563EB] px-2.5 py-1 text-xs text-slate-700 focus:outline-none"
                        />
                        {card.keyPoints.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCardKeyPoint(idx, ptIdx)}
                            className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                            title="Remove point"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddCardKeyPoint(idx)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Key Point</span>
                      </button>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-1 max-w-md">
                        <Eye className="w-3 h-3 text-[#2563EB] shrink-0" />
                        <input
                          type="text"
                          value={card.visualConcept}
                          onChange={(e) => handleUpdateCardVisualConcept(idx, e.target.value)}
                          placeholder="Visual art direction concept..."
                          className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-[#2563EB] text-[11px] text-slate-600 focus:outline-none py-0.5"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Action Bar: Back to Scoping + Generate Deck CTA */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setPipelineStage('scoping')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 text-xs font-semibold text-[#152036] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Adjust Scoping</span>
                </button>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleConfirmGenerateDeck}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#152036] hover:bg-[#2563EB] disabled:opacity-60 text-white text-sm font-bold shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#00A3FF]" />
                  <span>
                    {isGenerating
                      ? `Generating deck · ${Math.round(generationProgress)}%`
                      : `Generate deck (${outlineCards.length} slides)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {isGenerating && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {/* Uiverse Preloader by narmesh_sah */}
                      <div className="preloader shrink-0" aria-hidden="true">
                        <div className="crack" />
                        <div className="crack crack2" />
                        <div className="crack crack3" />
                        <div className="crack crack4" />
                        <div className="crack crack5" />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold text-[#0F172A]">
                          {getPhaseStatusLabel()}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Synthesizing 16:9 slide layouts and executive speaker notes
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm text-[#2563EB] font-bold tabular-nums">
                      {Math.round(generationProgress)}%
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-200"
                      style={{ width: `${Math.max(4, Math.min(100, generationProgress))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
