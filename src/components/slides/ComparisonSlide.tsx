import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ComparisonSlide({ slide }: SlideProps) {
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
        className={`text-4xl md:text-5xl font-black mb-6 text-center tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch max-w-6xl mx-auto w-full relative z-10 pb-4 overflow-y-auto scrollbar-none pr-2">
        <div className="hidden md:flex absolute left-1/2 top-[40%] -translate-x-1/2 w-14 h-14 rounded-full bg-black/60 items-center justify-center text-lg font-black text-white z-20 backdrop-blur-xl border border-white/10 shadow-2xl ring-4 ring-white/5 animate-pulse">
            VS
        </div>
        {slide.content.map((col, i) => (
          <div key={i} className={`glass p-10 rounded-[2.5rem] h-full border-t-[8px] relative overflow-hidden group hover:-translate-y-3 transition-all duration-500 shadow-xl hover:shadow-2xl flex flex-col ${i === 0 ? 'border-indigo-500' : 'border-rose-500'}`}>
            <div className={`absolute top-0 right-0 p-16 -m-16 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity duration-700 bg-gradient-to-br ${i === 0 ? 'from-indigo-500 to-purple-600' : 'from-rose-500 to-pink-600'}`} />
            <div className="flex items-center mb-8 relative z-10 shrink-0">
                <h4 className={`text-xl font-bold uppercase tracking-widest px-6 py-2 rounded-full ${i === 0 ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40' : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'}`}>
                    {i === 0 ? "Approach A" : "Approach B"}
                </h4>
            </div>
            <EditableText
              as="p"
              initialValue={col}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} leading-relaxed relative z-10 border-none flex-grow font-bold overflow-y-auto scrollbar-none`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
