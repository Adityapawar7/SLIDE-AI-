import React, { useState, useRef } from 'react';
import { type Template } from '@/constants';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  SlidersHorizontal,
  Upload,
  Link2,
  FileText,
  Cpu,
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
  setSelectedTemplate,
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

  const getPhase = () => {
    if (generationProgress < 35) return 'outline';
    if (generationProgress < 75) return 'slides';
    return 'design';
  };

  const currentPhase = getPhase();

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
    <div id="generator" className="scroll-mt-28 w-full max-w-4xl mx-auto">
      <div
        className={`bg-white/95 backdrop-blur-2xl rounded-3xl border p-6 md:p-8 transition-all duration-300 relative ${
          isGenerating
            ? 'border-[#00A3FF]/50 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.16)]'
            : 'border-white/95 ring-1 ring-slate-200/80 shadow-[0_24px_60px_-15px_rgba(21,32,54,0.08)]'
        }`}
      >
        {/* Minimalist Studio Header Bar + Multi-Stage Agentic Progress Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-[#152036] text-xs font-semibold tracking-tight">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              AI Presentation Studio
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
              <span
                className={`px-2 py-0.5 rounded-md ${
                  pipelineStage === 'prompt'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                1. Prompt
              </span>
              <span className="text-slate-300">→</span>
              <span
                className={`px-2 py-0.5 rounded-md ${
                  pipelineStage === 'scoping'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                2. Scope Intent
              </span>
              <span className="text-slate-300">→</span>
              <span
                className={`px-2 py-0.5 rounded-md ${
                  pipelineStage === 'outline'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                3. Review the Plan
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-[#2563EB] font-semibold">
              <Cpu className="w-3.5 h-3.5" />
              <span>{activeEngine.badge}</span>
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              Theme: <strong className="text-[#152036]">{activeTemplate?.name}</strong>
            </span>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════════
            STAGE 0: INITIAL PROMPT & DOCUMENT INGESTION
           ══════════════════════════════════════════════════════════════════════════ */}
        {pipelineStage === 'prompt' && (
          <form onSubmit={handleStartScoping} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="deck-topic-input"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Presentation Topic or Narrative Brief
                </label>
                <span className="text-xs text-slate-400">
                  Press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]">
                    ⌘ + Enter
                  </kbd>{' '}
                  to scope &amp; plan
                </span>
              </div>

              <div className="relative">
                <textarea
                  id="deck-topic-input"
                  rows={3}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      handleStartScoping(e);
                    }
                  }}
                  disabled={isGenerating}
                  placeholder="Describe your presentation topic, target audience, and key takeaways... (e.g., Series A pitch deck for an autonomous cloud security platform)"
                  className="w-full rounded-2xl bg-[#F8FAFC] hover:bg-white focus:bg-white border border-slate-200/90 focus:border-[#2563EB] px-4 py-3.5 text-[15px] text-[#152036] placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#2563EB]/10 transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Quick-Start Topic Buttons */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                  Try:
                </span>
                {EXAMPLE_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setTopic(item.prompt)}
                    className="text-left text-xs font-medium px-3.5 py-1.5 rounded-xl bg-[#F2F6F5] border border-slate-200/90 text-[#152036] hover:bg-[#2563EB]/10 hover:text-[#2563EB] hover:border-[#2563EB]/30 transition-all whitespace-nowrap cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* FEATURE 1: Multi-Format Document & URL Ingestion Bar */}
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
              className={`rounded-2xl border p-3.5 transition-all ${
                isDragOver
                  ? 'bg-blue-50/70 border-[#2563EB] border-dashed'
                  : 'bg-[#FAF8F5] border-slate-200/90'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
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
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-semibold text-[#152036] hover:text-[#2563EB] shadow-2xs transition-all cursor-pointer shrink-0"
                  >
                    {isIngesting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                    )}
                    <span>Upload Document</span>
                  </button>
                  <div className="text-[11px] text-slate-500 leading-tight">
                    <span className="font-semibold text-[#152036]">PDF, DOCX, MD, TXT, CSV, JSON</span>
                    <span className="hidden sm:inline"> · Drag &amp; drop to extract outline</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={ingestUrl}
                      disabled={isGenerating || isIngesting}
                      onChange={(e) => setIngestUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleUrlIngest();
                        }
                      }}
                      placeholder="Or paste web / Notion / memo URL..."
                      className="w-full h-9 pl-8 pr-3 rounded-xl bg-white border border-slate-200/90 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isGenerating || isIngesting || !ingestUrl.trim()}
                    onClick={handleUrlIngest}
                    className="h-9 px-3.5 rounded-xl bg-[#152036] hover:bg-[#2563EB] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Extract URL
                  </button>
                </div>
              </div>

              {ingestedSource && (
                <div className="mt-3 pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                    <span className="font-semibold text-[#152036] truncate max-w-[220px]">
                      {ingestedSource.sourceName}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">{ingestedSource.wordCount} words parsed</span>
                    {ingestedSource.keyMetrics[0] && (
                      <>
                        <span className="text-slate-400 hidden sm:inline">·</span>
                        <span className="text-[#2563EB] font-medium truncate max-w-[260px] hidden sm:inline">
                          {ingestedSource.keyMetrics[0]}
                        </span>
                      </>
                    )}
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
            </div>

            {/* Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 pt-2 border-t border-slate-100">
              <div className="lg:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Slide Count
                </label>
                <div className="grid grid-cols-4 gap-1 bg-[#F2F6F5] p-1 rounded-xl border border-slate-200/80">
                  {SLIDE_COUNTS.map((count) => {
                    const active = slideCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => setSlideCount(count)}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-white text-[#2563EB] shadow-2xs border border-slate-200/80'
                            : 'text-slate-600 hover:text-[#152036]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Narrative Tone
                </label>
                <div className="grid grid-cols-2 gap-1 bg-[#F2F6F5] p-1 rounded-xl border border-slate-200/80">
                  {TONES.slice(0, 2).map((item) => {
                    const active = tone === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => setTone(item.id)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all truncate cursor-pointer ${
                          active
                            ? 'bg-white text-[#2563EB] shadow-2xs border border-slate-200/80'
                            : 'text-slate-600 hover:text-[#152036]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Visual Theme
                </label>
                <div className="relative">
                  <select
                    value={selectedTemplate}
                    disabled={isGenerating}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full appearance-none rounded-xl bg-[#F2F6F5] hover:bg-slate-100/80 border border-slate-200/80 px-3 py-2 pr-8 text-xs font-semibold text-[#152036] focus:outline-none focus:border-[#2563EB] transition-colors cursor-pointer"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id} className="bg-white text-[#152036]">
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  AI Model Engine
                </label>
                <div className="relative">
                  <select
                    value={selectedModel}
                    disabled={isGenerating}
                    onChange={(e) => setSelectedModel(e.target.value as AIModelEngine)}
                    className="w-full appearance-none rounded-xl bg-[#F2F6F5] hover:bg-slate-100/80 border border-slate-200/80 px-3 py-2 pr-8 text-xs font-semibold text-[#2563EB] focus:outline-none focus:border-[#2563EB] transition-colors cursor-pointer truncate"
                  >
                    {AI_ENGINE_OPTIONS.map((engine) => (
                      <option key={engine.id} value={engine.id} className="bg-white text-[#152036]">
                        {engine.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Optional Context Expansion */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>
                  {showAdvanced
                    ? 'Hide additional instructions & tones'
                    : 'Add specific data points, outline notes, or tone'}
                </span>
              </button>

              {showAdvanced && (
                <div className="mt-3 space-y-3 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 mr-1">All Tones:</span>
                    {TONES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTone(item.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          tone === item.id
                            ? 'bg-[#2563EB] text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional: Paste raw metrics, bullet points, or extracted document outline..."
                    className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] resize-none"
                  />
                </div>
              )}
            </div>

            {/* Submit Action Bar */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  Powered by <strong className="text-[#152036]">{activeEngine.badge}</strong> ·{' '}
                  2-Stage Agentic Scoping &amp; Structured Synthesis
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className={`bal-rect-btn w-full sm:w-auto ${isGenerating ? 'is-generating' : ''}`}
                >
                  <div className="wind-line wind-1" />
                  <div className="wind-line wind-2" />
                  <div className="wind-line wind-3" />
                  <div className="wind-line wind-4" />
                  <div className="cloud cloud-1" />
                  <div className="cloud cloud-2" />

                  <div className="bird-wrapper">
                    <svg className="bird-svg" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                      <g className="wing-right">
                        <path
                          style={{ fill: 'var(--bal-bird-primary)' }}
                          d="M266.298,313.842c0,0,51.495,164.781,122.115,129.471c0,0,35.31,8.828,44.138-26.483c0,0,26.483,0,26.483-35.31c0,0,26.483-8.828,17.655-44.138c0,0,38.253-35.31-80.184-97.839l-131.678,0.736L266.298,313.842z"
                        />
                        <path
                          style={{ fill: 'var(--bal-bird-secondary)' }}
                          d="M301.76,393.27c-22.227-37.143-35.46-79.428-35.46-79.428l-1.472-73.564l131.678-0.736c22.382,11.817,39.154,22.658,51.659,32.476c-19.908,45.301,77.406,14.268-77.406,65.364C370.759,379.803,331.148,393.87,301.76,393.27z"
                        />
                        <path
                          style={{ fill: 'var(--bal-bird-highlight)' }}
                          d="M379.586,240.278l-114.022,1.472l-0.736,72.092c0,0,17.342-2.662,33.103-19.127c10.742-11.22,16.122-27.954,32.368-27.954c21.026,0,41.613-7.798,53.663-24.219C382.529,241.787,381.076,241.044,379.586,240.278z"
                        />
                      </g>
                      <g className="wing-left">
                        <path
                          style={{ fill: 'var(--bal-bird-primary)' }}
                          d="M245.702,313.842c0,0-51.495,164.781-122.115,129.471c0,0-35.31,8.828-44.138-26.483c0,0-26.483,0-26.483-35.31c0,0-26.483-8.828-17.655-44.138c0,0-38.253-35.31,80.184-97.839l131.678,0.736L245.702,313.842z"
                        />
                        <path
                          style={{ fill: 'var(--bal-bird-secondary)' }}
                          d="M210.24,393.27c22.227-37.143,35.46-79.428,35.46-79.428l1.472-73.564l-131.678-0.736c-22.382,11.817-39.154,22.658-51.659,32.476c19.908,45.301,77.406,14.268,77.406,65.364C141.241,379.803,180.852,393.87,210.24,393.27z"
                        />
                        <path
                          style={{ fill: 'var(--bal-bird-highlight)' }}
                          d="M132.414,240.278l114.022,1.472l0.736,72.092c0,0-17.342-2.662-33.103-19.127c-10.742-11.22-16.122-27.954-32.368-27.954c-21.026,0-41.613-7.798-53.663-24.219C129.471,241.787,130.924,241.044,132.414,240.278z"
                        />
                      </g>
                      <path
                        style={{ fill: 'var(--bal-bird-secondary)' }}
                        d="M289.103,115.957c0-25.252-20.996-45.764-33.103-65.471c-12.107,19.708-33.103,40.219-33.103,65.471c0,16.21,17.655,147.862,17.655,147.862h30.897C271.448,263.819,289.103,132.167,289.103,115.957z"
                      />
                      <path
                        style={{ fill: 'var(--bal-bird-primary)' }}
                        d="M256,428.601c0,0,26.483-52.965,26.483-105.931s-11.034-66.207-11.034-66.207h-30.897c0,0-11.034,13.241-11.034,66.207S256,428.601,256,428.601z"
                      />
                      <path
                        style={{ fill: 'var(--bal-bird-primary)' }}
                        d="M240.552,256.463c0,0-6.113,7.339-9.704,35.31h50.303c-3.591-27.971-9.704-35.31-9.704-35.31H240.552z"
                      />
                      <path
                        style={{ fill: 'var(--bal-bird-highlight)' }}
                        d="M256,50.486c-12.107,19.708-33.103,40.219-33.103,65.471c0,3.266,0.742,12.221,2.043,24.252c15.272-19.307,23.699-41.174,31.06-63.241c7.362,22.067,15.788,43.934,31.06,63.241c1.302-12.032,2.043-20.986,2.043-24.252C289.103,90.705,268.107,70.194,256,50.486z"
                      />
                    </svg>
                  </div>

                  <div className="loading-text-group">
                    <div className="loading-text">GENERATE PPT</div>
                    <div className="loading-subtext">
                      {slideCount} Slides · {activeEngine.badge} · {activeTemplate?.name}
                    </div>
                  </div>
                </button>
              </div>
            </div>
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
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#152036] hover:bg-[#2563EB] disabled:opacity-60 text-white text-sm font-bold shadow-[0_12px_30px_-6px_rgba(37,99,235,0.35)] transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#00A3FF]" />
                  <span>
                    {isGenerating
                      ? `Generating Deck · ${Math.round(generationProgress)}%`
                      : `Generate Deck (${outlineCards.length} Slides)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {isGenerating && (
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#152036]">
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#2563EB]" />
                      <span>{getPhaseStatusLabel()}</span>
                    </span>
                    <span className="font-mono text-[#2563EB] font-bold">
                      {Math.round(generationProgress)}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2563EB] via-[#00A3FF] to-[#10B981] transition-all duration-100 ease-linear rounded-full"
                      style={{ width: `${Math.max(2, Math.min(100, generationProgress))}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div
                      className={`flex items-center gap-1.5 font-semibold transition-colors duration-200 ${
                        currentPhase === 'outline' ? 'text-[#2563EB]' : 'text-[#10B981]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>1. Approved Plan</span>
                    </div>
                    <div
                      className={`flex items-center gap-1.5 font-semibold transition-colors duration-200 ${
                        currentPhase === 'slides'
                          ? 'text-[#2563EB]'
                          : generationProgress >= 75
                          ? 'text-[#10B981]'
                          : 'text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>2. Structured Synthesis</span>
                    </div>
                    <div
                      className={`flex items-center gap-1.5 font-semibold transition-colors duration-200 ${
                        generationProgress >= 100
                          ? 'text-[#10B981]'
                          : currentPhase === 'design'
                          ? 'text-[#2563EB]'
                          : 'text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>3. Visual Layout</span>
                    </div>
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
