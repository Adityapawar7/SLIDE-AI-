import React from 'react';
import { type Template } from '@/constants';

interface TemplateGalleryProps {
  templates: Template[];
  selectedTemplate: string;
  onSelectTemplate: (id: string) => void;
}

interface TemplateDetail {
  id: string;
  name: string;
  gated: boolean;
  bg: string;
  borderColor: string;
  kicker: string;
  title: string;
  meta: string;
  font: string;
  titleColor: string;
  kickerColor: string;
  metaColor: string;
  accentBar?: string;
}

const TEMPLATE_PREVIEWS: Record<string, TemplateDetail> = {
  editorial: {
    id: 'editorial',
    name: 'Ivory Editorial',
    gated: false,
    bg: '#F5F0E8',
    borderColor: '#E4DFD5',
    kicker: 'STRATEGY ESSAY',
    title: 'The Architecture of Cohesive Systems',
    meta: 'Slide 01 · 2026',
    font: "'Playfair Display', Georgia, serif",
    titleColor: '#14130F',
    kickerColor: '#6B675E',
    metaColor: '#6B675E',
    accentBar: '#14130F',
  },
  arctic: {
    id: 'arctic',
    name: 'Arctic Studio',
    gated: false,
    bg: '#FFFFFF',
    borderColor: '#E4DFD5',
    kicker: 'INFRASTRUCTURE // V2',
    title: 'Distributed Compute at Global Edge',
    meta: 'Latency Benchmark 2026',
    font: "'Plus Jakarta Sans', sans-serif",
    titleColor: '#0F172A',
    kickerColor: '#0284C7',
    metaColor: '#64748B',
    accentBar: '#0284C7',
  },
  paper: {
    id: 'paper',
    name: 'Warm Paper',
    gated: false,
    bg: '#F4EDE4',
    borderColor: '#DCD3C5',
    kicker: 'MANAGEMENT PRINCIPLES',
    title: 'Building Resilient Engineering Teams',
    meta: 'Volume IV · Notes',
    font: "'Playfair Display', Georgia, serif",
    titleColor: '#3D2B1F',
    kickerColor: '#7C6756',
    metaColor: '#8C7A6B',
    accentBar: '#7C6756',
  },
  royale: {
    id: 'royale',
    name: 'Obsidian Royale',
    gated: true,
    bg: '#08080A',
    borderColor: '#242320',
    kicker: 'CAPITAL ADVISORY',
    title: 'Growth Velocity & Market Expansion',
    meta: 'Strictly Confidential · Series A',
    font: "'Cormorant Garamond', Georgia, serif",
    titleColor: '#E8D9B0',
    kickerColor: '#D4A843',
    metaColor: '#8C8370',
    accentBar: '#D4A843',
  },
  ocean: {
    id: 'ocean',
    name: 'Deep Ocean',
    gated: true,
    bg: '#000C1A',
    borderColor: '#0A2640',
    kicker: 'TECHNICAL REPORT',
    title: 'Autonomous Navigation & Marine Telemetry',
    meta: 'Subsea Research Unit',
    font: "'Plus Jakarta Sans', sans-serif",
    titleColor: '#FFFFFF',
    kickerColor: '#00FFC8',
    metaColor: '#94A3B8',
    accentBar: '#00FFC8',
  },
  holo: {
    id: 'holo',
    name: 'Prism Modern',
    gated: true,
    bg: '#0D0E12',
    borderColor: '#232630',
    kicker: 'SYSTEM METRICS',
    title: 'Real-Time Observability & Profiling',
    meta: 'Production Node 01',
    font: "'Plus Jakarta Sans', sans-serif",
    titleColor: '#FFFFFF',
    kickerColor: '#94A3B8',
    metaColor: '#64748B',
    accentBar: '#FFFFFF',
  },
  cinema: {
    id: 'cinema',
    name: 'Crimson Cinema',
    gated: true,
    bg: '#0A0A0C',
    borderColor: '#2E171B',
    kicker: 'NARRATIVE DESIGN',
    title: 'Directing Pace in Digital Storytelling',
    meta: 'Exhibition Reel · 2026',
    font: "'Cormorant Garamond', Georgia, serif",
    titleColor: '#F4EFEA',
    kickerColor: '#DC143C',
    metaColor: '#887B7D',
    accentBar: '#DC143C',
  },
  dusk: {
    id: 'dusk',
    name: 'Copper Dusk',
    gated: true,
    bg: '#140E0A',
    borderColor: '#2D1E16',
    kicker: 'MATERIALS SCIENCE',
    title: 'Industrial Craft & Closed-Loop Refining',
    meta: 'Field Notes · Oct 2026',
    font: "'Playfair Display', Georgia, serif",
    titleColor: '#F5EDE8',
    kickerColor: '#E8720C',
    metaColor: '#8C7E77',
    accentBar: '#E8720C',
  },
  aurora: {
    id: 'aurora',
    name: 'Midnight Studio',
    gated: true,
    bg: '#0A0D14',
    borderColor: '#1C2333',
    kicker: 'KEYNOTE PRESENTATION',
    title: 'The Evolution of Modern Human Interfaces',
    meta: 'Design Summit 2026',
    font: "'Plus Jakarta Sans', sans-serif",
    titleColor: '#FFFFFF',
    kickerColor: '#94A3B8',
    metaColor: '#64748B',
    accentBar: '#38BDF8',
  },
};

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  templates,
  selectedTemplate,
  onSelectTemplate,
}) => {
  return (
    <section id="templates" className="py-20 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E4DFD5]">
        <div>
          <span className="text-[13px] font-medium text-[#6B675E] uppercase tracking-wider block mb-2">
            Curated Themes
          </span>
          <h2 className="font-serif text-[32px] sm:text-[40px] text-[#14130F] font-normal leading-[1.15] tracking-tight">
            Designed for reading, not skimming.
          </h2>
        </div>
        <p className="text-[16px] text-[#6B675E] max-w-md leading-relaxed">
          Every theme is typeset with disciplined contrast, generous margins, and refined typographic pairings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((tpl) => {
          const detail = TEMPLATE_PREVIEWS[tpl.id] || {
            id: tpl.id,
            name: tpl.name,
            gated: false,
            bg: '#FFFFFF',
            borderColor: '#E4DFD5',
            kicker: 'PRESENTATION',
            title: tpl.name,
            meta: 'Slide 01',
            font: "'Geist', sans-serif",
            titleColor: '#14130F',
            kickerColor: '#6B675E',
            metaColor: '#6B675E',
          };

          const isSelected = selectedTemplate === tpl.id;

          return (
            <div
              key={tpl.id}
              className="flex flex-col group text-left"
            >
              {/* 16:9 Thumbnail rendered in template's real colors and fonts */}
              <button
                type="button"
                onClick={() => onSelectTemplate(tpl.id)}
                aria-pressed={isSelected}
                aria-label={`Select ${tpl.name} template`}
                className={`w-full aspect-[16/9] rounded-[10px] p-5 sm:p-6 flex flex-col justify-between text-left transition-all duration-200 cursor-pointer overflow-hidden relative border ${
                  isSelected
                    ? 'ring-2 ring-[#E8552D] ring-offset-2 ring-offset-[#F6F3EE] border-transparent'
                    : 'hover:-translate-y-0.5 border-[#E4DFD5]'
                }`}
                style={{
                  backgroundColor: detail.bg,
                  borderColor: isSelected ? 'transparent' : detail.borderColor,
                }}
              >
                {/* Mini accent bar */}
                {detail.accentBar && (
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px]"
                    style={{ backgroundColor: detail.accentBar }}
                  />
                )}

                {/* Mini Header / Kicker */}
                <div className="flex items-center justify-between w-full">
                  <span
                    className="text-[9px] sm:text-[10px] font-semibold tracking-[0.18em] uppercase"
                    style={{ color: detail.kickerColor, fontFamily: detail.font }}
                  >
                    {detail.kicker}
                  </span>
                  <span
                    className="text-[9px] font-mono opacity-60"
                    style={{ color: detail.metaColor }}
                  >
                    16:9
                  </span>
                </div>

                {/* Mini Title */}
                <div className="my-auto py-2">
                  <h3
                    className="text-[16px] sm:text-[18px] font-medium leading-[1.25] tracking-tight line-clamp-2"
                    style={{ color: detail.titleColor, fontFamily: detail.font }}
                  >
                    {detail.title}
                  </h3>
                </div>

                {/* Mini Footer */}
                <div
                  className="pt-2 border-t flex items-center justify-between w-full text-[9px] sm:text-[10px]"
                  style={{
                    borderColor: `${detail.metaColor}25`,
                    color: detail.metaColor,
                    fontFamily: detail.font,
                  }}
                >
                  <span>{detail.meta}</span>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: detail.accentBar || detail.metaColor }} />
                </div>
              </button>

              {/* Template Label and Gated / Selected status below thumbnail */}
              <div className="mt-3 flex items-center justify-between px-0.5">
                <span className="text-[13px] font-medium text-[#14130F]">
                  {tpl.name}
                </span>

                <div className="flex items-center gap-2">
                  {isSelected && (
                    <span className="text-[11px] font-medium text-[#E8552D] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8552D]" />
                      Selected
                    </span>
                  )}
                  {detail.gated && (
                    <span className="text-[11px] font-medium text-[#6B675E] bg-[#FFFFFF] border border-[#E4DFD5] px-2 py-0.5 rounded-full leading-none">
                      Premium
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
