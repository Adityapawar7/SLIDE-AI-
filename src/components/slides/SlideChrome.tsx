import { Sparkles, X } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import type { Theme } from './SlideTheme';
import { getFontPairConfig } from '@/lib/slideFormatUtils';
import { MicroStarburstDoodle, SparkleDashAccent } from './BackgroundDecor';

interface SlideKickerProps {
  slide: Slide;
  theme: Theme;
  defaultKicker?: string;
  centered?: boolean;
  contrast?: boolean;
}

export function SlideKickerHeader({
  slide,
  theme,
  defaultKicker,
  centered = false,
  contrast = false,
}: SlideKickerProps) {
  const { slides, selectedTemplate, updateSlideFormatting } = useSlideStore();
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const foundIdx = slides.findIndex((s) => s.id === slide.id);
  const slideNum = String(foundIdx >= 0 ? foundIdx + 1 : 1).padStart(2, '0');
  const rawKicker = slide.kicker || defaultKicker || `${slideNum} · AESTHETICS EDITORIAL`;
  const kickerText = rawKicker.replace(/^0\d{3,}(?=\s*·)/, slideNum);

  return (
    <div
      className={`flex items-center gap-2.5 mb-2.5 z-10 relative shrink-0 ${
        centered ? 'justify-center' : ''
      }`}
    >
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] border shadow-2xs ${
          contrast
            ? 'bg-white/20 text-white border-white/30'
            : 'bg-[#FFF0E6] text-[#FA541C] border-[#FFA940]/45'
        }`}
        style={{ fontFamily: fontConfig.headingFontCss }}
      >
        <MicroStarburstDoodle
          color={contrast ? '#FFF9F2' : '#FA541C'}
          secondaryColor="#FFA940"
          className="w-3.5 h-3.5 shrink-0"
        />
        <EditableText
          as="span"
          initialValue={kickerText}
          onSave={(val) => updateSlideFormatting(slide.id, { kicker: val })}
          className={contrast ? 'text-white' : 'text-[#FA541C]'}
          style={{ fontFamily: fontConfig.headingFontCss }}
        />
      </span>
      {!centered && (
        <SparkleDashAccent
          primaryColor={contrast ? '#FFF9F2' : theme.accent}
          amberColor="#FFA940"
          className="hidden sm:block opacity-85"
        />
      )}
    </div>
  );
}

interface SlideCalloutFooterProps {
  slide: Slide;
  theme: Theme;
}

export function SlideCalloutFooter({ slide }: SlideCalloutFooterProps) {
  const { selectedTemplate, updateSlideFormatting } = useSlideStore();
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);

  if (!slide.callout) return null;

  return (
    <div
      data-slide-callout="true"
      className="mt-4 px-5 py-3 rounded-2xl border border-[#F0E6D8] bg-[#FFF0E6] text-[#1C1917] shadow-xs flex items-center justify-between gap-3 z-20 relative shrink-0 w-full max-w-full box-border overflow-visible"
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1 overflow-visible">
        <div className="w-7 h-7 rounded-full bg-[#FA541C] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 flex-1 overflow-visible">
          <EditableText
            as="p"
            initialValue={slide.callout}
            onSave={(val) => updateSlideFormatting(slide.id, { callout: val })}
            className="text-xs md:text-sm font-bold leading-relaxed whitespace-normal break-words overflow-visible text-[#1C1917]"
          />
        </div>
      </div>
      <button
        type="button"
        data-export-ignore="true"
        onClick={() => updateSlideFormatting(slide.id, { callout: undefined })}
        className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity shrink-0 cursor-pointer hover:bg-[#F0E6D8] text-[#78716C]"
        title="Remove Callout Banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
