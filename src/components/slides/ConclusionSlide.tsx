import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor, MicroStarburstDoodle } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';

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
  const theme = getSlideTheme(selectedTemplate);
  const fontStyle = { fontFamily: theme.font };

  return (
    <div
      className="p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden bg-[#FA541C]"
      style={fontStyle}
    >
      {/* Full-Bleed High-Contrast Poppy Orange (#FA541C) Section Divider / Conclusion Canvas */}
      <BackgroundDecor
        selectedTemplate={selectedTemplate}
        slideId={slide.id}
        variant="contrast"
      />

      <SlideKickerHeader
        slide={slide}
        theme={theme}
        defaultKicker={`0${slide.id} · HIGH-CONTRAST EXECUTIVE SUMMARY`}
        centered
        contrast
      />

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="w-14 h-14 rounded-full bg-[#FAF6EF] text-[#FA541C] flex items-center justify-center mb-4 shadow-md z-10 border-2 border-[#FFA940]"
      >
        <Check className="w-7 h-7 stroke-[3]" />
      </motion.div>

      <EditableText
        as="h2"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        style={{ fontWeight: 800 }}
        className="text-4xl md:text-6xl font-extrabold mb-5 tracking-tight z-10 relative text-white max-w-4xl leading-[1.08]"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-5xl mt-2 z-10 relative overflow-y-auto scrollbar-none max-h-[52%] shrink-0 px-2 pb-2">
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
              className="bg-[#FAF6EF] border border-[#F0E6D8] p-5 rounded-2xl h-full relative overflow-hidden group transition-all duration-300 shadow-sm flex flex-col justify-center text-left"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E6] border border-[#FFA940]/50 text-[#FA541C] font-mono text-xs font-extrabold">
                  0{i + 1}
                </span>
                <MicroStarburstDoodle color="#FA541C" secondaryColor="#FFA940" className="w-4 h-4" />
              </div>
              <EditableText
                as="p"
                initialValue={typeof col === 'string' ? col : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className="text-lg text-[#1C1917] leading-relaxed relative z-10 border-none font-bold"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
