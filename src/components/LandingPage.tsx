import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { TemplateGallery } from './TemplateGallery';
import { type Template } from '@/constants';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  user: any;
  setView: (view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
  children: React.ReactNode;
  selectedTemplate?: string;
  setSelectedTemplate?: (template: string) => void;
  templates?: Template[];
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onSignIn,
  user,
  setView,
  children,
  selectedTemplate = 'editorial',
  setSelectedTemplate = () => {},
  templates = [],
}) => {
  const currentYear = new Date().getFullYear();

  const scrollToGenerator = () => {
    const el = document.getElementById('generator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const textarea = el.querySelector('textarea');
      if (textarea) textarea.focus();
    } else {
      onGetStarted();
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3EE] text-[#14130F] font-sans flex flex-col selection:bg-[#E8552D]/15 selection:text-[#14130F]">
      
      {/* ── Top Navigation: Flat, Hairline border, Solid background, Serif wordmark without badge ── */}
      <header className="sticky top-0 z-50 bg-[#F6F3EE] border-b border-[#E4DFD5]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand Zone: Wordmark only */}
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="font-serif text-[26px] text-[#14130F] tracking-tight hover:opacity-85 transition-opacity"
          >
            SlideAI
          </a>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#6B675E]">
            <a
              href="#generator"
              onClick={(e) => { e.preventDefault(); scrollToGenerator(); }}
              className="hover:text-[#14130F] transition-colors"
            >
              Generator
            </a>
            <a
              href="#templates"
              className="hover:text-[#14130F] transition-colors"
            >
              Templates
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#14130F] transition-colors"
            >
              How it works
            </a>
            <button
              type="button"
              onClick={() => setView('pricing')}
              className="hover:text-[#14130F] transition-colors cursor-pointer"
            >
              Pricing
            </button>
          </nav>

          {/* Action Zone */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setView('dashboard')}
                  className="text-[14px] font-medium text-[#6B675E] hover:text-[#14130F] transition-colors hidden sm:block"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setView('profile')}
                  className="w-8 h-8 rounded-full bg-[#14130F] text-white text-[12px] font-medium flex items-center justify-center cursor-pointer hover:bg-[#2A2925] transition-colors"
                >
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="text-[14px] font-medium text-[#14130F] hover:text-[#6B675E] transition-colors px-3 py-1.5"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={scrollToGenerator}
              className="bg-[#E8552D] text-white text-[13px] font-medium h-9 px-4 rounded-[10px] hover:bg-[#D4441F] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>New deck</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content Container ── */}
      <main className="flex-1">
        
        {/* ── Hero Section: Left-aligned serif headline, supporting line, single primary button ── */}
        <section className="pt-20 pb-12 sm:pt-28 sm:pb-16 px-6 max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <h1 className="font-serif text-[44px] sm:text-[56px] md:text-[72px] text-[#14130F] leading-[1.05] tracking-tight font-normal text-left">
              Turn a rough idea into a finished deck.
            </h1>

            <p className="text-[16px] text-[#6B675E] max-w-xl leading-relaxed mt-6 text-left">
              Describe a topic, paste unformatted meeting notes, or outline key arguments. SlideAI structures the narrative, typesets each slide, and delivers clean, presentation-ready decks.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={scrollToGenerator}
                className="bg-[#E8552D] text-white text-[16px] font-medium h-12 px-7 rounded-[10px] hover:bg-[#D4441F] active:scale-[0.99] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer w-fit"
              >
                <span>Start creating</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#templates"
                className="text-[14px] font-medium text-[#6B675E] hover:text-[#14130F] transition-colors inline-flex items-center gap-1 px-3 py-2"
              >
                <span>Explore 9 editorial themes</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* ── Generator Section ── */}
        <section className="py-8 px-6 max-w-7xl mx-auto">
          {children}
        </section>

        {/* ── Template Gallery Section ── */}
        {templates.length > 0 && (
          <TemplateGallery
            templates={templates}
            selectedTemplate={selectedTemplate}
            onSelectTemplate={setSelectedTemplate}
          />
        )}

        {/* ── Editorial How It Works: 3 Clean Steps ── */}
        <section id="how-it-works" className="py-20 px-6 max-w-7xl mx-auto border-t border-[#E4DFD5]">
          <div className="mb-12">
            <span className="text-[13px] font-medium text-[#6B675E] uppercase tracking-wider block mb-2">
              Process
            </span>
            <h2 className="font-serif text-[32px] sm:text-[40px] text-[#14130F] font-normal tracking-tight">
              From thought to presentation in three steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-white border border-[#E4DFD5] rounded-[10px] p-8 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[13px] text-[#6B675E] block mb-4">
                  01 / OUTLINE
                </span>
                <h3 className="font-serif text-[24px] text-[#14130F] font-normal leading-tight mb-3">
                  Narrative synthesis
                </h3>
                <p className="text-[14px] text-[#6B675E] leading-relaxed">
                  Provide a brief prompt or dump raw data. The model builds a cohesive presentation arc with logical progression and clear takeaways.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#E4DFD5] text-[12px] text-[#6B675E]">
                Audience-aware structure
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-[#E4DFD5] rounded-[10px] p-8 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[13px] text-[#6B675E] block mb-4">
                  02 / TYPE & HIERARCHY
                </span>
                <h3 className="font-serif text-[24px] text-[#14130F] font-normal leading-tight mb-3">
                  Editorial typesetting
                </h3>
                <p className="text-[14px] text-[#6B675E] leading-relaxed">
                  Slides are composed with generous margins, strict type scales, and balanced line lengths. No cramped bullet lists or visual slop.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#E4DFD5] text-[12px] text-[#6B675E]">
                Built-in 16:9 proportion rules
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-[#E4DFD5] rounded-[10px] p-8 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[13px] text-[#6B675E] block mb-4">
                  03 / DELIVERY
                </span>
                <h3 className="font-serif text-[24px] text-[#14130F] font-normal leading-tight mb-3">
                  Edit, present & export
                </h3>
                <p className="text-[14px] text-[#6B675E] leading-relaxed">
                  Refine slide copy inline, rearrange slides with keyboard shortcuts, present directly in fullscreen, or download as PowerPoint (.pptx) or PDF.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-[#E4DFD5] text-[12px] text-[#6B675E]">
                Native PPTX & PDF export
              </div>
            </div>
          </div>
        </section>

        {/* ── Closing Section: Dark Ink (#14130F) Block with Serif Headline & One Button ── */}
        <section className="py-16 px-6 max-w-7xl mx-auto">
          <div className="bg-[#14130F] rounded-[10px] p-10 sm:p-14 md:p-16 text-left border border-[#26241E]">
            <div className="max-w-2xl">
              <span className="text-[13px] font-medium text-[#A39E93] uppercase tracking-wider block mb-3">
                Executive Clarity
              </span>
              <h2 className="font-serif text-[32px] sm:text-[40px] md:text-[48px] text-white font-normal leading-[1.1] tracking-tight">
                Decks that get read, remembered, and approved.
              </h2>
              <p className="text-[16px] text-[#A39E93] leading-relaxed mt-4">
                Start with a concept and generate a complete, structured deck with purposeful typography and zero fluff.
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={scrollToGenerator}
                  className="bg-[#E8552D] text-white text-[16px] font-medium h-12 px-7 rounded-[10px] hover:bg-[#D4441F] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Create your deck</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Minimal Footer: Dynamic Year, Minimal clean links ── */}
      <footer className="border-t border-[#E4DFD5] bg-[#F6F3EE] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-baseline justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <span className="font-serif text-[22px] text-[#14130F] tracking-tight">
              SlideAI
            </span>
            <span className="text-[13px] text-[#6B675E]">
              © {currentYear} SlideAI. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#6B675E]">
            <a
              href="#generator"
              onClick={(e) => { e.preventDefault(); scrollToGenerator(); }}
              className="hover:text-[#14130F] transition-colors"
            >
              Generator
            </a>
            <a
              href="#templates"
              className="hover:text-[#14130F] transition-colors"
            >
              Templates
            </a>
            <button
              type="button"
              onClick={() => setView('pricing')}
              className="hover:text-[#14130F] transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <span className="text-[#E4DFD5]">|</span>
            <span className="text-[#6B675E]">
              Designed with Instrument Serif & Geist
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
