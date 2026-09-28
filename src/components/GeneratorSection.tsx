import React, { useState } from 'react';
import { type Template } from '@/constants';
import { Check, ChevronDown } from 'lucide-react';

interface GeneratorSectionProps {
  topic: string;
  setTopic: (topic: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  selectedTemplate: string;
  setSelectedTemplate: (template: string) => void;
  templates: Template[];
  handleGenerate: () => void;
  isGenerating: boolean;
  generationProgress: number;
}

const EXAMPLE_PROMPTS = [
  "Series A pitch deck: B2B developer platform for real-time observability",
  "Quarterly product review: enterprise expansion & reliability metrics",
  "Design system rollout guide: principles and components for product teams"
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

  // Derive active progress phase
  const getPhase = () => {
    if (generationProgress < 35) return 'outline';
    if (generationProgress < 75) return 'slides';
    return 'design';
  };

  const currentPhase = getPhase();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;

    // Append tone and slide count context quietly to description if not already present
    const metaNote = `Target length: ${slideCount} slides. Tone: ${tone}.`;
    if (!description.includes('Target length:')) {
      setDescription(description ? `${description}\n\n${metaNote}` : metaNote);
    }
    handleGenerate();
  };

  return (
    <div id="generator" className="max-w-4xl mx-auto">
      <div className="bg-white border border-[#E4DFD5] rounded-[10px] p-6 sm:p-8 md:p-10 transition-all duration-200">
        
        {/* While Generating: Skeleton Slides & 3 Clear Progress Steps */}
        {isGenerating ? (
          <div className="space-y-8 py-2">
            {/* Steps: Outline -> Slides -> Design */}
            <div className="border-b border-[#E4DFD5] pb-6">
              <div className="flex items-center justify-between text-[13px] max-w-lg mx-auto">
                {/* Step 1: Outline */}
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono border transition-colors ${
                      currentPhase === 'outline'
                        ? 'border-[#E8552D] bg-[#E8552D] text-white font-semibold'
                        : generationProgress >= 35
                        ? 'border-[#14130F] bg-[#14130F] text-white'
                        : 'border-[#E4DFD5] text-[#6B675E]'
                    }`}
                  >
                    {generationProgress >= 35 ? <Check className="w-3.5 h-3.5" /> : '1'}
                  </span>
                  <span
                    className={`font-medium ${
                      currentPhase === 'outline'
                        ? 'text-[#14130F]'
                        : generationProgress >= 35
                        ? 'text-[#14130F]'
                        : 'text-[#6B675E]'
                    }`}
                  >
                    Outline
                  </span>
                </div>

                <div
                  className={`h-px flex-1 mx-3 transition-colors ${
                    generationProgress >= 35 ? 'bg-[#14130F]' : 'bg-[#E4DFD5]'
                  }`}
                />

                {/* Step 2: Slides */}
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono border transition-colors ${
                      currentPhase === 'slides'
                        ? 'border-[#E8552D] bg-[#E8552D] text-white font-semibold'
                        : generationProgress >= 75
                        ? 'border-[#14130F] bg-[#14130F] text-white'
                        : 'border-[#E4DFD5] text-[#6B675E]'
                    }`}
                  >
                    {generationProgress >= 75 ? <Check className="w-3.5 h-3.5" /> : '2'}
                  </span>
                  <span
                    className={`font-medium ${
                      currentPhase === 'slides'
                        ? 'text-[#14130F]'
                        : generationProgress >= 75
                        ? 'text-[#14130F]'
                        : 'text-[#6B675E]'
                    }`}
                  >
                    Slides
                  </span>
                </div>

                <div
                  className={`h-px flex-1 mx-3 transition-colors ${
                    generationProgress >= 75 ? 'bg-[#14130F]' : 'bg-[#E4DFD5]'
                  }`}
                />

                {/* Step 3: Design */}
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono border transition-colors ${
                      currentPhase === 'design'
                        ? 'border-[#E8552D] bg-[#E8552D] text-white font-semibold'
                        : 'border-[#E4DFD5] text-[#6B675E]'
                    }`}
                  >
                    3
                  </span>
                  <span
                    className={`font-medium ${
                      currentPhase === 'design' ? 'text-[#14130F]' : 'text-[#6B675E]'
                    }`}
                  >
                    Design
                  </span>
                </div>
              </div>

              {/* Status explanation */}
              <div className="text-center mt-5">
                <p className="text-[13px] text-[#6B675E] font-medium">
                  {currentPhase === 'outline' && 'Synthesizing narrative arc, audience goals, and section breakdown...'}
                  {currentPhase === 'slides' && 'Drafting argument points, takeaways, and structured content...'}
                  {currentPhase === 'design' && `Applying ${activeTemplate.name} typography, grids, and visual hierarchy...`}
                </p>
                <p className="text-[11px] text-[#6B675E] font-mono mt-1">
                  {Math.round(generationProgress)}% complete
                </p>
              </div>
            </div>

            {/* Skeleton Slides Representation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="aspect-[16/9] rounded-[10px] border border-[#E4DFD5] bg-[#F6F3EE] p-4 flex flex-col justify-between overflow-hidden relative"
                >
                  {/* Subtle pulsing shimmer line */}
                  <div className="space-y-2">
                    <div className="h-2 w-12 bg-[#E4DFD5] rounded-sm animate-pulse" />
                    <div className="h-3.5 w-3/4 bg-[#D9D3C7] rounded-sm animate-pulse" />
                  </div>

                  <div className="space-y-1.5 my-auto py-2">
                    <div className="h-2 w-full bg-[#E4DFD5] rounded-sm animate-pulse" />
                    <div className="h-2 w-5/6 bg-[#E4DFD5] rounded-sm animate-pulse" />
                    <div className="h-2 w-2/3 bg-[#E4DFD5] rounded-sm animate-pulse" />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E4DFD5]">
                    <div className="h-1.5 w-8 bg-[#E4DFD5] rounded-sm" />
                    <div className="h-1.5 w-4 bg-[#E4DFD5] rounded-sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Top Label */}
            <div>
              <label
                htmlFor="deck-topic"
                className="block text-[16px] font-medium text-[#14130F] mb-2"
              >
                What is your presentation about?
              </label>

              {/* Large Input Textarea */}
              <textarea
                id="deck-topic"
                rows={4}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. A 10-slide quarterly review covering our infrastructure migration, key uptime metrics, and engineering roadmap..."
                className="w-full bg-[#FFFFFF] border border-[#E4DFD5] rounded-[10px] p-4 text-[16px] text-[#14130F] placeholder:text-[#6B675E] focus-visible:ring-2 focus-visible:ring-[#E8552D] focus-visible:border-transparent outline-none transition-all duration-150 resize-y leading-relaxed shadow-none"
              />
            </div>

            {/* 3 Clickable Example Prompts */}
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 pt-1">
              <span className="text-[13px] font-medium text-[#6B675E] shrink-0">
                Examples:
              </span>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTopic(prompt)}
                    className="text-[13px] text-[#6B675E] hover:text-[#14130F] bg-[#F6F3EE] hover:bg-[#ECE6DE] border border-[#E4DFD5] px-3 py-1 rounded-[6px] transition-colors duration-150 text-left cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced notes toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-[13px] font-medium text-[#6B675E] hover:text-[#14130F] inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{showAdvanced ? 'Hide raw notes & details' : '+ Add raw notes or specific data'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${showAdvanced ? 'rotate-180' : ''}`} />
              </button>

              {showAdvanced && (
                <div className="mt-3">
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Paste bullet points, metrics, customer quotes, or team notes to include..."
                    className="w-full bg-[#FFFFFF] border border-[#E4DFD5] rounded-[10px] p-3.5 text-[14px] text-[#14130F] placeholder:text-[#6B675E] focus-visible:ring-2 focus-visible:ring-[#E8552D] focus-visible:border-transparent outline-none transition-all duration-150 resize-y"
                  />
                </div>
              )}
            </div>

            {/* Compact Controls Bar: Slide Count, Tone, Template + Primary Action Button */}
            <div className="pt-4 border-t border-[#E4DFD5] flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Controls */}
              <div className="flex flex-wrap items-center gap-3 text-[13px]">
                {/* Slide Count Control */}
                <div className="flex items-center gap-1.5 border border-[#E4DFD5] rounded-[8px] p-1 bg-[#F6F3EE]">
                  <span className="text-[#6B675E] text-[12px] px-2 font-medium">Slides:</span>
                  {SLIDE_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setSlideCount(cnt)}
                      className={`px-2 py-0.5 rounded-[5px] font-mono text-[12px] transition-colors cursor-pointer ${
                        slideCount === cnt
                          ? 'bg-white text-[#14130F] font-semibold border border-[#E4DFD5]'
                          : 'text-[#6B675E] hover:text-[#14130F]'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>

                {/* Tone Selector */}
                <div className="flex items-center gap-1.5 border border-[#E4DFD5] rounded-[8px] px-2.5 py-1.5 bg-[#F6F3EE]">
                  <span className="text-[#6B675E] text-[12px] font-medium">Tone:</span>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="bg-transparent text-[#14130F] font-medium text-[13px] outline-none cursor-pointer"
                  >
                    {TONES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Template Selector */}
                <div className="flex items-center gap-1.5 border border-[#E4DFD5] rounded-[8px] px-2.5 py-1.5 bg-[#F6F3EE]">
                  <span className="text-[#6B675E] text-[12px] font-medium">Theme:</span>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="bg-transparent text-[#14130F] font-medium text-[13px] outline-none cursor-pointer"
                  >
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Primary Action Button: "Generate deck" */}
              <button
                type="submit"
                disabled={!topic.trim() || isGenerating}
                className="bg-[#E8552D] text-white hover:bg-[#D4441F] disabled:opacity-40 disabled:cursor-not-allowed h-12 px-7 rounded-[10px] text-[16px] font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-[0.99]"
              >
                <span>Generate deck</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
