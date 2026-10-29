import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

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
  const fontStyle = { fontFamily: theme.font };

  return (
    <div
      className="flex flex-col items-center justify-center h-full text-center p-12 relative overflow-hidden"
      style={fontStyle}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 96 }}
        className={`h-1.5 bg-gradient-to-r ${theme.accentGradient} rounded-full mb-6 relative z-10`}
      />
      <EditableText
        as="h2"
        initialValue={slide.title || 'Presentation Title'}
        onSave={(val) => updateSlideTitle(slide.id, val)}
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
              className={`text-2xl ${theme.bodyColor} opacity-90 w-full text-center leading-relaxed font-medium`}
            />
          );
        })}
      </div>
    </div>
  );
}
