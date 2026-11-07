import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor, CardCornerPetal } from './BackgroundDecor';
import { SlideKickerHeader, SlideCalloutFooter } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';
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
  const theme = getSlideTheme(selectedTemplate);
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

  const saveCardBody = (
    index: number,
    newBody: string,
    parsed: ReturnType<typeof parseCardKpiAndHeading>
  ) => {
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
          defaultKicker={`0${slide.id} · CORE PILLARS & INSIGHTS`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
          className={`${density.titleSize} font-extrabold mb-4 tracking-tight leading-[1.1] relative z-10 text-[#1C1917]`}
        />
      </div>

      <div className={`grid ${gridColsClass} gap-4 flex-grow items-stretch z-10 my-auto`}>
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
              className={`${cardSurface} rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] p-5 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group`}
            >
              <CardCornerPetal index={i} className="absolute top-0 right-0 w-20 h-20" />

              <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-3 py-1 rounded-full bg-[#FFF0E6] border border-[#FFA940]/45 text-[#FA541C] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#1C1917] break-words">
                    {parsed.heading || `PILLAR 0${i + 1}`}
                  </span>
                </div>
              </div>

              {showBigKpi && parsed.metric && (
                <div className="my-1 relative z-10">
                  <span
                    data-kpi-metric="true"
                    style={{
                      fontFamily: fontConfig.headingFontCss,
                      fontWeight: 800,
                      color: i % 2 === 0 ? '#FA541C' : '#1C1917',
                    }}
                    className="text-4xl md:text-5xl font-extrabold tracking-tight leading-none block"
                  >
                    {parsed.metric}
                  </span>
                </div>
              )}

              <EditableText
                as="p"
                initialValue={cleanBody}
                onSave={(val) => saveCardBody(i, val, parsed)}
                style={{ fontFamily: fontConfig.bodyFontCss }}
                className="text-base md:text-lg text-[#78716C] w-full leading-snug font-medium relative z-10"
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
      <div className="w-full h-full relative overflow-hidden rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] shadow-sm">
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
      } relative overflow-hidden bg-[#FAF6EF]`}
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      {isSplitLeft && renderVisualPanel()}
      {renderCardsSection()}
      {isSplitRight && renderVisualPanel()}
    </div>
  );
}
