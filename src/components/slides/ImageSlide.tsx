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

export function ImageSlide({ slide }: SlideProps) {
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
  const isImageLeft = slide.layout === 'split-left';

  const renderContentColumn = () => (
    <div className="flex-1 min-w-0 flex flex-col justify-between z-20 overflow-y-auto scrollbar-none">
      <div className="shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · VISUAL ARCHITECTURE & TOPOLOGY`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
          className={`${density.titleSize} font-extrabold mb-4 tracking-tight leading-tight break-words text-[#1C1917]`}
        />
      </div>

      <ul className="space-y-3 flex flex-col justify-center min-w-0 my-auto">
        {slide.content.map((item, i) => {
          if (isImageBlock(item)) {
            return (
              <li key={i} className="list-none min-w-0">
                <InlineImageBlock
                  block={item}
                  slideId={slide.id}
                  index={i}
                  theme={theme}
                  onDelete={() => removeSlideContentItem(slide.id, i)}
                  onCaptionChange={(caption) => updateSlideImageBlockCaption(slide.id, i, caption)}
                />
              </li>
            );
          }

          const rawText = typeof item === 'string' ? item : '';
          const parsed = parseCardKpiAndHeading(rawText);

          return (
            <li
              key={i}
              className={`flex items-start gap-3.5 group ${cardSurface} ${density.cardPadding} rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] transition-all duration-300 min-w-0 relative overflow-hidden`}
            >
              <CardCornerPetal index={i} className="absolute top-0 right-0 w-16 h-16" />
              <div className="px-3 py-1 mt-0.5 rounded-full bg-[#FFF0E6] border border-[#FFA940]/45 shrink-0 flex items-center justify-center text-[#FA541C] font-mono text-xs font-extrabold">
                0{i + 1}
              </div>
              <div className="min-w-0 flex-1 relative z-10">
                {parsed.metric && (
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
                      className="text-sm font-extrabold px-2.5 py-0.5 rounded-full bg-[#FA541C] text-white"
                    >
                      {parsed.metric}
                    </span>
                    {parsed.heading && (
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1C1917]">
                        {parsed.heading}
                      </span>
                    )}
                  </div>
                )}
                <EditableText
                  as="p"
                  initialValue={rawText}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  style={{ fontFamily: fontConfig.bodyFontCss }}
                  className={`${density.bodySize} text-[#78716C] w-full leading-relaxed font-medium break-words`}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <SlideCalloutFooter slide={slide} theme={theme} />
    </div>
  );

  const renderVisualColumn = () => (
    <div className="w-[44%] shrink-0 relative overflow-hidden z-20 flex items-stretch">
      <div className="w-full h-full relative overflow-hidden rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] shadow-sm">
        <EditableImage
          slideId={slide.id}
          imagePrompt={slide.imagePrompt}
          image={slide.image}
          icon={slide.icon}
          className="w-full h-full"
        />
      </div>
    </div>
  );

  return (
    <div
      className="p-8 h-full flex flex-row gap-6 items-stretch relative overflow-hidden bg-[#FAF6EF]"
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      {isImageLeft ? (
        <>
          {renderVisualColumn()}
          {renderContentColumn()}
        </>
      ) : (
        <>
          {renderContentColumn()}
          {renderVisualColumn()}
        </>
      )}
    </div>
  );
}
