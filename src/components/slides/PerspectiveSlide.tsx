import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function PerspectiveSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-8 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
       
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-4 tracking-tight text-center relative z-20 ${theme.titleColor} py-2`}
      />

      {/* Subtitle accent */}
      <div className="flex justify-center mb-4 z-10">
        <div className={`h-1 w-24 bg-gradient-to-r ${theme.color} rounded-full`} />
      </div>
      
      <div className="flex-grow flex items-center justify-center relative z-10" style={{ perspective: '1200px' }}>
        <div className="flex gap-6 items-center justify-center w-full max-w-5xl px-4">
          {slide.content.slice(0, 4).map((item, i) => {
            const total = Math.min(slide.content.length, 4);
            const mid = (total - 1) / 2;
            const offset = i - mid;
            const rotation = offset * 8;
            const translateZ = -Math.abs(offset) * 30;
            
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 60, rotateY: rotation * 2 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  rotateY: rotation,
                  z: translateZ,
                }}
                transition={{ 
                  delay: i * 0.15, 
                  duration: 0.6, 
                  ease: [0.22, 1, 0.36, 1] 
                }}
                whileHover={{ 
                  y: -16,
                  rotateY: 0,
                  z: 40,
                  scale: 1.04,
                  transition: { duration: 0.35, ease: 'easeOut' }
                }}
                className={`relative flex-1 min-w-0 max-w-[280px] ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} rounded-3xl p-7 border border-white/10 shadow-2xl flex flex-col gap-5 cursor-pointer group overflow-hidden`}
                style={{ 
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Glow overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${theme.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl`} />
                
                {/* Number badge */}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.color} flex items-center justify-center text-lg font-black text-white shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-300 relative z-10`}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                
                {/* Content text */}
                <EditableText
                  as="p"
                  initialValue={item}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  className={`text-base font-semibold leading-relaxed w-full relative z-10 ${theme.bodyColor}`}
                />
                
                {/* Bottom accent bar */}
                <div className={`h-1.5 w-10 bg-gradient-to-r ${theme.color} rounded-full opacity-30 group-hover:opacity-100 group-hover:w-full transition-all duration-500 mt-auto relative z-10`} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
