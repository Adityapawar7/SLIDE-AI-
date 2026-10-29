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
      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-6xl mx-auto w-full relative z-10 pb-2 overflow-y-auto scrollbar-none">
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#152036] items-center justify-center text-sm font-black text-white z-20 border border-white/20 shadow-xl">
          VS
        </div>
        {slide.content.map((col, i) => (
          <div
            key={i}
            className={`${theme.cardClass} p-8 rounded-3xl h-full border-t-4 relative overflow-hidden group transition-all duration-300 shadow-lg flex flex-col ${
              i === 0 ? 'border-t-blue-500' : 'border-t-emerald-500'
            }`}
          >
            <div className="flex items-center mb-5 relative z-10 shrink-0">
              <h4
                className={`text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full ${
                  i === 0
                    ? theme.isDark
                      ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/40'
                      : 'bg-blue-100 text-blue-800 ring-1 ring-blue-300'
                    : theme.isDark
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                }`}
              >
                {i === 0 ? 'Approach A' : 'Approach B'}
              </h4>
            </div>
            <EditableText
              as="p"
              initialValue={typeof col === 'string' ? col : col.caption || col.prompt || ''}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-xl ${theme.bodyColor} leading-relaxed relative z-10 border-none flex-grow font-semibold overflow-y-auto scrollbar-none`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
