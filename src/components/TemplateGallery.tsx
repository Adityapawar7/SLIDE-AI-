import React, { useState } from 'react';
import {
  Check,
  ArrowRight,
} from 'lucide-react';
import { type Template } from '@/constants';

interface TemplateGalleryProps {
  templates: Template[];
  selectedTemplate: string;
  setSelectedTemplate: (id: string) => void;
}

interface AestheticsSlidePreviewSpec {
  id: string;
  slideNumber: string;
  archetype: string;
  category: string;
  headline: string;
  subline: string;
  type: 'hero' | 'metrics' | 'process' | 'breaker';
}

const AESTHETICS_SHOWCASE_SLIDES: AestheticsSlidePreviewSpec[] = [
  {
    id: 'aesthetics-hero',
    slideNumber: '01',
    archetype: 'Executive Pitch Deck',
    category: 'Series A & Board Narratives',
    headline: 'Autonomous Cloud Security Architecture',
    subline:
      'Structured 16:9 title and value proposition layout with royal blue accent hierarchy and speaker notes.',
    type: 'hero',
  },
  {
    id: 'aesthetics-metrics',
    slideNumber: '02',
    archetype: 'KPI & Telemetry Grid',
    category: 'Quantitative Proof Cards',
    headline: 'Validated Enterprise Performance Benchmarks',
    subline:
      'High-contrast tabular display numerals paired with clear operational labels and baseline comparisons.',
    type: 'metrics',
  },
  {
    id: 'aesthetics-process',
    slideNumber: '03',
    archetype: '3-Stage Execution Roadmap',
    category: 'Workflow & Rollout Architecture',
    headline: 'From Intent Scoping to Production Rollout',
    subline:
      'Numbered step cards on crisp white surfaces with soft sky-blue step badges and clear milestones.',
    type: 'process',
  },
  {
    id: 'aesthetics-breaker',
    slideNumber: '04',
    archetype: 'Royal Blue Section Breaker',
    category: 'High-Contrast Chapter Divider',
    headline: 'Quarterly Strategic Priorities & Next Steps',
    subline:
      'Full-bleed royal blue (#2563EB) chapter divider slide designed to anchor transitions in boardroom reviews.',
    type: 'breaker',
  },
];

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  setSelectedTemplate,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const handleSelectSlide = (index: number) => {
    setActiveIndex(index);
    setSelectedTemplate('aesthetics');
  };

  const renderSlidePreviewCard = (
    slideSpec: AestheticsSlidePreviewSpec,
    isFocused: boolean
  ) => {
    const isBreaker = slideSpec.type === 'breaker';

    return (
      <div
        className={`relative w-full aspect-[16/10] rounded-2xl overflow-hidden transition-colors duration-150 select-none ${
          isBreaker ? 'bg-[#2563EB]' : 'bg-[#F8FAFC]'
        } ${
          isFocused
            ? 'ring-2 ring-[#2563EB]'
            : 'border border-slate-200 hover:border-[#2563EB]/50'
        }`}
      >
        <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
          {/* Top Kicker Row */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-mono font-semibold ${
                isBreaker ? 'text-blue-100' : 'text-[#2563EB]'
              }`}
            >
              {slideSpec.slideNumber} · {slideSpec.category}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                isBreaker
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EFF6FF] text-[#2563EB]'
              }`}
            >
              <Check className="w-3 h-3" />
              16:9 Studio
            </span>
          </div>

          {/* Archetype Specific Body */}
          {slideSpec.type === 'hero' && (
            <div className="my-auto bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
              <div className="text-lg sm:text-xl font-bold text-[#0F172A] leading-snug tracking-tight mb-2">
                {slideSpec.headline}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                {slideSpec.subline}
              </p>
            </div>
          )}

          {slideSpec.type === 'metrics' && (
            <div className="my-auto space-y-3">
              <div className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                {slideSpec.headline}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { num: '4.8x', label: 'Deck Velocity', color: '#2563EB' },
                  { num: '94%', label: 'Board Clarity', color: '#0F172A' },
                  { num: '16:9', label: 'Native Ratio', color: '#2563EB' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="bg-white border border-slate-200 rounded-xl p-3"
                  >
                    <div
                      className="text-xl sm:text-2xl font-bold tracking-tight leading-none mb-1 tabular-nums"
                      style={{ color: m.color }}
                    >
                      {m.num}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slideSpec.type === 'process' && (
            <div className="my-auto space-y-3">
              <div className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                {slideSpec.headline}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { step: '01', title: 'Scope Intent', copy: 'Normalize topic & audience' },
                  { step: '02', title: 'Spatial Grid', copy: 'Compose 16:9 cards' },
                  { step: '03', title: 'Native Export', copy: 'PPTX & vector PDF' },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="bg-white border border-slate-200 rounded-xl p-3"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] font-mono text-[10px] font-bold mb-1.5">
                      {s.step}
                    </span>
                    <div className="text-xs font-bold text-[#0F172A] leading-tight">
                      {s.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      {s.copy}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slideSpec.type === 'breaker' && (
            <div className="my-auto py-2">
              <div className="text-[11px] font-mono text-blue-100 font-semibold mb-1.5">
                Chapter Divider Layout
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white leading-tight tracking-tight mb-2">
                {slideSpec.headline}
              </div>
              <p className="text-xs text-blue-100 leading-relaxed max-w-md">
                {slideSpec.subline}
              </p>
            </div>
          )}

          {/* Bottom Metadata Bar */}
          <div
            className={`pt-2.5 border-t flex items-center justify-between gap-2 text-xs ${
              isBreaker ? 'border-white/20 text-white' : 'border-slate-200 text-[#0F172A]'
            }`}
          >
            <span className="font-semibold truncate">{slideSpec.archetype}</span>
            <span
              className={`text-[11px] font-mono ${
                isBreaker ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              Slide {slideSpec.slideNumber}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {AESTHETICS_SHOWCASE_SLIDES.map((slideSpec, idx) => (
        <div
          key={slideSpec.id}
          onClick={() => handleSelectSlide(idx)}
          className="cursor-pointer group bg-white rounded-3xl border border-slate-200 p-3.5 hover:border-[#2563EB]/50 transition-colors duration-150 flex flex-col justify-between gap-3"
        >
          {renderSlidePreviewCard(slideSpec, activeIndex === idx)}
          <div className="px-1.5 pb-1 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                {slideSpec.archetype}
              </h3>
              <p className="text-xs text-slate-500">{slideSpec.category}</p>
            </div>
            <span className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-[#2563EB] text-slate-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
