import { Sparkles, X } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import type { Theme } from './SlideTheme';
import { getFontPairConfig } from '@/lib/slideFormatUtils';

interface SlideKickerProps {
  slide: Slide;
  theme: Theme;
  defaultKicker?: string;
  centered?: boolean;
}

export function SlideKickerHeader({
  slide,
  theme,
  defaultKicker,
  centered = false,
}: SlideKickerProps) {
  const { slides, selectedTemplate, updateSlideFormatting } = useSlideStore();
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const foundIdx = slides.findIndex((s) => s.id === slide.id);
  const slideNum = String(foundIdx >= 0 ? foundIdx + 1 : 1).padStart(2, '0');
  const rawKicker = slide.kicker || defaultKicker || `${slideNum} · SLIDEAI DESIGN SYSTEM`;
  const kickerText = rawKicker.replace(/^0\d{3,}(?=\s*·)/, slideNum);

  return (
    <div
      className={`flex items-center gap-2.5 mb-2 z-10 relative shrink-0 ${
        centered ? 'justify-center' : ''
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full bg-gradient-to-r ${theme.accentGradient} shrink-0`}
      />
      <EditableText
        as="span"
        initialValue={kickerText}
        onSave={(val) => updateSlideFormatting(slide.id, { kicker: val })}
        className={`text-[11px] font-mono uppercase tracking-[0.18em] font-bold ${theme.mutedColor}`}
        style={{ fontFamily: fontConfig.bodyFontCss }}
      />
    </div>
  );
}

interface SlideCalloutFooterProps {
  slide: Slide;
  theme: Theme;
}

export function SlideCalloutFooter({ slide, theme }: SlideCalloutFooterProps) {
  const { selectedTemplate, updateSlideFormatting } = useSlideStore();
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);

  if (!slide.callout) return null;

  return (
    <div
      data-slide-callout="true"
      className={`mt-4 px-5 py-3 rounded-2xl border flex items-center justify-between gap-3 z-20 relative shrink-0 w-full max-w-full box-border overflow-visible ${
        theme.isDark
          ? 'bg-white/10 border-white/20 text-white'
          : 'bg-white/92 border-slate-300/90 text-slate-900 shadow-xs'
      }`}
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1 overflow-visible">
        <div
          className={`w-6 h-6 rounded-lg bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-white shrink-0 shadow-xs`}
        >
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 flex-1 overflow-visible">
          <EditableText
            as="p"
            initialValue={slide.callout}
            onSave={(val) => updateSlideFormatting(slide.id, { callout: val })}
            className={`text-xs md:text-sm font-semibold leading-relaxed whitespace-normal break-words overflow-visible ${theme.bodyColor}`}
          />
        </div>
      </div>
      <button
        type="button"
        data-export-ignore="true"
        onClick={() => updateSlideFormatting(slide.id, { callout: undefined })}
        className={`w-6 h-6 rounded-lg flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity shrink-0 cursor-pointer ${
          theme.isDark ? 'hover:bg-white/10 text-white' : 'hover:bg-slate-200 text-slate-700'
        }`}
        title="Remove Callout Banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
