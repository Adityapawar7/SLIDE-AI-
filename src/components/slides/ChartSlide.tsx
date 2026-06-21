import { Check } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { ChartEditor } from '../ChartEditor';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ChartSlide({ slide }: SlideProps) {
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
      <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} rounded-[2rem] p-6 mb-4 flex-grow flex flex-col justify-center border-white/10 relative group w-full overflow-visible shadow-2xl z-10`}>
         <div className={`absolute inset-0 ${theme.isDark ? 'bg-white/5' : 'bg-black/5'} rounded-[2rem] group-hover:opacity-80 transition-opacity`} />
        <div className={`absolute top-6 left-8 text-sm uppercase tracking-widest font-bold opacity-40 ${theme.bodyColor}`}>Data Analysis</div>
        <div className="mt-6">
          <ChartEditor slideId={slide.id} data={slide.chartData || []} gradientClass={theme.color} />
        </div>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 z-10">
        {slide.content.map((item, i) => (
          <li key={i} className={`flex items-start gap-4 text-lg ${theme.bodyColor} ${theme.isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/5'} p-5 rounded-2xl border hover:border-accent transition-all shadow-lg group`}>
            <Check className={`w-6 h-6 mt-0.5 text-white flex-shrink-0 bg-gradient-to-r ${theme.color} rounded-full p-1.5 shadow-xl group-hover:scale-110 transition-transform`} />
            <EditableText
              as="span"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className="w-full flex-1 font-medium"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
