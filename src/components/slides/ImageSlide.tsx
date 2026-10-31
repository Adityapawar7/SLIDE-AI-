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

export function ImageSlide({ slide }: SlideProps) {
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
          style={{ fontFamily: fontConfig.headingFontCss }}
          className={`${density.titleSize} font-black mb-4 tracking-tight leading-tight break-words ${theme.titleColor}`}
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
              className={`flex items-start gap-3.5 group ${cardSurface} ${density.cardPadding} rounded-2xl transition-all duration-300 min-w-0`}
            >
              <div
                className={`w-7 h-7 mt-0.5 rounded-xl bg-gradient-to-br ${theme.accentGradient} shrink-0 flex items-center justify-center text-white font-mono text-xs font-bold shadow-xs`}
              >
                0{i + 1}
              </div>
              <div className="min-w-0 flex-1">
                {parsed.metric && (
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      style={{ fontFamily: fontConfig.headingFontCss }}
                      className={`text-sm font-black px-2 py-0.5 rounded-md bg-gradient-to-r ${theme.accentGradient} text-white`}
                    >
                      {parsed.metric}
                    </span>
                    {parsed.heading && (
                      <span
                        className={`text-xs font-mono uppercase tracking-wider font-bold ${theme.mutedColor}`}
                      >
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
                  className={`${density.bodySize} ${theme.bodyColor} w-full leading-relaxed font-medium break-words`}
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
      <div
        className={`w-full h-full relative overflow-hidden rounded-3xl border shadow-2xl ${
          theme.isDark ? 'border-white/15 bg-slate-950/60' : 'border-slate-300/90 bg-white/80'
        }`}
      >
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
      className="p-8 h-full flex flex-row gap-6 items-stretch relative overflow-hidden"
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
