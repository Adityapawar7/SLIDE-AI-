import React, { useRef, useState } from 'react';
import { GeneratorSection } from './GeneratorSection';
import { TemplateGallery } from './TemplateGallery';
import { FormaParticleCanvas } from './FormaParticleCanvas';
import { TiltCard } from './TiltCard';
import { type Template } from '@/constants';
import { DEMO_DECKS } from '@/lib/storageService';
import type { Presentation } from '@/store/slideStore';
import {
  ArrowRight,
  FolderOpen,
  Sparkles,
  Play,
  Layers,
  CheckCircle2,
} from 'lucide-react';

interface LandingPageProps {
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
  setCurrentView: (view: 'landing' | 'editor' | 'pricing' | 'signin' | 'profile') => void;
  onOpenSavedDecks?: () => void;
  onLoadDemoDeck?: (deck: Presentation) => void;
  savedDecksCount?: number;
  currentUser?: { name: string; email: string } | null;
}

/* OriginKit hero-43 CharacterCursorText Component */
interface CharacterCursorTextProps {
  text: string;
  highlightWords?: string[];
  radius?: number;
  maxLift?: number;
  maxScale?: number;
  className?: string;
}

const CharacterCursorText: React.FC<CharacterCursorTextProps> = ({
  text,
  highlightWords = [],
  radius = 95,
  maxLift = 7,
  maxScale = 0.12,
  className = '',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [charProximity, setCharProximity] = useState<Record<number, number>>({});

  const words = text.split(' ');
  let globalCharIndex = 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const clientX = e.clientX;
    const clientY = e.clientY;
    const nextProximity: Record<number, number> = {};

    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      if (dist < radius) {
        const p = Math.cos((dist / radius) * (Math.PI / 2));
        nextProximity[idx] = Math.max(0, Math.min(1, p));
      }
    });

    setCharProximity(nextProximity);
  };

  const handleMouseLeave = () => {
    setCharProximity({});
  };

  return (
    <span
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block cursor-default select-none ${className}`}
    >
      {words.map((word, wordIdx) => {
        const cleanWord = word.replace(/[.,!?]/g, '').toLowerCase();
        const isHighlightedWord = highlightWords.some(
          (hw) => hw.toLowerCase() === cleanWord || word.toLowerCase().includes(hw.toLowerCase())
        );

        return (
          <React.Fragment key={wordIdx}>
            <span className="inline-block whitespace-nowrap">
              {word.split('').map((char) => {
                const idx = globalCharIndex++;
                const p = charProximity[idx] || 0;
                const lift = (-p * maxLift).toFixed(2);
                const scale = (1 + p * maxScale).toFixed(3);

                let color = isHighlightedWord ? '#2563EB' : 'inherit';
                if (p > 0.55) {
                  color = '#00A3FF';
                } else if (p > 0.15) {
                  color = '#2563EB';
                }

                return (
                  <span
                    key={idx}
                    ref={(el) => {
                      charRefs.current[idx] = el;
                    }}
                    style={{
                      transform:
                        p > 0.01 ? `translateY(${lift}px) scale(${scale})` : 'translateY(0px) scale(1)',
                      color,
                      textShadow:
                        p > 0.35 ? '0 6px 18px rgba(0, 163, 255, 0.24)' : 'none',
                    }}
                    className="inline-block transition-transform duration-150 ease-out will-change-transform"
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIdx < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </React.Fragment>
        );
      })}
    </span>
  );
};

/* Custom 3D Daylight Glass SVG Icons for the 3-step Bento Showcase */
const GlassNarrativeIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0 overflow-visible" fill="none">
    <defs>
      <linearGradient id="daylightBlueGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#00A3FF" stopOpacity="0.06" />
      </linearGradient>
    </defs>
    <rect
      x="6"
      y="12"
      width="40"
      height="32"
      rx="8"
      fill="url(#daylightBlueGrad)"
      stroke="#2563EB"
      strokeOpacity="0.25"
      strokeWidth="1.2"
    />
    <rect
      x="16"
      y="20"
      width="42"
      height="32"
      rx="9"
      fill="#FFFFFF"
      stroke="#E2E8F0"
      strokeWidth="1.5"
    />
    <line x1="24" y1="30" x2="46" y2="30" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="24" y1="37" x2="40" y2="37" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <circle cx="49" cy="41" r="4" fill="#10B981" />
  </svg>
);

const GlassSpatialGridIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0 overflow-visible" fill="none">
    <rect
      x="8"
      y="10"
      width="48"
      height="36"
      rx="9"
      fill="#F8FAFC"
      stroke="#CBD5E1"
      strokeWidth="1.4"
    />
    <rect
      x="14"
      y="16"
      width="20"
      height="24"
      rx="5"
      fill="#2563EB"
      fillOpacity="0.12"
      stroke="#2563EB"
      strokeWidth="1.4"
    />
    <rect
      x="38"
      y="16"
      width="12"
      height="10"
      rx="3"
      fill="#00A3FF"
      fillOpacity="0.18"
      stroke="#00A3FF"
      strokeWidth="1.2"
    />
    <rect
      x="38"
      y="30"
      width="12"
      height="10"
      rx="3"
      fill="#10B981"
      fillOpacity="0.18"
      stroke="#10B981"
      strokeWidth="1.2"
    />
  </svg>
);

const GlassLiveExportIcon: React.FC = () => (
  <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0 overflow-visible" fill="none">
    <rect
      x="10"
      y="14"
      width="44"
      height="34"
      rx="9"
      fill="#FFFFFF"
      stroke="#E2E8F0"
      strokeWidth="1.5"
    />
    <path d="M27 25L39 31L27 37V25Z" fill="#2563EB" />
    <circle cx="48" cy="18" r="5" fill="#10B981" />
  </svg>
);

export const LandingPage: React.FC<LandingPageProps> = ({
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
  setCurrentView,
  onOpenSavedDecks,
  onLoadDemoDeck,
  savedDecksCount = 0,
  currentUser,
}) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const focusGeneratorInput = () => {
    scrollToSection('generator');
    setTimeout(() => {
      const inputEl = document.getElementById('deck-topic-input') as HTMLTextAreaElement | null;
      inputEl?.focus();
    }, 300);
  };

  return (
    <div className="min-h-screen bg-[#F2F6F5] text-[#152036] relative overflow-x-hidden selection:bg-[#2563EB] selection:text-white">
      {/* 1. FLOATING FROSTED-WHITE NAVBAR PILL WITH CHARACTER HOVER & START NOW CTA */}
      <header className="sticky top-5 z-50 px-4 sm:px-6">
        <nav className="max-w-5xl mx-auto bg-white/85 backdrop-blur-xl border border-slate-200/80 shadow-[0_8px_30px_rgba(21,32,54,0.05)] rounded-full px-5 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#152036] text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-sm group-hover:bg-[#2563EB] transition-colors">
              S
            </div>
            <span className="font-sans font-bold text-base tracking-tight text-[#152036]">
              SlideAI
            </span>
          </button>

          {/* Center Navigation Links with Subtle Character Hover */}
          <div className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#152036]/80">
            <button
              type="button"
              onClick={() => scrollToSection('generator')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer py-1"
            >
              <CharacterCursorText text="Studio" radius={42} maxLift={2.5} maxScale={0.08} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('themes-showcase')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer py-1"
            >
              <CharacterCursorText text="Themes" radius={42} maxLift={2.5} maxScale={0.08} />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('process-architecture')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer py-1"
            >
              <CharacterCursorText text="Workflow" radius={42} maxLift={2.5} maxScale={0.08} />
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('pricing')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer py-1"
            >
              <CharacterCursorText text="Pricing" radius={42} maxLift={2.5} maxScale={0.08} />
            </button>
          </div>

          {/* Right Actions: Saved Decks Counter Badge + Sign In + #152036 -> #2563EB Start Now CTA */}
          <div className="flex items-center gap-2.5">
            {onOpenSavedDecks && (
              <button
                type="button"
                onClick={onOpenSavedDecks}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/90 text-xs font-semibold text-[#152036] transition-all cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="hidden sm:inline">Saved Decks</span>
                <span className="px-1.5 py-0.2 rounded-full bg-white text-[#2563EB] text-[11px] font-bold border border-slate-200/80">
                  {savedDecksCount}
                </span>
              </button>
            )}

            {currentUser ? (
              <button
                type="button"
                onClick={() => setCurrentView('signin')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#152036] hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="max-w-[100px] truncate">{currentUser.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentView('signin')}
                className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#152036] transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={focusGeneratorInput}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#152036] hover:bg-[#2563EB] text-white text-xs font-semibold shadow-sm transition-all duration-200 cursor-pointer"
            >
              <span>Start Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>
      </header>

      {/* ORIGINKIT HERO-43: LIGHT BLOOM + 3D BUTTERFLIES + CHARACTER CURSOR */}
      <section className="relative pt-14 pb-24 md:pt-20 md:pb-32 px-4 sm:px-6 overflow-hidden">
        {/* Luminous Light Bloom & 3D Perspective Kinetic Butterflies */}
        <FormaParticleCanvas />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-7">
          {/* 2. Centered Trust Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_20px_-4px_rgba(21,32,54,0.06)] text-xs font-semibold text-[#152036]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981] shadow-[0_0_8px_#10B981]" />
            </span>
            <span>Trusted by 50,000+ Founders &amp; Teams · SlideAI Engine v2.5</span>
          </div>

          {/* 3. Large Bold Centered CharacterCursor Headline + Crisp 2-Line Subtitle */}
          <div className="space-y-5">
            <h1 className="max-w-4xl mx-auto font-sans font-bold tracking-tight leading-[1.08] text-[#152036] text-4xl sm:text-5xl md:text-6xl">
              <CharacterCursorText
                text="Turn rough ideas into boardroom-ready decks."
                highlightWords={['boardroom-ready', 'decks.']}
                radius={105}
                maxLift={8}
                maxScale={0.12}
              />
            </h1>

            <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#475569] font-normal leading-relaxed">
              SlideAI helps teams structure narratives, design 16:9 spatial slides, and ship native
              PowerPoint decks in one distraction-free workflow.
            </p>
          </div>

          {/* 4. Dual hero-43 CTA Buttons Directly Above the Frameless-Glass Prompt Console */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={focusGeneratorInput}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#152036] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_28px_-6px_rgba(21,32,54,0.28)] hover:shadow-[0_12px_30px_-6px_rgba(37,99,235,0.4)] transition-all duration-200 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#00A3FF]" />
              <span>Start Building Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (onLoadDemoDeck && DEMO_DECKS.length > 0) {
                  onLoadDemoDeck(DEMO_DECKS[0]);
                } else {
                  scrollToSection('themes-showcase');
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/90 hover:bg-white text-[#152036] hover:text-[#2563EB] border border-slate-200/90 hover:border-[#2563EB]/40 text-xs sm:text-sm font-semibold shadow-sm transition-all duration-200 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#2563EB] fill-current" />
              <span>Explore Sample Decks</span>
            </button>
          </div>

          {/* Frameless-Glass GeneratorSection Prompt Console */}
          <div className="pt-4 text-left">
            <GeneratorSection
              topic={topic}
              setTopic={setTopic}
              description={description}
              setDescription={setDescription}
              selectedTemplate={selectedTemplate}
              setSelectedTemplate={setSelectedTemplate}
              templates={templates}
              handleGenerate={handleGenerate}
              isGenerating={isGenerating}
              generationProgress={generationProgress}
            />
          </div>

          {/* Instant Demo Decks Bar for Zero-Friction Exploration */}
          {onLoadDemoDeck && (
            <div className="pt-3 max-w-4xl mx-auto">
              <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#152036]">
                      Want to inspect the Slide Editor immediately?
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Open a pre-built sample presentation with charts, speaker notes, and layouts:
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {DEMO_DECKS.map((deck) => (
                    <button
                      key={deck.id}
                      type="button"
                      onClick={() => onLoadDemoDeck(deck)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F2F6F5] hover:bg-[#2563EB] text-[#152036] hover:text-white border border-slate-200/90 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <span>{deck.topic.split(':')[0]}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CURATED THEMES SHOWCASE: 3D COVERFLOW & BENTO MATRIX */}
      <section
        id="themes-showcase"
        className="scroll-mt-28 relative z-10 pt-28 pb-24 md:pt-32 md:pb-32 px-4 sm:px-6 border-t border-slate-200/70 bg-white/50"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                <Layers className="w-3.5 h-3.5" />
                <span>Curated Design Systems</span>
              </div>
              <h2 className="font-sans font-semibold tracking-tight text-3xl sm:text-4xl text-[#152036] leading-[1.12]">
                Nine architectural themes. Framed like gallery prints.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed">
              Cycle through our 3D perspective Coverflow or inspect the Bento Matrix. Click any
              theme to apply its typography and palette to your presentation.
            </p>
          </div>

          <TemplateGallery
            templates={templates}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
          />
        </div>
      </section>

      {/* PROCESS ARCHITECTURE: 3-STEP DAYLIGHT FROSTED GLASS BENTO */}
      <section
        id="process-architecture"
        className="scroll-mt-28 relative z-10 pt-28 pb-24 md:pt-32 md:pb-32 px-4 sm:px-6 border-t border-slate-200/70"
      >
        <div className="max-w-6xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>How SlideAI Works</span>
            </div>
            <h2 className="font-sans font-semibold tracking-tight text-3xl sm:text-4xl text-[#152036] leading-[1.12]">
              From thought to presentation in three steps.
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Every deck is engineered for clarity, visual balance, and effortless customization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Step 01 */}
            <TiltCard maxTilt={4} className="h-full">
              <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <GlassNarrativeIcon />
                    <span className="font-mono text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 whitespace-nowrap shrink-0">
                      01 // NARRATIVE
                    </span>
                  </div>
                  <h3 className="font-sans font-semibold text-xl text-[#152036] tracking-tight">
                    Narrative Synthesis
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Enter a topic or paste raw notes. SlideAI structures a cohesive executive
                    storyline with clear headlines, key metrics, and speaker notes.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>Structured 6 to 12 slide arcs</span>
                </div>
              </div>
            </TiltCard>

            {/* Step 02 */}
            <TiltCard maxTilt={4} className="h-full">
              <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <GlassSpatialGridIcon />
                    <span className="font-mono text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 whitespace-nowrap shrink-0">
                      02 // SPATIAL LAYOUT
                    </span>
                  </div>
                  <h3 className="font-sans font-semibold text-xl text-[#152036] tracking-tight">
                    Spatial Typesetting &amp; AI Visuals
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Slides are automatically formatted into 16:9 split views, comparison grids, and
                    data charts—complete with inline AI image generation.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>Inline AI image studio &amp; live chart editor</span>
                </div>
              </div>
            </TiltCard>

            {/* Step 03 */}
            <TiltCard maxTilt={4} className="h-full">
              <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <GlassLiveExportIcon />
                    <span className="font-mono text-[11px] font-semibold text-[#10B981] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 whitespace-nowrap shrink-0">
                      03 // EXPORT &amp; PRESENT
                    </span>
                  </div>
                  <h3 className="font-sans font-semibold text-xl text-[#152036] tracking-tight">
                    Native PPTX, PDF &amp; Live Presenter
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Present directly in fullscreen with speaker notes or export native{' '}
                    <span className="font-mono text-xs font-semibold text-[#152036] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      .pptx
                    </span>{' '}
                    PowerPoint and print-ready{' '}
                    <span className="font-mono text-xs font-semibold text-[#152036] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      .pdf
                    </span>{' '}
                    files on the client side.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>Instant browser persistence &amp; native exports</span>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* MINIMALIST DAYLIGHT FOOTER */}
      <footer className="relative z-10 border-t border-slate-200/80 bg-white py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-[#152036] text-white flex items-center justify-center font-bold text-[10px]">
              S
            </div>
            <span className="font-semibold text-[#152036]">SlideAI Studio</span>
            <span>·</span>
            <span>Dimensional Minimalism Edition</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('generator')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('themes-showcase')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              Themes
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('pricing')}
              className="hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              Pricing
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
