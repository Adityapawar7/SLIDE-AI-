import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ImageSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-0 h-full flex relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <div className="flex-1 p-10 flex flex-col justify-center z-20">
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-5xl font-black mb-6 tracking-tight ${theme.titleColor} drop-shadow-md`}
        />
        <ul className="space-y-3 flex flex-col justify-center">
          {slide.content.map((item, i) => (
            <li key={i} className={`flex items-start gap-4 group ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-4 rounded-2xl border border-white/5 hover:border-white/20 hover:bg-white/10 transition-all duration-300 shadow-xl`}>
              <div className={`w-3.5 h-3.5 mt-2 rounded-full bg-gradient-to-r ${theme.color} flex-shrink-0 shadow-[0_0_10px_currentColor] group-hover:scale-125 transition-transform`} />
              <EditableText
                as="p"
                initialValue={item}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl ${theme.bodyColor} w-full leading-relaxed font-medium`}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1 relative overflow-hidden group">
        <div className={`absolute inset-0 bg-gradient-to-r ${selectedTemplate === 'light' ? 'from-white via-white/40' : 'from-black via-black/40'} to-transparent z-10 pointer-events-none`} />
        <EditableImage 
          slideId={slide.id} 
          imagePrompt={slide.imagePrompt} 
          image={slide.image} 
          icon={slide.icon}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
        />
      </div>
    </div>
  );
}
