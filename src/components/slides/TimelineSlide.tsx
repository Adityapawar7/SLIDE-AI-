import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function TimelineSlide({ slide }: SlideProps) {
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
      <div className="relative flex-grow overflow-y-auto scrollbar-none flex flex-col pl-10 max-w-5xl py-4 pb-12">
        <div className={`absolute left-[47px] top-6 bottom-6 w-1.5 flex flex-col gap-1 z-10`}>
            <div className={`w-full h-full bg-gradient-to-b ${theme.color} opacity-40 rounded-full`} />
        </div>
        <div className="space-y-10">
          {slide.content.map((item, i) => (
            <div key={i} className="relative flex items-center gap-10 group z-20">
              <div className={`absolute -left-[54px] w-7 h-7 rounded-full bg-gradient-to-r ${theme.color} ring-[6px] ring-background shadow-lg z-10 group-hover:scale-150 transition-transform duration-500 ease-out animate-pulse`} />
              <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-8 rounded-2xl w-full border border-white/5 group-hover:border-white/20 group-hover:translate-x-3 transition-all duration-500 shadow-md hover:bg-white/5`}>
                <EditableText
                  as="p"
                  initialValue={item}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  className={`text-xl leading-relaxed w-full font-bold ${theme.bodyColor}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
