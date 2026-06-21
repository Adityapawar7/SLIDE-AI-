import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ConclusionSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`w-20 h-20 rounded-full bg-gradient-to-br ${theme.color} flex items-center justify-center mb-6 shadow-xl z-10 animate-bounce`}
      >
        <Check className="w-12 h-12 text-white" />
      </motion.div>

      <EditableText
        as="h2"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-5xl md:text-7xl font-black mb-6 tracking-tight z-10 relative ${theme.titleColor} drop-shadow-md`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl mt-8 z-10 relative overflow-y-auto scrollbar-none max-h-[50%] shrink-0 pr-2 pb-4">
        {slide.content.map((col, i) => (
          <div key={i} className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-6 rounded-[2rem] h-full border border-white/10 relative overflow-hidden group hover:-translate-y-3 transition-all duration-500 shadow-xl flex flex-col`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${theme.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
            <EditableText
              as="p"
              initialValue={col}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} leading-relaxed relative z-10 border-none flex-grow font-bold`}
            />
          </div>
        ))}
      </div>
      <div className={`mt-8 h-1 w-24 bg-gradient-to-r ${theme.color} rounded-full opacity-40 z-10`} />
    </div>
  );
}
