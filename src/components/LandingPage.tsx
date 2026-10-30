import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, type MotionValue } from 'framer-motion';
import { GeneratorSection } from './GeneratorSection';
import { TemplateGallery } from './TemplateGallery';
import { FormaParticleCanvas } from './FormaParticleCanvas';
import { TiltCard } from './TiltCard';
import { Logo } from './Logo';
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
  Scale,
  X,
} from 'lucide-react';

interface LandingPageProps {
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
  setCurrentView: (view: 'landing' | 'editor' | 'pricing' | 'signin' | 'profile') => void;
  onOpenSavedDecks?: () => void;
  onLoadDemoDeck?: (deck: Presentation) => void;
  savedDecksCount?: number;
  currentUser?: { name: string; email: string; avatar?: string } | null;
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
  const rafRef = useRef<number | null>(null);
  const [charProximity, setCharProximity] = useState<Record<number, number>>({});

  const words = text.split(' ');
  let globalCharIndex = 0;

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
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
      rafRef.current = null;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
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

/* ── Scroll-Scrubbed Word-by-Word Opacity & Blur Reveal Components ── */
interface ScrubWordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  isAccent?: boolean;
  isSerifItalic?: boolean;
}

const ScrubWord: React.FC<ScrubWordProps> = ({
  word,
  progress,
  range,
  isAccent = false,
  isSerifItalic = false,
}) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const y = useTransform(progress, range, [10, 0]);
  const blurValue = useTransform(progress, range, [4.5, 0]);
  const filter = useTransform(blurValue, (v) => `blur(${v.toFixed(2)}px)`);

  return (
    <motion.span
      style={{ opacity, y, filter }}
      className={`inline-block mr-[0.28em] will-change-[transform,opacity,filter] ${
        isAccent ? 'text-[#2563EB]' : 'text-[#152036]'
      } ${isSerifItalic ? 'font-serif italic font-normal' : ''}`}
    >
      {word}
    </motion.span>
  );
};

interface ScrollScrubbedStatementProps {
  kicker: string;
  statement: string;
  accentWords?: string[];
  serifWords?: string[];
  caption?: string;
}

const ScrollScrubbedStatement: React.FC<ScrollScrubbedStatementProps> = ({
  kicker,
  statement,
  accentWords = [],
  serifWords = [],
  caption,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.42'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  const kickerY = useTransform(smoothProgress, [0, 1], [18, -8]);
  const kickerOpacity = useTransform(smoothProgress, [0, 0.25, 1], [0.25, 1, 1]);
  const statementRotateX = useTransform(smoothProgress, [0, 0.6, 1], [8, 0, -2]);
  const captionY = useTransform(smoothProgress, [0, 1], [24, -4]);
  const captionOpacity = useTransform(smoothProgress, [0.35, 0.85], [0, 1]);

  const words = statement.split(' ');

  return (
    <div
      ref={containerRef}
      className="relative z-10 py-14 md:py-20 px-4 sm:px-6 overflow-hidden select-none"
      style={{ perspective: '1100px' }}
    >
      <div className="max-w-4xl mx-auto text-center space-y-5">
        <motion.div
          style={{ y: kickerY, opacity: kickerOpacity }}
          className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#2563EB] font-semibold"
        >
          {kicker}
        </motion.div>

        <motion.p
          style={{ rotateX: statementRotateX, transformStyle: 'preserve-3d' }}
          className="font-sans font-semibold tracking-tight text-2xl sm:text-3xl md:text-[40px] leading-[1.22] text-[#152036]"
        >
          {words.map((word, idx) => {
            const start = (idx / words.length) * 0.72;
            const end = Math.min(1, start + 0.28);
            const clean = word.replace(/[.,—:;!?]/g, '').toLowerCase();
            const isAccent = accentWords.some((w) => w.toLowerCase() === clean);
            const isSerifItalic = serifWords.some((w) => w.toLowerCase() === clean);

            return (
              <ScrubWord
                key={idx}
                word={word}
                progress={smoothProgress}
                range={[start, end]}
                isAccent={isAccent}
                isSerifItalic={isSerifItalic}
              />
            );
          })}
        </motion.p>

        {caption && (
          <motion.p
            style={{ y: captionY, opacity: captionOpacity }}
            className="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed pt-1"
          >
            {caption}
          </motion.p>
        )}
      </div>
    </div>
  );
};

/* ── Horizontal Scroll-Linked Background Kinetic Typography Ribbon ── */
interface KineticParallaxRibbonProps {
  primaryText: string;
  secondaryText?: string;
  direction?: 1 | -1;
}

const KineticParallaxRibbon: React.FC<KineticParallaxRibbonProps> = ({
  primaryText,
  secondaryText,
  direction = 1,
}) => {
  const ribbonRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ribbonRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    mass: 0.4,
  });

  const xPrimary = useTransform(
    smoothScroll,
    [0, 1],
    direction === 1 ? ['6%', '-14%'] : ['-14%', '6%']
  );
  const xSecondary = useTransform(
    smoothScroll,
    [0, 1],
    direction === 1 ? ['-10%', '10%'] : ['10%', '-10%']
  );

  return (
    <div
      ref={ribbonRef}
      aria-hidden="true"
      className="relative z-0 py-4 overflow-hidden pointer-events-none select-none"
    >
      <motion.div
        style={{ x: xPrimary }}
        className="whitespace-nowrap font-sans font-extrabold tracking-tighter text-[44px] sm:text-[68px] md:text-[88px] leading-none text-[#152036]/[0.035] uppercase will-change-transform"
      >
        {primaryText} &nbsp;·&nbsp; {primaryText}
      </motion.div>
      {secondaryText && (
        <motion.div
          style={{ x: xSecondary }}
          className="whitespace-nowrap font-serif italic font-semibold tracking-tight text-[28px] sm:text-[42px] md:text-[54px] leading-none text-[#2563EB]/[0.05] mt-1 will-change-transform"
        >
          {secondaryText} &nbsp;—&nbsp; {secondaryText}
        </motion.div>
      )}
    </div>
  );
};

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
  const [footerModal, setFooterModal] = useState<{
    title: string;
    category: string;
    body: string;
  } | null>(null);

  // Section refs for scroll-driven depth parallax
  const heroSectionRef = useRef<HTMLElement>(null);
  const themesSectionRef = useRef<HTMLElement>(null);
  const processSectionRef = useRef<HTMLElement>(null);

  // 1. Hero Scroll Parallax (differential vertical velocities + 3D perspective tilt)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothHeroScroll = useSpring(heroScroll, { stiffness: 120, damping: 28, mass: 0.35 });
  const heroBadgeY = useTransform(smoothHeroScroll, [0, 1], [0, -24]);
  const heroHeadlineY = useTransform(smoothHeroScroll, [0, 1], [0, -42]);
  const heroHeadlineRotateX = useTransform(smoothHeroScroll, [0, 1], [0, 8]);
  const heroSubtitleY = useTransform(smoothHeroScroll, [0, 1], [0, -18]);
  const heroBgWordX = useTransform(smoothHeroScroll, [0, 1], ['0%', '-12%']);
  const heroBgWordY = useTransform(smoothHeroScroll, [0, 1], [0, 65]);

  // 2. Themes Section Header Depth-Layered Parallax
  const { scrollYProgress: themesScroll } = useScroll({
    target: themesSectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothThemesScroll = useSpring(themesScroll, { stiffness: 120, damping: 28, mass: 0.35 });
  const themesEyebrowY = useTransform(smoothThemesScroll, [0, 0.45, 1], [28, 0, -20]);
  const themesTitleY = useTransform(smoothThemesScroll, [0, 0.45, 1], [44, 0, -12]);
  const themesTitleRotateX = useTransform(smoothThemesScroll, [0, 0.4, 1], [10, 0, -4]);
  const themesSubtextY = useTransform(smoothThemesScroll, [0, 0.45, 1], [58, 0, -6]);
  const themesSubtextOpacity = useTransform(smoothThemesScroll, [0.05, 0.35, 0.9], [0.25, 1, 0.9]);
  const themesWatermarkX = useTransform(smoothThemesScroll, [0, 1], ['10%', '-14%']);

  // 3. Process Section Header & Cards Depth-Layered Parallax
  const { scrollYProgress: processScroll } = useScroll({
    target: processSectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProcessScroll = useSpring(processScroll, { stiffness: 120, damping: 28, mass: 0.35 });
  const processEyebrowY = useTransform(smoothProcessScroll, [0, 0.45, 1], [26, 0, -22]);
  const processTitleY = useTransform(smoothProcessScroll, [0, 0.45, 1], [42, 0, -14]);
  const processTitleRotateX = useTransform(smoothProcessScroll, [0, 0.4, 1], [10, 0, -4]);
  const processSubtextY = useTransform(smoothProcessScroll, [0, 0.45, 1], [56, 0, -8]);
  const processCard1Y = useTransform(smoothProcessScroll, [0.1, 0.5, 1], [32, 0, -10]);
  const processCard2Y = useTransform(smoothProcessScroll, [0.15, 0.55, 1], [52, 0, -4]);
  const processCard3Y = useTransform(smoothProcessScroll, [0.2, 0.6, 1], [72, 0, 2]);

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
            <Logo size="md" className="group-hover:scale-105 transition-transform duration-200" />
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
                onClick={() => setCurrentView('profile')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#152036] hover:border-[#2563EB] transition-colors cursor-pointer"
                title={`Signed in as ${currentUser.email}`}
              >
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                )}
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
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

      {/* ORIGINKIT HERO-43: LIGHT BLOOM + 3D BUTTERFLIES + CHARACTER CURSOR + DEPTH PARALLAX */}
      <section
        ref={heroSectionRef}
        className="relative pt-14 pb-20 md:pt-20 md:pb-24 px-4 sm:px-6 overflow-hidden"
      >
        {/* Luminous Light Bloom & 3D Perspective Kinetic Butterflies */}
        <FormaParticleCanvas isGenerating={isGenerating} />

        {/* Subtle Background Kinetic Watermark Typography linked to Hero Scroll */}
        <motion.div
          aria-hidden="true"
          style={{ x: heroBgWordX, y: heroBgWordY }}
          className="pointer-events-none select-none absolute top-28 left-0 right-0 flex justify-center z-0 overflow-hidden"
        >
          <span className="whitespace-nowrap font-sans font-extrabold tracking-tighter text-[64px] sm:text-[110px] md:text-[148px] leading-none text-[#152036]/[0.028] uppercase">
            DIMENSIONAL STUDIO · 16:9 NARRATIVE
          </span>
        </motion.div>

        <div
          className="relative z-10 max-w-5xl mx-auto text-center space-y-7"
          style={{ perspective: '1100px' }}
        >
          {/* 2. Centered Trust Badge with Faster Vertical Velocity */}
          <motion.div style={{ y: heroBadgeY }}>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_20px_-4px_rgba(21,32,54,0.06)] text-xs font-semibold text-[#152036]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              </span>
              <span>Trusted by 50,000+ Founders &amp; Teams · SlideAI Engine v2.5</span>
            </div>
          </motion.div>

          {/* 3. Large Bold Centered CharacterCursor Headline + Crisp 2-Line Subtitle with Layered Parallax */}
          <div className="space-y-5">
            <motion.h1
              style={{
                y: heroHeadlineY,
                rotateX: heroHeadlineRotateX,
                transformStyle: 'preserve-3d',
              }}
              className="max-w-4xl mx-auto font-sans font-bold tracking-tight leading-[1.08] text-[#152036] text-4xl sm:text-5xl md:text-6xl will-change-transform"
            >
              <CharacterCursorText
                text="Turn rough ideas into boardroom-ready decks."
                highlightWords={['boardroom-ready', 'decks.']}
                radius={105}
                maxLift={8}
                maxScale={0.12}
              />
            </motion.h1>

            <motion.p
              style={{ y: heroSubtitleY }}
              className="max-w-2xl mx-auto text-base sm:text-lg text-[#475569] font-normal leading-relaxed will-change-transform"
            >
              SlideAI helps teams structure narratives, design 16:9 spatial slides, and ship native
              PowerPoint decks in one distraction-free workflow.
            </motion.p>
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

      {/* EDITORIAL SCROLL-SCRUBBED STATEMENT 01 + KINETIC PARALLAX RIBBON */}
      <KineticParallaxRibbon
        primaryText="SPATIAL TYPOGRAPHY · EXECUTIVE CLARITY · NATIVE PPTX"
        secondaryText="Designed for founders, storytellers, and design-led teams"
        direction={1}
      />

      <ScrollScrubbedStatement
        kicker="01 · Editorial Philosophy"
        statement="Great presentations do not overwhelm with noise — they command attention through spatial rhythm, curated typography, and unmistakable data clarity."
        accentWords={['command', 'attention', 'clarity']}
        serifWords={['spatial', 'rhythm', 'curated', 'typography']}
        caption="Scroll to explore nine architectural design systems engineered for widescreen 16:9 storytelling."
      />

      {/* CURATED THEMES SHOWCASE: 3D COVERFLOW & BENTO MATRIX */}
      <section
        id="themes-showcase"
        ref={themesSectionRef}
        className="scroll-mt-28 relative z-10 pt-24 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 border-t border-slate-200/70 bg-white/50 overflow-hidden"
      >
        {/* Background Horizontal Parallax Watermark */}
        <motion.div
          aria-hidden="true"
          style={{ x: themesWatermarkX }}
          className="pointer-events-none select-none absolute top-10 left-0 right-0 flex justify-center z-0 overflow-hidden"
        >
          <span className="whitespace-nowrap font-sans font-extrabold tracking-tighter text-[56px] sm:text-[96px] md:text-[132px] leading-none text-[#152036]/[0.025] uppercase">
            CURATED DESIGN SYSTEMS · GALLERY PRINTS
          </span>
        </motion.div>

        <div className="relative z-10 max-w-6xl mx-auto space-y-12">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
            style={{ perspective: '1100px' }}
          >
            <div className="space-y-3 max-w-2xl">
              {/* Layer 1: Eyebrow Badge */}
              <motion.div
                style={{ y: themesEyebrowY }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold uppercase tracking-wider text-[#2563EB] will-change-transform"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Curated Design Systems</span>
              </motion.div>

              {/* Layer 2: Main Display Headline with 3D Perspective Tilt */}
              <motion.h2
                style={{
                  y: themesTitleY,
                  rotateX: themesTitleRotateX,
                  transformStyle: 'preserve-3d',
                }}
                className="font-sans font-semibold tracking-tight text-3xl sm:text-4xl text-[#152036] leading-[1.12] will-change-transform"
              >
                Nine architectural themes.{' '}
                <span className="font-serif italic font-normal text-[#2563EB]">
                  Framed like gallery prints.
                </span>
              </motion.h2>
            </div>

            {/* Layer 3: Subheadline at Trailing Velocity */}
            <motion.p
              style={{ y: themesSubtextY, opacity: themesSubtextOpacity }}
              className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed will-change-transform"
            >
              Cycle through our 3D perspective Coverflow or inspect the Bento Matrix. Click any
              theme to apply its typography and palette to your presentation.
            </motion.p>
          </div>

          <TemplateGallery
            templates={templates}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
          />
        </div>
      </section>

      {/* EDITORIAL SCROLL-SCRUBBED STATEMENT 02 + KINETIC PARALLAX RIBBON */}
      <KineticParallaxRibbon
        primaryText="NARRATIVE SYNTHESIS · LIVE TELEMETRY · INSTANT EXPORT"
        secondaryText="From rough notes to boardroom-ready decks in seconds"
        direction={-1}
      />

      <ScrollScrubbedStatement
        kicker="02 · Studio Architecture"
        statement="Every slide is composed on a precision 16:9 spatial grid — pairing executive headlines with live telemetry charts, speaker scripts, and native PowerPoint export."
        accentWords={['precision', '16:9', 'native', 'PowerPoint']}
        serifWords={['executive', 'headlines', 'telemetry']}
      />

      {/* PROCESS ARCHITECTURE: 3-STEP DAYLIGHT FROSTED GLASS BENTO */}
      <section
        id="process-architecture"
        ref={processSectionRef}
        className="scroll-mt-28 relative z-10 pt-24 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 border-t border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-6xl mx-auto space-y-14">
          <div
            className="text-center max-w-2xl mx-auto space-y-3"
            style={{ perspective: '1100px' }}
          >
            {/* Layer 1: Eyebrow */}
            <motion.div
              style={{ y: processEyebrowY }}
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold uppercase tracking-wider text-[#2563EB] will-change-transform"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>How SlideAI Works</span>
            </motion.div>

            {/* Layer 2: Main Display Headline with 3D Tilt */}
            <motion.h2
              style={{
                y: processTitleY,
                rotateX: processTitleRotateX,
                transformStyle: 'preserve-3d',
              }}
              className="font-sans font-semibold tracking-tight text-3xl sm:text-4xl text-[#152036] leading-[1.12] will-change-transform"
            >
              From thought to{' '}
              <span className="font-serif italic font-normal text-[#2563EB]">presentation</span> in
              three steps.
            </motion.h2>

            {/* Layer 3: Subheadline */}
            <motion.p
              style={{ y: processSubtextY }}
              className="text-sm sm:text-base text-[#475569] leading-relaxed will-change-transform"
            >
              Every deck is engineered for clarity, visual balance, and effortless customization.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Step 01 */}
            <motion.div style={{ y: processCard1Y }} className="h-full will-change-transform">
              <TiltCard maxTilt={4} className="h-full">
                <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <GlassNarrativeIcon />
                      <span className="font-mono text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 whitespace-nowrap shrink-0">
                        01. NARRATIVE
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
            </motion.div>

            {/* Step 02 */}
            <motion.div style={{ y: processCard2Y }} className="h-full will-change-transform">
              <TiltCard maxTilt={4} className="h-full">
                <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <GlassSpatialGridIcon />
                      <span className="font-mono text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 whitespace-nowrap shrink-0">
                        02. SPATIAL LAYOUT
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
            </motion.div>

            {/* Step 03 */}
            <motion.div style={{ y: processCard3Y }} className="h-full will-change-transform">
              <TiltCard maxTilt={4} className="h-full">
                <div className="h-full rounded-3xl bg-white/85 backdrop-blur-xl border border-slate-200/90 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] p-7 sm:p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <GlassLiveExportIcon />
                      <span className="font-mono text-[11px] font-semibold text-[#10B981] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 whitespace-nowrap shrink-0">
                        03. EXPORT &amp; PRESENT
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* UIVERSE-INSPIRED DARK MULTI-COLUMN FOOTER */}
      <footer className="relative z-10 bg-[#0B0B0E] text-white pt-16 pb-12 px-6 sm:px-10 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8">
            {/* Left Brand & License Column */}
            <div className="md:col-span-4 space-y-5">
              {/* Wordmark with gradient underline under first letters */}
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2.5 group cursor-pointer text-left"
              >
                <Logo size="sm" className="group-hover:scale-105 transition-transform duration-200" />
                <span className="inline-flex items-baseline font-sans font-extrabold text-[26px] tracking-tight leading-none select-none">
                  <span className="relative inline-flex flex-col">
                    <span className="bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] bg-clip-text text-transparent">
                      sl
                    </span>
                    <span className="h-[3px] w-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] mt-0.5" />
                  </span>
                  <span className="text-white">ideai</span>
                </span>
              </button>

              {/* Tagline with vertical divider */}
              <div className="flex items-center gap-2.5 text-[14px] text-[#9CA3AF]">
                <span>SlideAI</span>
                <span className="h-4 w-[1.5px] bg-[#6B7280]" aria-hidden="true" />
                <span>The universe of UI &amp; presentations</span>
              </div>

              {/* MIT License Block */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-2 text-[14px] font-bold text-white">
                  <Scale className="w-4 h-4 text-white stroke-[2]" />
                  <span>MIT License</span>
                </div>
                <p className="text-[13px] leading-[1.6] text-[#9CA3AF] max-w-[270px]">
                  All content (UI elements &amp; slide decks) on this site are published under the{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'MIT Open Content License',
                        category: 'LICENSE',
                        body: 'Permission is hereby granted, free of charge, to any person obtaining a copy of the slide templates, UI components, and generated decks on SlideAI to use, copy, modify, merge, publish, distribute, and export (.pptx / .pdf) for personal or commercial use without restriction.',
                      })
                    }
                    className="underline underline-offset-2 text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
                  >
                    MIT License
                  </button>
                  .
                </p>
              </div>

              {/* Social Icons Row (Instagram, Twitter, Discord) */}
              <div className="flex items-center gap-5 pt-2">
                <button
                  type="button"
                  aria-label="Instagram"
                  onClick={() =>
                    setFooterModal({
                      title: 'SlideAI on Instagram',
                      category: 'COMMUNITY',
                      body: 'Follow @slideai.studio for daily spatial presentation showcases, typography breakdowns, and interactive deck templates.',
                    })
                  }
                  className="text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
                >
                  <svg className="w-[21px] h-[21px]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </button>

                <button
                  type="button"
                  aria-label="Twitter"
                  onClick={() =>
                    setFooterModal({
                      title: 'SlideAI on Twitter / X',
                      category: 'COMMUNITY',
                      body: 'Stay updated with real-time product releases, AI prompt engineering tips, and new presentation themes at @SlideAI.',
                    })
                  }
                  className="text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
                >
                  <svg className="w-[21px] h-[21px]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </button>

                <button
                  type="button"
                  aria-label="Discord"
                  onClick={() =>
                    setFooterModal({
                      title: 'SlideAI Discord Community',
                      category: 'COMMUNITY',
                      body: 'Join designers, founders, and storytellers sharing custom slide themes, data visualization layouts, and AI narrative workflows.',
                    })
                  }
                  className="text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
                >
                  <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Column 2: Tools */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-[15px] font-bold text-white tracking-tight">Tools</h4>
              <ul className="space-y-3 text-[14px] text-[#9CA3AF]">
                <li>
                  <button
                    type="button"
                    onClick={focusGeneratorInput}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    SuperSample.dev
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('generator')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    SlideSynthesizer.ai
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('themes-showcase')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    ThemeStudio.dev
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      if (onLoadDemoDeck && DEMO_DECKS.length > 0) {
                        onLoadDemoDeck(DEMO_DECKS[0]);
                      } else {
                        scrollToSection('demo-decks-section');
                      }
                    }}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    LivePresenter.io
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Resources */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-[15px] font-bold text-white tracking-tight">Resources</h4>
              <ul className="space-y-3 text-[14px] text-[#9CA3AF]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('themes-showcase')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Design Systems
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('generator')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Cssbuttons.io
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('how-it-works')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Neumorphism.io
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('demo-decks-section')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Browsergames.gg
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Information */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-[15px] font-bold text-white tracking-tight">Information</h4>
              <ul className="space-y-3 text-[14px] text-[#9CA3AF]">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'SlideAI Engineering & Design Blog',
                        category: 'INFORMATION',
                        body: 'Explore articles on spatial 16:9 typography, zero-latency client-side PPTX compilation, and structured AI narrative synthesis.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Blog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Post & Deck Guidelines',
                        category: 'INFORMATION',
                        body: 'Keep slide headlines concise (under 10 words), pair quantitative claims with chart slides, and maintain WCAG AA contrast across all theme palettes.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Post Guidelines
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Give Feedback',
                        category: 'FEEDBACK',
                        body: 'Have an idea for a new slide archetype, chart layout, or export format? We review all studio feedback directly to shape upcoming releases.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Give feedback
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Report a Bug',
                        category: 'SUPPORT',
                        body: 'If you encounter layout clipping or export issues in a specific deck, include the slide layout type and active theme name so our team can reproduce and patch it immediately.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Report bug
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 5: Legal */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-[15px] font-bold text-white tracking-tight">Legal</h4>
              <ul className="space-y-3 text-[14px] text-[#9CA3AF]">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Terms and Conditions',
                        category: 'LEGAL',
                        body: 'By using SlideAI Studio, you retain full ownership of all presentations, prompts, and exported PPTX/PDF decks created in the workspace.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Terms and Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Privacy Policy',
                        category: 'LEGAL',
                        body: 'Your saved presentations are persisted locally in your browser storage. Prompts sent for AI synthesis are processed securely via server-side API routes without third-party tracking.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Privacy policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Cookie Policy',
                        category: 'LEGAL',
                        body: 'SlideAI uses strictly necessary local storage keys to remember your saved decks, active theme preference, and session state.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Cookie policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      setFooterModal({
                        title: 'Disclaimer',
                        category: 'LEGAL',
                        body: 'AI-generated slide metrics and narrative points are synthesized from your prompt and should be verified before executive or financial distribution.',
                      })
                    }
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Disclaimer
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Line */}
          <div className="mt-14 pt-2 text-[13px] text-[#6B7280]">
            2026 Pixel Galaxies. All rights reserved. - SlideAI.io
          </div>
        </div>
      </footer>

      {/* Interactive Footer Info Modal */}
      {footerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setFooterModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#121318] border border-white/10 p-6 text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
                  {footerModal.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{footerModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">{footerModal.body}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="px-4 py-2 rounded-lg bg-white text-[#0B0B0E] text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
