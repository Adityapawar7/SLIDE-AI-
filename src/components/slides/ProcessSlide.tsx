import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ProcessSlide({ slide }: SlideProps) {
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
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight text-center relative z-10 ${theme.titleColor} ${selectedTemplate === 'royale' ? 'uppercase tracking-[6px]' : ''}`}
      />
      <div className="flex-grow overflow-y-auto scrollbar-none flex flex-col gap-8 max-w-4xl mx-auto w-full relative z-10 py-4 px-2">
        {slide.content.map((step, i) => (
          <div key={i} className="flex items-center gap-8 group relative">
            {i < slide.content.length - 1 && (
               <div className={`absolute left-8 top-16 w-1 h-[calc(100%+1rem)] bg-gradient-to-b ${theme.color} opacity-40 group-hover:opacity-100 transition-opacity duration-500 rounded-full`} />
            )}
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${theme.color} flex items-center justify-center text-2xl font-black shrink-0 shadow-xl group-hover:scale-110 transition-transform duration-300 z-10 text-white border-4 border-background ring-2 ring-transparent group-hover:ring-white/20 ${selectedTemplate === 'royale' ? 'font-dm-mono border-[#d4a843]' : ''}`}>
              {i + 1}
            </div>
            <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} flex-grow p-6 rounded-2xl flex items-center border border-white/5 group-hover:border-white/20 transition-all duration-300 shadow-lg relative overflow-hidden hover:bg-white/10`}>
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${theme.color} opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />
              <EditableText
                as="span"
                initialValue={step}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl font-bold w-full ml-3 leading-relaxed ${theme.bodyColor}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
