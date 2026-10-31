import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { SlideKickerHeader, SlideCalloutFooter } from './SlideChrome';
import { themes } from './SlideTheme';
import {
  getFontPairConfig,
  getCardVariantClasses,
  getDensityClasses,
  parseCardKpiAndHeading,
} from '@/lib/slideFormatUtils';

interface SlideProps {
  slide: Slide;
}

export function ContentSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const density = getDensityClasses(slide.density);
  const cardSurface = getCardVariantClasses(slide.cardVariant, theme.cardClass, theme.isDark);

  const isSplitRight = slide.layout === 'split-right';
  const isSplitLeft = slide.layout === 'split-left';
  const isSplit = isSplitRight || isSplitLeft;
  const isKpiMode = slide.layout === 'kpi-cards';
  const isThreeCol = slide.layout === 'three-column';

  const gridColsClass = isSplit
    ? 'grid-cols-1'
    : isThreeCol || (isKpiMode && slide.content.length === 3)
    ? 'grid-cols-1 md:grid-cols-3'
    : 'grid-cols-1 md:grid-cols-2';

  const saveCardBody = (index: number, newBody: string, parsed: ReturnType<typeof parseCardKpiAndHeading>) => {
    const trimmed = newBody.trim();
    if (parsed.metric && !trimmed.includes(parsed.metric)) {
      const reconstructed = parsed.heading
        ? `${parsed.metric} · ${parsed.heading} — ${trimmed}`
        : `${parsed.metric} — ${trimmed}`;
      updateSlideContentItem(slide.id, index, reconstructed);
    } else {
      updateSlideContentItem(slide.id, index, trimmed);
    }
  };

  const renderCardsSection = () => (
    <div className="flex-1 min-w-0 flex flex-col justify-between z-10 overflow-y-auto scrollbar-none">
      <div className="shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · CORE ARCHITECTURE & INSIGHTS`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss }}
          className={`${density.titleSize} font-black mb-4 tracking-tight leading-[1.12] relative z-10 ${theme.titleColor}`}
        />
      </div>

      <div className={`grid ${gridColsClass} gap-3.5 flex-grow items-stretch z-10 my-auto`}>
        {slide.content.map((item, i) => {
          if (isImageBlock(item)) {
            return (
              <InlineImageBlock
                key={i}
                block={item}
                slideId={slide.id}
                index={i}
                theme={theme}
                onDelete={() => removeSlideContentItem(slide.id, i)}
                onCaptionChange={(caption) => updateSlideImageBlockCaption(slide.id, i, caption)}
              />
            );
          }

          const rawText = typeof item === 'string' ? item : '';
          const parsed = parseCardKpiAndHeading(rawText);
          const cleanBody = parsed.body || rawText;
          const showBigKpi = isKpiMode || Boolean(parsed.metric);

          return (
            <div
              key={i}
              className={`${cardSurface} rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group`}
            >
              {slide.cardVariant !== 'minimal' && (
                <div
                  className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${theme.accentGradient} opacity-80 group-hover:opacity-100 transition-opacity`}
                />
              )}

              <div className="flex items-center justify-between gap-2 mb-1.5 pl-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg bg-gradient-to-br ${theme.accentGradient} text-white font-mono text-[11px] font-bold flex items-center justify-center shadow-xs shrink-0`}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className={`text-[11px] font-mono uppercase tracking-wider font-bold break-words ${theme.mutedColor}`}
                  >
                    {parsed.heading || `PILLAR 0${i + 1}`}
                  </span>
                </div>
                {showBigKpi && parsed.metric && (
                  <span
                    data-kpi-metric="true"
                    style={{ fontFamily: fontConfig.headingFontCss, color: theme.accent }}
                    className="text-xl md:text-2xl font-black tracking-tight shrink-0"
                  >
                    {parsed.metric}
                  </span>
                )}
              </div>

              <EditableText
                as="p"
                initialValue={cleanBody}
                onSave={(val) => saveCardBody(i, val, parsed)}
                style={{ fontFamily: fontConfig.bodyFontCss }}
                className={`text-base md:text-lg ${theme.bodyColor} w-full leading-snug pl-2 font-medium`}
              />
            </div>
          );
        })}
      </div>
      <SlideCalloutFooter slide={slide} theme={theme} />
    </div>
  );

  const renderVisualPanel = () => (
    <div className="w-[44%] shrink-0 relative overflow-hidden z-20 flex items-stretch">
      <div
        className={`w-full h-full relative overflow-hidden rounded-3xl border shadow-2xl ${
          theme.isDark ? 'border-white/15 bg-slate-950/60' : 'border-slate-300/90 bg-white/85'
        }`}
      >
        <EditableImage
          slideId={slide.id}
          imagePrompt={slide.imagePrompt || slide.title}
          image={slide.image}
          icon={slide.icon}
          className="w-full h-full"
        />
      </div>
    </div>
  );

  return (
    <div
      className={`p-8 h-full flex ${
        isSplit ? 'flex-row gap-6 items-stretch' : 'flex-col'
      } relative overflow-hidden`}
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      {isSplitLeft && renderVisualPanel()}
      {renderCardsSection()}
      {isSplitRight && renderVisualPanel()}
    </div>
  );
}
