import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function TitleSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: 100 }}
        className={`h-1.5 bg-gradient-to-r ${theme.color} rounded-full mb-6 relative z-10`} 
      />
      <EditableText
        as="h2"
        initialValue={slide.title || 'Presentation Title'}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-5xl md:text-7xl font-black mb-4 ${theme.titleColor} w-full text-center z-10 relative leading-tight py-2 drop-shadow-sm ${selectedTemplate === 'royale' ? 'uppercase tracking-[8px]' : ''}`}
      />
      <div className="flex flex-col items-center w-full max-w-4xl gap-4 mt-6 z-10 relative">
        {slide.content.map((line, i) => (
          <EditableText
            key={i}
            as="p"
            initialValue={line}
            onSave={(val) => updateSlideContentItem(slide.id, i, val)}
            className={`text-2xl ${selectedTemplate === 'aurora' ? 'text-white/60 font-dm-mono tracking-[2px]' : selectedTemplate === 'royale' ? 'text-[#e8d9b0]/80 font-dm-mono tracking-[4px] uppercase' : theme.bodyColor} w-full text-center leading-relaxed font-medium`}
          />
        ))}
      </div>
    </div>
  );
}
