import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { type Template } from '@/constants';
import {
  Check,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import { TiltCard } from './TiltCard';

interface TemplateGalleryProps {
  templates: Template[];
  selectedTemplate: string;
  setSelectedTemplate: (id: string) => void;
}

interface ThemeVisualSpec {
  canvasBg: string;
  cardBg: string;
  border: string;
  accent: string;
  secondaryAccent: string;
  textPrimary: string;
  textMuted: string;
  tag: string;
  headline: string;
  metricValue: string;
  metricDelta: string;
  fontClass: string;
  bars: number[];
}

const THEME_VISUAL_SPECS: Record<string, ThemeVisualSpec> = {
  aurora: {
    canvasBg: 'bg-gradient-to-br from-[#0D0221] via-[#1A0533] to-[#0A1628]',
    cardBg: 'bg-white/10',
    border: 'border-purple-400/30',
    accent: '#A855F7',
    secondaryAccent: '#00A3FF',
    textPrimary: 'text-white',
    textMuted: 'text-purple-200/75',
    tag: 'SERIES B // PITCH ARCHITECTURE',
    headline: 'Autonomous Cloud Infrastructure at Global Scale',
    metricValue: '$42.8M',
    metricDelta: '+184% YoY ARR',
    fontClass: 'font-sans font-bold tracking-tight',
    bars: [38, 56, 74, 96],
  },
  royale: {
    canvasBg: 'bg-gradient-to-br from-[#08080A] via-[#121216] to-[#1A1610]',
    cardBg: 'bg-[#181612]/90',
    border: 'border-[#D4A843]/40',
    accent: '#D4A843',
    secondaryAccent: '#E8D9B0',
    textPrimary: 'text-[#F5ECD5]',
    textMuted: 'text-[#D4A843]/80',
    tag: 'PRIVATE WEALTH // ANNUAL SUMMIT',
    headline: 'Sovereign Capital Allocation & Global Macro Alpha',
    metricValue: '$1.4B',
    metricDelta: '+340 bps Outperformance',
    fontClass: 'font-serif font-semibold tracking-tight',
    bars: [48, 64, 82, 94],
  },
  editorial: {
    canvasBg: 'bg-[#F5F0E8]',
    cardBg: 'bg-white/90',
    border: 'border-stone-300',
    accent: '#9A3412',
    secondaryAccent: '#44403C',
    textPrimary: 'text-stone-900',
    textMuted: 'text-stone-600',
    tag: 'MONOGRAPH // ISSUE NO. 14',
    headline: 'The Renaissance of Tactile Craft in Digital Products',
    metricValue: '4.9×',
    metricDelta: 'Reader Retention',
    fontClass: 'font-serif font-semibold tracking-tight',
    bars: [44, 62, 79, 88],
  },
  ocean: {
    canvasBg: 'bg-gradient-to-b from-[#000810] via-[#001833] to-[#002244]',
    cardBg: 'bg-cyan-950/50',
    border: 'border-cyan-400/35',
    accent: '#00FFC8',
    secondaryAccent: '#38BDF8',
    textPrimary: 'text-white',
    textMuted: 'text-cyan-200/75',
    tag: 'CLIMATE TECH // MARITIME TELEMETRY',
    headline: 'Subsea Autonomous Sensor Grid & Carbon Sequestration',
    metricValue: '18.6Mt',
    metricDelta: '99.4% Verification Rate',
    fontClass: 'font-sans font-bold tracking-tight',
    bars: [35, 58, 76, 95],
  },
  paper: {
    canvasBg: 'bg-gradient-to-br from-[#F4EDE4] to-[#E8E0D0]',
    cardBg: 'bg-[#FAF6F0]',
    border: 'border-[#3D2B1F]/20',
    accent: '#8C4A27',
    secondaryAccent: '#3D2B1F',
    textPrimary: 'text-[#2C1E16]',
    textMuted: 'text-[#6E5544]',
    tag: 'ARCHITECTURAL DIGEST // STUDIO REVIEW',
    headline: 'Biophilic Urbanism & Mass Timber Structural Systems',
    metricValue: '-62%',
    metricDelta: 'Embodied Carbon Drop',
    fontClass: 'font-serif font-semibold tracking-tight',
    bars: [85, 68, 52, 34],
  },
  holo: {
    canvasBg: 'bg-gradient-to-br from-[#05050D] via-[#0F0722] to-[#051824]',
    cardBg: 'bg-white/10',
    border: 'border-pink-500/40',
    accent: '#FF0080',
    secondaryAccent: '#00E5FF',
    textPrimary: 'text-white',
    textMuted: 'text-pink-200/80',
    tag: 'GEN-AI LABS // MULTIMODAL ENGINE',
    headline: 'Real-Time Neural Rendering & Zero-Latency Synthesis',
    metricValue: '120fps',
    metricDelta: '4.2ms Inference Latency',
    fontClass: 'font-sans font-extrabold tracking-tight',
    bars: [50, 72, 86, 98],
  },
  cinema: {
    canvasBg: 'bg-gradient-to-br from-[#080104] via-[#1C040B] to-[#090204]',
    cardBg: 'bg-rose-950/40',
    border: 'border-[#DC143C]/40',
    accent: '#FF2A54',
    secondaryAccent: '#FDA4AF',
    textPrimary: 'text-white',
    textMuted: 'text-rose-200/75',
    tag: 'FEATURE PRODUCTION // KEYNOTE',
    headline: 'Global Streaming Originals & Theatrical Window Strategy',
    metricValue: '142M',
    metricDelta: '+68% Premiere Streams',
    fontClass: 'font-serif font-semibold tracking-tight',
    bars: [42, 60, 81, 96],
  },
  arctic: {
    canvasBg: 'bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF]',
    cardBg: 'bg-white',
    border: 'border-blue-200',
    accent: '#0055CC',
    secondaryAccent: '#3B82F6',
    textPrimary: 'text-[#0A1628]',
    textMuted: 'text-slate-600',
    tag: 'PRECISION HEALTH // CLINICAL TRIALS',
    headline: 'Genomic Biomarker Discovery & Diagnostics Accuracy',
    metricValue: '99.94%',
    metricDelta: 'n = 28,400 Cohort',
    fontClass: 'font-sans font-bold tracking-tight',
    bars: [62, 75, 88, 97],
  },
  dusk: {
    canvasBg: 'bg-gradient-to-br from-[#1A0D00] via-[#2D1200] to-[#1A0C20]',
    cardBg: 'bg-amber-950/40',
    border: 'border-[#E8720C]/40',
    accent: '#F59E0B',
    secondaryAccent: '#FB923C',
    textPrimary: 'text-amber-50',
    textMuted: 'text-amber-200/75',
    tag: 'NEXT-GEN ENERGY // GRID STORAGE',
    headline: 'Utility-Scale Thermal Storage & Solar Dispatch Economics',
    metricValue: '840GWh',
    metricDelta: '$24/MWh Levelized Cost',
    fontClass: 'font-sans font-semibold tracking-tight',
    bars: [40, 63, 80, 94],
  },
};

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  templates,
  selectedTemplate,
  setSelectedTemplate,
}) => {
  const [viewMode, setViewMode] = useState<'coverflow' | 'bento'>('coverflow');

  const initialIndex = Math.max(
    0,
    templates.findIndex((t) => t.id === selectedTemplate)
  );
  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);

  useEffect(() => {
    const idx = templates.findIndex((t) => t.id === selectedTemplate);
    if (idx !== -1) {
      setActiveIndex(idx);
    }
  }, [selectedTemplate, templates]);

  const total = templates.length;

  const stepPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const stepNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleLoadThemeInStudio = (id: string) => {
    setSelectedTemplate(id);
    const el = document.getElementById('generator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const getCircularOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const renderSlidePreviewCard = (template: Template, isCenterOrActive: boolean) => {
    const spec = THEME_VISUAL_SPECS[template.id] || THEME_VISUAL_SPECS.aurora;
    const isSelected = selectedTemplate === template.id;

    return (
      /* Crisp White Gallery Frame so every theme looks like a framed physical print */
      <div
        className={`bg-white p-3 rounded-2xl border transition-all duration-300 ${
          isSelected
            ? 'border-[#2563EB] shadow-[0_20px_50px_rgba(37,99,235,0.14)] ring-2 ring-[#2563EB]/15'
            : isCenterOrActive
            ? 'border-slate-200/90 shadow-[0_20px_50px_rgba(21,32,54,0.09)]'
            : 'border-slate-200/80 shadow-[0_12px_32px_-8px_rgba(21,32,54,0.06)] hover:border-slate-300'
        }`}
      >
        {/* 16:9 Slide Artwork Canvas */}
        <div
          className={`relative aspect-[16/9] w-full rounded-xl overflow-hidden p-5 sm:p-6 flex flex-col justify-between ${spec.canvasBg}`}
        >
          {/* Subtle architectural hairline inside slide */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          {/* Top Slide Header */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: spec.accent }}
              />
              <span
                className={`font-mono text-[10px] tracking-widest uppercase truncate ${spec.textMuted}`}
              >
                {spec.tag}
              </span>
            </div>

            {isSelected && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#10B981] text-white font-mono text-[10px] font-semibold shrink-0">
                <Check className="w-3 h-3" />
                Active
              </span>
            )}
          </div>

          {/* Center Slide Content: Headline + Mini Data Chart */}
          <div className="relative z-10 grid grid-cols-12 gap-4 items-end my-auto py-2">
            <div className="col-span-7 space-y-2">
              <h4
                className={`text-sm sm:text-base md:text-lg leading-snug line-clamp-2 ${spec.fontClass} ${spec.textPrimary}`}
              >
                {spec.headline}
              </h4>
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-1 w-8 rounded-full"
                  style={{ backgroundColor: spec.accent }}
                />
                <span
                  className="inline-block h-1 w-3 rounded-full opacity-50"
                  style={{ backgroundColor: spec.secondaryAccent }}
                />
              </div>
            </div>

            {/* Mini Telemetry Bar Card */}
            <div
              className={`col-span-5 rounded-xl p-2.5 border ${spec.cardBg} ${spec.border} backdrop-blur-md`}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 mb-1.5">
                <span className={`font-mono text-xs sm:text-sm font-bold ${spec.textPrimary}`}>
                  {spec.metricValue}
                </span>
                <span
                  className="font-mono text-[9px] font-semibold truncate"
                  style={{ color: spec.accent }}
                >
                  {spec.metricDelta}
                </span>
              </div>
              <div className="flex items-end gap-1.5 h-8 pt-1">
                {spec.bars.map((height, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex-1 rounded-t transition-all duration-500"
                    style={{
                      height: `${height}%`,
                      backgroundColor:
                        bIdx === spec.bars.length - 1 ? spec.accent : spec.secondaryAccent,
                      opacity: bIdx === spec.bars.length - 1 ? 1 : 0.45,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Slide Footer */}
          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-current/10">
            <span className={`text-[11px] font-medium ${spec.textMuted}`}>
              {template.name}
            </span>
            <span className={`font-mono text-[10px] ${spec.textMuted}`}>01 / 08</span>
          </div>
        </div>

        {/* White Gallery Frame Caption Bar */}
        <div className="pt-3 px-1 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#152036] truncate">
                {template.name}
              </h3>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">{template.description}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleLoadThemeInStudio(template.id);
            }}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              isSelected
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-[#F2F6F5] hover:bg-[#2563EB] text-[#152036] hover:text-white border border-slate-200/80'
            }`}
          >
            <span>{isSelected ? 'Selected' : 'Load Theme'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-8">
      {/* Top Controls Bar: View Toggle + Coverflow Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Segmented Control */}
        <div className="inline-flex items-center p-1 rounded-full bg-white border border-slate-200/90 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('coverflow')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'coverflow'
                ? 'bg-[#152036] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#152036]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D Coverflow</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('bento')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'bento'
                ? 'bg-[#152036] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#152036]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Bento Matrix</span>
          </button>
        </div>

        {/* Coverflow Arrow Pills */}
        {viewMode === 'coverflow' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-2 hidden sm:inline">
              Theme {activeIndex + 1} of {total}
            </span>
            <button
              type="button"
              onClick={stepPrev}
              className="w-10 h-10 rounded-full bg-white border border-slate-200 text-[#152036] hover:border-[#2563EB] hover:text-[#2563EB] shadow-sm flex items-center justify-center transition-all cursor-pointer"
              aria-label="Previous theme"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              className="w-10 h-10 rounded-full bg-white border border-slate-200 text-[#152036] hover:border-[#2563EB] hover:text-[#2563EB] shadow-sm flex items-center justify-center transition-all cursor-pointer"
              aria-label="Next theme"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: 3D PERSPECTIVE COVERFLOW */}
      {viewMode === 'coverflow' ? (
        <div className="space-y-6">
          <div
            className="relative w-full h-[360px] sm:h-[420px] flex items-center justify-center overflow-hidden select-none"
            style={{ perspective: '1400px' }}
          >
            {templates.map((template, idx) => {
              const offset = getCircularOffset(idx);
              if (Math.abs(offset) > 2) return null;

              const isCenter = offset === 0;
              const translateX = offset * 280;
              const translateZ = isCenter ? 0 : -Math.abs(offset) * 130;
              const rotateY = offset === 0 ? 0 : offset < 0 ? 32 : -32;
              const scale = isCenter ? 1.03 : Math.max(0.78, 1 - Math.abs(offset) * 0.12);
              const opacity = isCenter ? 1 : Math.max(0.35, 1 - Math.abs(offset) * 0.32);
              const zIndex = 30 - Math.abs(offset) * 10;

              return (
                <motion.div
                  key={template.id}
                  initial={false}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 240,
                    damping: 28,
                  }}
                  style={{
                    zIndex,
                    transformStyle: 'preserve-3d',
                  }}
                  onClick={() => {
                    if (isCenter) {
                      handleLoadThemeInStudio(template.id);
                    } else {
                      setActiveIndex(idx);
                      setSelectedTemplate(template.id);
                    }
                  }}
                  className="absolute w-[90%] max-w-[540px] cursor-pointer"
                >
                  {renderSlidePreviewCard(template, isCenter)}
                </motion.div>
              );
            })}
          </div>

          {/* Quick Theme Selector Pills Under Coverflow */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {templates.map((t, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setSelectedTemplate(t.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#152036] text-white shadow-sm'
                      : 'bg-white border border-slate-200/90 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* VIEW 2: BENTO MATRIX */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <TiltCard key={template.id} maxTilt={5} className="h-full">
              <div
                onClick={() => handleLoadThemeInStudio(template.id)}
                className="cursor-pointer h-full"
              >
                {renderSlidePreviewCard(template, selectedTemplate === template.id)}
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
};
