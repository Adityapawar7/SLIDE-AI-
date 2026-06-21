import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ContentSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-grow items-stretch z-10">
        {slide.content.map((item, i) => (
          <div key={i} className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : theme.isDark ? 'glass' : 'bg-black/5'} rounded-3xl p-6 flex flex-col justify-center hover:bg-black/10 transition-all duration-300 border ${theme.isDark ? 'border-white/5' : 'border-black/5'} relative overflow-hidden group shadow-xl`}>
             <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${theme.color} opacity-40 group-hover:opacity-100 transition-opacity`} />
            <EditableText
              as="p"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} w-full leading-relaxed py-2 font-medium`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
