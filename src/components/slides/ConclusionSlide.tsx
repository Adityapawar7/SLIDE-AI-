import { Check } from 'lucide-react';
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

export function ConclusionSlide({ slide }: SlideProps) {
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
      className="p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden"
      style={fontStyle}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`w-16 h-16 rounded-full bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center mb-5 shadow-xl z-10`}
      >
        <Check className="w-9 h-9 text-white" />
      </motion.div>

      <EditableText
        as="h2"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-6xl font-black mb-5 tracking-tight z-10 relative ${theme.titleColor} drop-shadow-sm`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl mt-4 z-10 relative overflow-y-auto scrollbar-none max-h-[52%] shrink-0 px-2 pb-2">
        {slide.content.map((col, i) => {
          if (isImageBlock(col)) {
            return (
              <InlineImageBlock
                key={i}
                block={col}
                slideId={slide.id}
                index={i}
                theme={theme}
                onDelete={() => removeSlideContentItem(slide.id, i)}
                onCaptionChange={(caption) => updateSlideImageBlockCaption(slide.id, i, caption)}
              />
            );
          }

          return (
            <div
              key={i}
              className={`${theme.cardClass} p-6 rounded-3xl h-full relative overflow-hidden group transition-all duration-300 shadow-lg flex flex-col justify-center`}
            >
              <EditableText
                as="p"
                initialValue={typeof col === 'string' ? col : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl ${theme.bodyColor} leading-relaxed relative z-10 border-none font-semibold`}
              />
            </div>
          );
        })}
      </div>
      <div className={`mt-6 h-1 w-24 bg-gradient-to-r ${theme.accentGradient} rounded-full opacity-60 z-10`} />
    </div>
  );
}
