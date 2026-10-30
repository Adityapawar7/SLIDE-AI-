import React, { useState } from 'react';
import { type Template } from '@/constants';
import { Check, ChevronDown, Sparkles, SlidersHorizontal, Layers } from 'lucide-react';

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
    descriptionOverride?: string;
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

const SLIDE_COUNTS = [6, 8, 10, 12];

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
  const [slideCount, setSlideCount] = useState<number>(8);
  const [tone, setTone] = useState<string>('executive');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const activeTemplate = templates.find((t) => t.id === selectedTemplate) || templates[0];

  const getPhase = () => {
    if (generationProgress < 35) return 'outline';
    if (generationProgress < 75) return 'slides';
    return 'design';
  };

  const currentPhase = getPhase();

  const getPhaseStatusLabel = () => {
    if (generationProgress < 35) {
      return 'Step 1 of 3 · Structuring executive narrative arc & key pillars...';
    }
    if (generationProgress < 75) {
      return `Step 2 of 3 · Typesetting ${slideCount} widescreen slides & telemetry charts...`;
    }
    if (generationProgress < 100) {
      return `Step 3 of 3 · Applying ${activeTemplate?.name || 'Editorial'} visual layout...`;
    }
    return 'Presentation ready · Opening SlideAI Studio Editor...';
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;

    const cleanExisting = description
      .replace(/Target length:\s*\d+\s*slides\.?\s*(Tone:\s*[a-zA-Z]+\.?)?/gi, '')
      .trim();
    const metaNote = `Target length: ${slideCount} slides. Tone: ${tone}.`;
    const nextDescription = cleanExisting ? `${cleanExisting}\n\n${metaNote}` : metaNote;

    setDescription(nextDescription);
    handleGenerate({
      slideCount,
      tone,
      descriptionOverride: nextDescription,
    });
  };

  return (
    <div id="generator" className="scroll-mt-28 w-full max-w-4xl mx-auto">
      {/* Ultra-Clean Frameless-Glass Prompt Console — Zero Rotating Borders */}
      <div
        className={`bg-white/90 backdrop-blur-2xl rounded-3xl border p-6 md:p-8 transition-all duration-300 relative ${
          isGenerating
            ? 'border-[#00A3FF]/50 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.16)]'
            : 'border-white/95 ring-1 ring-slate-200/80 shadow-[0_24px_60px_-15px_rgba(21,32,54,0.08)]'
        }`}
      >
        {/* Minimalist Studio Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-medium tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              AI Presentation Studio
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-slate-500 font-medium">
              <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>16:9 Spatial Architecture</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500">
            <span>Theme:</span>
            <span className="text-[#152036] font-semibold">{activeTemplate?.name}</span>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Prompt Input Box */}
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
                to generate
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
                    onSubmit(e);
                  }
                }}
                disabled={isGenerating}
                placeholder="Describe your presentation topic, target audience, and key takeaways... (e.g., Series A pitch deck for an autonomous cloud security platform)"
                className="w-full rounded-2xl bg-[#F8FAFC] hover:bg-white focus:bg-white border border-slate-200/90 focus:border-[#2563EB] px-4 py-3.5 text-[15px] text-[#152036] placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#2563EB]/10 transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Quick-Start Topic Chips */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                Try:
              </span>
              {EXAMPLE_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setTopic(item.prompt)}
                  className="text-left text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#F2F6F5] border border-slate-200/90 text-[#152036] hover:bg-[#2563EB]/10 hover:text-[#2563EB] hover:border-[#2563EB]/30 transition-all whitespace-nowrap cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Minimalist Pill Selectors Row: Slide Count, Tone, Theme */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-100">
            {/* Slide Count */}
            <div className="md:col-span-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Slide Count
              </label>
              <div className="grid grid-cols-4 gap-1.5 bg-[#F2F6F5] p-1 rounded-xl border border-slate-200/80">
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
                          ? 'bg-white text-[#2563EB] shadow-sm border border-slate-200/80'
                          : 'text-slate-600 hover:text-[#152036]'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Narrative Tone */}
            <div className="md:col-span-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Narrative Tone
              </label>
              <div className="grid grid-cols-2 gap-1.5 bg-[#F2F6F5] p-1 rounded-xl border border-slate-200/80">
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
                          ? 'bg-white text-[#2563EB] shadow-sm border border-slate-200/80'
                          : 'text-slate-600 hover:text-[#152036]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editorial Theme Selector */}
            <div className="md:col-span-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Visual Theme
              </label>
              <div className="relative">
                <select
                  value={selectedTemplate}
                  disabled={isGenerating}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full appearance-none rounded-xl bg-[#F2F6F5] hover:bg-slate-100/80 border border-slate-200/80 px-3.5 py-2 pr-9 text-xs font-semibold text-[#152036] focus:outline-none focus:border-[#2563EB] transition-colors cursor-pointer"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id} className="bg-white text-[#152036]">
                      {t.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Optional Context & Tone Expansion */}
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
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        tone === item.id
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional: Paste raw metrics, bullet points, or target audience notes..."
                  className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] resize-none"
                />
              </div>
            )}
          </div>

          {/* Submit Action Bar with Rectangular 3D Bird-in-Flight PPT Button */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              {!isGenerating && (
                <div className="text-xs text-slate-500">
                  Generates structured slides, data charts, speaker notes, and AI visual prompts.
                </div>
              )}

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
                        d="M301.76,393.27c-22.227-37.143-35.46-79.428-35.46-79.428l-1.472-73.564l131.678-0.736c22.382,11.817,39.154,22.658,51.659,32.476c-19.908,45.301-77.406,14.268-77.406,65.364C370.759,379.803,331.148,393.87,301.76,393.27z"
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
                  <div className="loading-text">
                    {isGenerating ? `GENERATING PPT · ${Math.round(generationProgress)}%` : 'GENERATE PPT'}
                  </div>
                  <div className="loading-subtext">
                    {isGenerating
                      ? getPhaseStatusLabel()
                      : `${slideCount} Slides · ${activeTemplate?.name}`}
                  </div>
                </div>
              </button>
            </div>

            {isGenerating && (
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#152036]">
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#2563EB] animate-pulse" />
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
                      currentPhase === 'outline'
                        ? 'text-[#2563EB]'
                        : 'text-[#10B981]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>1. Narrative Arc</span>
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
                    <span>2. Slide Typesetting</span>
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
        </form>
      </div>
    </div>
  );
};
