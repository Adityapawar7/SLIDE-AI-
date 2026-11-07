import React, { useState } from 'react';
import { GeneratorSection } from './GeneratorSection';
import { TemplateGallery } from './TemplateGallery';
import { type Template } from '@/constants';
import { DEMO_DECKS } from '@/lib/storageService';
import type { Presentation } from '@/store/slideStore';
import { NatureParallaxFooter } from './NatureParallaxFooter';
import { GlassmorphicNavbar } from './GlassmorphicNavbar';
import {
  ArrowRight,
  Play,
  Zap,
  Command,
  ChevronDown,
  Check,
  X,
  Sparkles,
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
    model?: any;
    descriptionOverride?: string;
    normalizedTopic?: string;
    audience?: string;
    angle?: string;
    outline?: any[];
  }) => void;
  isGenerating: boolean;
  generationProgress: number;
  setCurrentView: (view: 'landing' | 'editor' | 'pricing' | 'signin' | 'profile') => void;
  onOpenSavedDecks?: () => void;
  onLoadDemoDeck?: (deck: Presentation) => void;
  savedDecksCount?: number;
  currentUser?: { name: string; email: string; avatar?: string; plan?: string; role?: string } | null;
  onSignOut?: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'How does SlideAI generate presentations?',
    a: 'SlideAI uses a 2-stage AI pipeline: first it scopes your audience, narrative angle, and slide-by-slide outline so you have full editorial control, and then synthesizes complete 16:9 slides with structured layouts, telemetry charts, and speaker notes.',
  },
  {
    q: 'Do I need design or PowerPoint skills to use SlideAI?',
    a: 'Not at all. Every slide is automatically formatted on a balanced 16:9 spatial grid using our unified Royal Blue & White studio palette. You can edit any text inline or switch layouts with one click.',
  },
  {
    q: 'Can I customize the slides after AI generates them?',
    a: 'Yes. You can edit every headline, bullet point, metric card, and speaker note directly on the canvas, reorder slides, generate custom visuals, or use the AI Copilot to condense or split slides.',
  },
  {
    q: 'Can I export to native PowerPoint (.pptx) and PDF?',
    a: 'Yes! SlideAI exports genuine, editable widescreen 16:9 PowerPoint (.pptx) files and print-ready PDF decks directly in your browser with zero latency.',
  },
  {
    q: 'Can I import my own PDF, DOCX, or website URL?',
    a: 'Absolutely. Click the + button inside the prompt box to upload a PDF, DOCX, TXT, or Markdown file, or paste any website URL to turn existing documents into a structured slide deck.',
  },
];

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
  onSignOut,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [footerModal, setFooterModal] = useState<{
    title: string;
    category: string;
    body: string;
  } | null>(null);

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
    }, 250);
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] relative overflow-x-hidden selection:bg-[#2563EB] selection:text-white">
      {/* 1. BUILDIFY AI HERO SECTION WITH SKY-BLUE GRADIENT BACKDROP */}
      <section className="buildify-hero-bg relative pb-20 md:pb-28">
        <GlassmorphicNavbar
          onScrollToSection={scrollToSection}
          onFocusGenerator={focusGeneratorInput}
          onOpenPricing={() => setCurrentView('pricing')}
          onOpenSavedDecks={onOpenSavedDecks}
          onOpenProfile={() => setCurrentView('profile')}
          onOpenSignIn={() => setCurrentView('signin')}
          onSignOut={onSignOut}
          savedDecksCount={savedDecksCount}
          currentUser={currentUser}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-10 md:pt-14 text-center space-y-7">
          {/* Top White Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#0F172A] text-xs font-semibold shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)]">
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Most Powerful AI Presentation Builder</span>
          </div>

          {/* Centered White Hero Headline with Serif Italic Second Line */}
          <div className="space-y-4">
            <h1 className="max-w-4xl mx-auto font-sans font-bold tracking-tight leading-[1.08] text-white text-4xl sm:text-5xl md:text-[62px]">
              Build Stunning Presentations
              <span
                className="block font-normal italic text-white/95 mt-1"
                style={{ fontFamily: "'Instrument Serif', 'Playfair Display', Georgia, serif" }}
              >
                with Structured AI
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-white/90 font-normal leading-relaxed">
              Turn your ideas into modern, widescreen 16:9 slide decks in minutes. No design
              headaches, no manual formatting — just smart AI creation and native PowerPoint export.
            </p>
          </div>

          {/* Buildify AI White Prompt Composer Card */}
          <div className="pt-2 text-left">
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

          {/* Sample Presentations Quick-Launch Pill Bar */}
          {onLoadDemoDeck && (
            <div className="pt-3 max-w-4xl mx-auto">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/80 p-3.5 sm:px-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.08)]">
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A]">
                      Inspect a live 16:9 sample deck immediately
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      Pre-built executive decks with telemetry charts, layouts, and speaker scripts:
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {DEMO_DECKS.map((deck) => (
                    <button
                      key={deck.id}
                      type="button"
                      onClick={() => onLoadDemoDeck(deck)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F6FA] hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-slate-200/80 text-xs font-semibold transition-colors duration-150 cursor-pointer"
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

      {/* 2. "FAST INTELLIGENT BUILT FOR CREATORS" ASYMMETRIC BENTO GRID */}
      <section
        id="features-bento"
        className="scroll-mt-24 py-20 md:py-28 px-4 sm:px-6 bg-white"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl md:text-[42px] text-[#0F172A] leading-[1.12]">
              Fast Intelligent
              <span className="block text-[#0F172A]">Built for Creators</span>
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              SlideAI combines structured narrative synthesis with widescreen 16:9 spatial design so
              you can build and launch presentations effortlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Left Column: 2 Stacked Cards */}
            <div className="flex flex-col gap-6">
              {/* Top-Left White Card */}
              <div className="flex-1 rounded-3xl bg-[#F8FAFC] border border-slate-200/80 p-8 flex flex-col justify-between min-h-[220px]">
                <div className="text-4xl sm:text-5xl font-bold text-[#2563EB] tracking-tight">
                  100%
                </div>
                <div className="space-y-1.5 pt-8">
                  <h3 className="font-sans font-bold text-lg text-[#0F172A]">
                    Smart Narrative Synthesis
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    Structured 6 to 12 slide storylines with zero manual formatting.
                  </p>
                </div>
              </div>

              {/* Bottom-Left Deep Navy Card */}
              <div className="flex-1 rounded-3xl bg-[#0B1221] text-white p-8 flex flex-col justify-between min-h-[220px] shadow-[0_18px_40px_-15px_rgba(11,18,33,0.35)]">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                  <Command className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 pt-8">
                  <h3 className="font-sans font-bold text-lg text-white">
                    Auto Layout Engine
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Automatic 16:9 grids, KPI metric cards, and executive split layouts.
                  </p>
                </div>
              </div>
            </div>

            {/* Center Column: Tall Royal Blue Card */}
            <div
              className="rounded-3xl p-8 text-white flex flex-col justify-between min-h-[464px] shadow-[0_24px_50px_-12px_rgba(37,99,235,0.3)] relative overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #4F8BF9 0%, #2563EB 55%, #1D4ED8 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                  16:9
                </span>
                <span className="px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold uppercase tracking-wider text-white">
                  Widescreen Studio
                </span>
              </div>

              {/* Subtle Decorative Wireframe Preview */}
              <div className="my-6 rounded-2xl bg-white/10 border border-white/20 p-4 backdrop-blur-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="h-2 w-20 rounded-full bg-white/70" />
                  <div className="h-2 w-10 rounded-full bg-white/40" />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="h-14 rounded-xl bg-white/20 border border-white/20 p-2 flex flex-col justify-end">
                    <div className="text-xs font-bold text-white">+142%</div>
                  </div>
                  <div className="h-14 rounded-xl bg-white/20 border border-white/20 p-2 flex flex-col justify-end">
                    <div className="text-xs font-bold text-white">99.9%</div>
                  </div>
                  <div className="h-14 rounded-xl bg-white/20 border border-white/20 p-2 flex flex-col justify-end">
                    <div className="text-xs font-bold text-white">2.4x</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-sans font-bold text-2xl text-white tracking-tight">
                    Build decks instantly
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    Enter a topic, upload a document, or paste a URL to synthesize a complete
                    presentation in seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={focusGeneratorInput}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0F172A] hover:bg-blue-50 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#2563EB]" />
                </button>
              </div>
            </div>

            {/* Right Column: Tall Soft Sky Card */}
            <div className="rounded-3xl bg-[#DCE8FE] border border-blue-200/70 p-8 flex flex-col justify-between min-h-[464px]">
              <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm">
                <Zap className="w-6 h-6 fill-current" />
              </div>

              <div className="my-6 rounded-2xl bg-white/80 border border-blue-200/60 p-4 space-y-2.5 shadow-2xs">
                <div className="text-[11px] font-semibold text-[#2563EB] uppercase tracking-wider">
                  AI Copilot Actions
                </div>
                <div className="space-y-1.5">
                  <div className="px-3 py-2 rounded-xl bg-[#F4F8FF] text-xs font-medium text-[#0F172A] flex items-center justify-between">
                    <span>Condense into executive bullets</span>
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#F4F8FF] text-xs font-medium text-[#0F172A] flex items-center justify-between">
                    <span>Split dense slide into 2 slides</span>
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-sans font-bold text-2xl text-[#0F172A] tracking-tight">
                  Improve
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Refine tone, condense bullets, or regenerate visuals inline with a single click.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. "HOW IT WORKS" 3-STEP CARDS WITH OVERSIZED WATERMARK NUMERALS */}
      <section
        id="process-architecture"
        className="scroll-mt-24 py-20 md:py-28 px-4 sm:px-6 bg-[#F8FAFC] border-y border-slate-200/70"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl md:text-[42px] text-[#0F172A] leading-[1.12]">
              How it works
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              Create and export a boardroom-ready presentation in 3 simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                step: 'STEP - 01',
                num: '1',
                title: 'Describe',
                desc: 'Tell SlideAI what you want to present — from a startup pitch to an executive board review.',
              },
              {
                step: 'STEP - 02',
                num: '2',
                title: 'AI Generate',
                desc: 'SlideAI builds a complete 16:9 presentation with layouts, charts, and speaker notes.',
              },
              {
                step: 'STEP - 03',
                num: '3',
                title: 'Launch & Export',
                desc: 'Customize anything inline, present live in fullscreen, or export native PowerPoint (.pptx) and PDF.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl bg-[#F4F8FF] border border-blue-100 p-8 min-h-[260px] flex flex-col justify-between overflow-hidden shadow-[0_8px_24px_-12px_rgba(37,99,235,0.08)]"
              >
                <div className="relative z-10">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                    {item.step}
                  </span>
                </div>

                <div className="relative z-10 space-y-2 max-w-[82%] pt-12">
                  <h3 className="font-sans font-bold text-xl text-[#0F172A] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                {/* Oversized Watermark Numeral in Bottom-Right */}
                <span
                  aria-hidden="true"
                  style={{ color: 'rgba(37, 99, 235, 0.14)' }}
                  className="pointer-events-none select-none absolute -bottom-6 right-4 font-sans font-bold text-[120px] leading-none"
                >
                  {item.num}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SHOWCASE & TEMPLATES SECTION ("Built by Real Founders, Not Developers") */}
      <section
        id="themes-showcase"
        className="scroll-mt-24 py-20 md:py-28 px-4 sm:px-6 bg-white"
      >
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl md:text-[42px] text-[#0F172A] leading-[1.12]">
              Built for Real Teams,
              <span className="block text-[#2563EB]">Not Slide Designers</span>
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              Every deck uses a single cohesive Royal Blue &amp; White studio system across hero
              slides, KPI metrics, structured timelines, and executive summaries.
            </p>
          </div>

          <TemplateGallery
            templates={templates}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
          />
        </div>
      </section>

      {/* 5. INLINE PRICING SECTION USING UIVERSE EMMANUELH-DEV ROUNDED-3XL CARD DESIGN */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-[#F4F8FF] border-t border-blue-100/80">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl md:text-[42px] text-[#0F172A] leading-[1.12]">
              Simple, Transparent Pricing
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              Start building and exporting presentations for free, or upgrade as your team grows.
            </p>
          </div>

          {/* Uiverse.io by emmanuelh-dev Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                name: 'Starter',
                subtitle: 'Suitable to start creating immediately.',
                price: '$0',
                period: '/mo',
                features: [
                  'Unlimited local presentations in browser',
                  '3 pre-built executive sample decks',
                  'Client-side PowerPoint (.pptx) & PDF export',
                  'Full inline slide & speaker notes editor',
                ],
                cta: 'Get started',
                featured: false,
              },
              {
                name: 'Pro Studio',
                subtitle: 'Suitable to grow steadily.',
                price: '$16',
                period: '/mo',
                features: [
                  'Unlimited AI-synthesized presentations',
                  '2-stage outline & audience calibration',
                  'Inline AI visual & chart generation',
                  'Native 16:9 PPTX, PDF & JSON exports',
                ],
                cta: 'Get started',
                featured: true,
              },
              {
                name: 'Enterprise',
                subtitle: 'For teams standardizing deck quality.',
                price: '$39',
                period: '/mo',
                features: [
                  'Everything in Pro Studio',
                  'Custom Brand Kit colors & logo watermark',
                  'Workspace JSON backup & cloud sync',
                  'Priority low-latency AI synthesis',
                ],
                cta: 'Get started',
                featured: false,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between bg-white rounded-3xl transition-all ${
                  tier.featured
                    ? 'border-2 border-[#2563EB] shadow-[0_20px_50px_-12px_rgba(37,99,235,0.16)] relative'
                    : 'border border-slate-200/90 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.06)]'
                }`}
              >
                <div className="px-6 py-8 sm:p-10 sm:pb-6">
                  <div className="grid items-center justify-center w-full grid-cols-1 text-left">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-medium tracking-tighter text-gray-600 lg:text-3xl">
                          {tier.name}
                        </h3>
                        {tier.featured && (
                          <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-gray-500">{tier.subtitle}</p>
                    </div>
                    <div className="mt-6">
                      <p>
                        <span className="text-5xl font-light tracking-tight text-black">
                          {tier.price}
                        </span>
                        <span className="text-base font-medium text-gray-500"> {tier.period} </span>
                      </p>
                    </div>
                  </div>

                  <ul className="mt-6 pt-6 border-t border-slate-100 space-y-2.5">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#475569]">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex px-6 pb-8 sm:px-8">
                  <button
                    type="button"
                    onClick={() => setCurrentView('pricing')}
                    className={`flex items-center justify-center w-full px-6 py-2.5 text-center duration-200 border-2 rounded-full inline-flex text-sm font-medium focus:outline-none cursor-pointer ${
                      tier.featured
                        ? 'text-white bg-[#2563EB] border-[#2563EB] hover:bg-transparent hover:text-[#2563EB]'
                        : 'text-white bg-black border-black hover:bg-transparent hover:border-black hover:text-black'
                    }`}
                  >
                    {tier.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. "GOT QUESTIONS WE GOT ANSWERS" FAQ ACCORDION SECTION */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl text-[#0F172A] leading-[1.12]">
              Got Questions
              <span className="block text-[#64748B] font-normal text-2xl sm:text-3xl mt-1">
                we got answers
              </span>
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-sans font-semibold text-base text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2563EB]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#64748B] leading-relaxed pr-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. SLIDEAI INTERACTIVE ZERO-LAG PARALLAX MEADOW & 3D BUTTERFLY FOOTER */}
      <NatureParallaxFooter
        onFocusGenerator={focusGeneratorInput}
        onScrollToSection={scrollToSection}
        onOpenPricing={() => setCurrentView('pricing')}
        onOpenModal={(modalInfo) => setFooterModal(modalInfo)}
      />

      {/* Interactive Footer Info Modal */}
      {footerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setFooterModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-white/10 p-6 text-white shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
                  {footerModal.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{footerModal.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{footerModal.body}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setFooterModal(null)}
                className="px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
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
