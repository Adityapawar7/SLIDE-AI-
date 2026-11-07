import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import {
  BackgroundDecor,
  CardCornerPetal,
  MicroStarburstDoodle,
  SparkleDashAccent,
} from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';
import { getFontPairConfig } from '@/lib/slideFormatUtils';

interface SlideProps {
  slide: Slide;
}

export function TitleSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = getSlideTheme(selectedTemplate);
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const isSplit = slide.layout === 'split-right' || slide.layout === 'split-left';
  const isSplitLeft = slide.layout === 'split-left';

  if (isSplit) {
    const textCol = (
      <div className="flex-1 min-w-0 flex flex-col justify-center z-20">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker="01 · AESTHETICS KEYNOTE"
        />
        <EditableText
          as="h2"
          initialValue={slide.title || 'Presentation Title'}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
          className="text-4xl md:text-5xl font-extrabold mb-4 text-[#1C1917] leading-[1.08] tracking-tight"
        />
        <SparkleDashAccent primaryColor="#FA541C" amberColor="#FFA940" className="mb-4" />
        <div className="flex flex-col gap-3 mt-1 z-10 relative">
          {slide.content.map((line, i) =>
            isImageBlock(line) ? null : (
              <EditableText
                key={i}
                as="p"
                initialValue={typeof line === 'string' ? line : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                style={{ fontFamily: fontConfig.bodyFontCss }}
                className="text-lg md:text-xl text-[#78716C] leading-relaxed font-medium"
              />
            )
          )}
        </div>
      </div>
    );

    const visualCol = (
      <div className="w-[45%] shrink-0 z-20 flex items-stretch">
        <div className="w-full h-full relative overflow-hidden rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] shadow-sm">
          <CardCornerPetal index={0} className="absolute top-0 right-0 w-24 h-24 z-10" />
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
        className="p-10 flex flex-row gap-8 items-stretch h-full relative overflow-hidden bg-[#FAF6EF]"
        style={{ fontFamily: fontConfig.bodyFontCss }}
      >
        <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
        {isSplitLeft ? (
          <>
            {visualCol}
            {textCol}
          </>
        ) : (
          <>
            {textCol}
            {visualCol}
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center justify-center h-full text-center p-12 relative overflow-hidden bg-[#FAF6EF]"
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 max-w-5xl w-full bg-[#FFFFFF] border border-[#F0E6D8] rounded-3xl px-10 py-11 shadow-sm overflow-hidden flex flex-col items-center">
        {/* Flat Organic Corner Petal Graphics bleeding into Hero card corners */}
        <CardCornerPetal index={0} className="absolute -top-2 -right-2 w-36 h-36" />
        <CardCornerPetal index={1} className="absolute -bottom-2 -left-2 w-28 h-28 rotate-180" />

        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker="01 · AESTHETICS EDITORIAL BRIEFING"
          centered
        />

        <EditableText
          as="h2"
          initialValue={slide.title || 'Presentation Title'}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
          className="text-5xl md:text-6xl font-extrabold mb-4 text-[#1C1917] max-w-4xl w-full text-center z-10 relative leading-[1.08] tracking-tight py-1"
        />

        <div className="flex items-center justify-center gap-3 my-3 z-10">
          <MicroStarburstDoodle color="#FA541C" secondaryColor="#FFA940" className="w-5 h-5" />
          <div className="h-1.5 w-20 rounded-full bg-[#FA541C]" />
          <MicroStarburstDoodle color="#FFA940" secondaryColor="#FF6584" className="w-5 h-5" />
        </div>

        <div className="flex flex-col items-center w-full max-w-3xl gap-2.5 mt-2 z-10 relative">
          {slide.content.map((line, i) => {
            if (isImageBlock(line)) {
              return (
                <div key={i} className="max-w-md w-full">
                  <InlineImageBlock
                    block={line}
                    slideId={slide.id}
                    index={i}
                    theme={theme}
                    onDelete={() => removeSlideContentItem(slide.id, i)}
                    onCaptionChange={(caption) => updateSlideImageBlockCaption(slide.id, i, caption)}
                  />
                </div>
              );
            }

            return (
              <EditableText
                key={i}
                as="p"
                initialValue={typeof line === 'string' ? line : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                style={{ fontFamily: fontConfig.bodyFontCss }}
                className="text-xl md:text-2xl text-[#78716C] w-full text-center leading-relaxed font-medium"
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
