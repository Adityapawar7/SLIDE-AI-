import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor, CardCornerPetal } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ComparisonSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = getSlideTheme(selectedTemplate);
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden bg-[#FAF6EF]" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <div className="relative z-10 flex flex-col items-center text-center mb-5 shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · ARCHITECTURAL CONTRAST`}
          centered
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontWeight: 800 }}
          className="text-4xl md:text-5xl font-extrabold text-center tracking-tight text-[#1C1917]"
        />
      </div>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-6xl mx-auto w-full relative z-10 pb-2 overflow-y-auto scrollbar-none">
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#FA541C] items-center justify-center text-xs font-extrabold text-white z-20 border-2 border-[#FAF6EF] shadow-md">
          VS
        </div>
        {slide.content.map((col, i) => (
          <div
            key={i}
            className={`p-7 rounded-2xl h-full border relative overflow-hidden group transition-all duration-300 shadow-sm flex flex-col ${
              i === 0
                ? 'bg-[#FFFFFF] border-[#F0E6D8]'
                : 'bg-[#FFF0E6] border-[#FFA940]/60'
            }`}
          >
            <CardCornerPetal index={i} className="absolute top-0 right-0 w-24 h-24" />
            <div className="flex items-center mb-4 relative z-10 shrink-0">
              <h4
                className={`text-xs font-extrabold uppercase tracking-widest px-3.5 py-1 rounded-full border ${
                  i === 0
                    ? 'bg-[#FAF6EF] text-[#78716C] border-[#F0E6D8]'
                    : 'bg-[#FA541C] text-white border-[#FA541C]'
                }`}
              >
                {i === 0 ? '01 · Baseline Approach' : '02 · Aesthetics Target'}
              </h4>
            </div>
            <EditableText
              as="p"
              initialValue={typeof col === 'string' ? col : col.caption || col.prompt || ''}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className="text-lg md:text-xl text-[#1C1917] leading-relaxed relative z-10 border-none flex-grow font-medium overflow-y-auto scrollbar-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
