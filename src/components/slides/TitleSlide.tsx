import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { themes } from './SlideTheme';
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
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const isSplit = slide.layout === 'split-right' || slide.layout === 'split-left';
  const isSplitLeft = slide.layout === 'split-left';

  if (isSplit) {
    const textCol = (
      <div className="flex-1 min-w-0 flex flex-col justify-center z-20">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker="01 · EXECUTIVE KEYNOTE BRIEFING"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 72 }}
          className={`h-1.5 bg-gradient-to-r ${theme.accentGradient} rounded-full mb-5 relative z-10`}
        />
        <EditableText
          as="h2"
          initialValue={slide.title || 'Presentation Title'}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss }}
          className={`text-4xl md:text-5xl font-black mb-5 ${theme.titleColor} leading-[1.08] tracking-tight`}
        />
        <div className="flex flex-col gap-3 mt-2 z-10 relative">
          {slide.content.map((line, i) =>
            isImageBlock(line) ? null : (
              <EditableText
                key={i}
                as="p"
                initialValue={typeof line === 'string' ? line : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                style={{ fontFamily: fontConfig.bodyFontCss }}
                className={`text-lg md:text-xl ${theme.bodyColor} opacity-90 leading-relaxed font-medium`}
              />
            )
          )}
        </div>
      </div>
    );

    const visualCol = (
      <div className="w-[45%] shrink-0 z-20 flex items-stretch">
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
        className="p-10 flex flex-row gap-8 items-stretch h-full relative overflow-hidden"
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
      className="flex flex-col items-center justify-center h-full text-center p-12 relative overflow-hidden"
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <SlideKickerHeader
        slide={slide}
        theme={theme}
        defaultKicker="01 · EXECUTIVE KEYNOTE BRIEFING"
        centered
      />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 96 }}
        className={`h-1.5 bg-gradient-to-r ${theme.accentGradient} rounded-full mb-6 relative z-10`}
      />
      <EditableText
        as="h2"
        initialValue={slide.title || 'Presentation Title'}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        style={{ fontFamily: fontConfig.headingFontCss }}
        className={`text-5xl md:text-6xl font-black mb-5 ${theme.titleColor} max-w-5xl w-full text-center z-10 relative leading-[1.1] py-1 drop-shadow-sm ${
          selectedTemplate === 'royale' ? 'uppercase tracking-[4px]' : ''
        }`}
      />
      <div className="flex flex-col items-center w-full max-w-4xl gap-3 mt-4 z-10 relative">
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
              className={`text-2xl ${theme.bodyColor} opacity-90 w-full text-center leading-relaxed font-medium`}
            />
          );
        })}
      </div>
    </div>
  );
}
