import { Check } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { ChartEditor } from '../ChartEditor';
import { BackgroundDecor } from './BackgroundDecor';
import { SlideKickerHeader, SlideCalloutFooter } from './SlideChrome';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ChartSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div
      className="p-9 h-full flex flex-col justify-between gap-4 relative overflow-hidden"
      style={fontStyle}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · QUANTITATIVE TELEMETRY & BENCHMARKS`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-3xl md:text-4xl font-black tracking-tight leading-tight break-words ${theme.titleColor}`}
        />
      </div>

      {/* Main Chart Card — flex: 1; min-height: 0; margin-bottom: 24px so x-axis labels never clip */}
      <div
        data-chart-container="true"
        style={{ flex: 1, minHeight: 0, marginBottom: '24px' }}
        className={`${theme.cardClass} rounded-3xl px-6 py-5 flex-1 min-h-0 mb-6 flex flex-col justify-between relative w-full overflow-visible shadow-xl z-10`}
      >
        <ChartEditor
          slideId={slide.id}
          data={slide.chartData || []}
          chartType={slide.chartType}
          gradientClass={theme.accentGradient}
        />
      </div>

      {/* Bottom Takeaway Cards */}
      {slide.content.length > 0 && (
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3.5 z-10 shrink-0">
          {slide.content.slice(0, 3).map((item, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 text-sm md:text-base ${theme.bodyColor} ${theme.cardClass} p-3.5 rounded-2xl transition-all shadow-md min-w-0`}
            >
              <Check
                className={`w-5 h-5 mt-0.5 text-white shrink-0 bg-gradient-to-r ${theme.accentGradient} rounded-full p-1 shadow-md`}
              />
              <div className="min-w-0 flex-1">
                <EditableText
                  as="span"
                  initialValue={typeof item === 'string' ? item : item.caption || item.prompt || ''}
                  onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                  className="w-full block font-semibold leading-snug whitespace-normal break-words"
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <SlideCalloutFooter slide={slide} theme={theme} />
    </div>
  );
}
