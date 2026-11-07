import { ArrowRight } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor, CardCornerPetal, SparkleDashAccent } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';
import { parseCardKpiAndHeading } from '@/lib/slideFormatUtils';

interface SlideProps {
  slide: Slide;
}

export function ProcessSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = getSlideTheme(selectedTemplate);
  const fontStyle = { fontFamily: theme.font };

  const count = slide.content.length;
  const gridColsClass =
    count === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : count <= 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="p-9 h-full flex flex-col relative overflow-hidden bg-[#FAF6EF]" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 mb-5 shrink-0 flex flex-col items-center text-center">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · STEP & PROCESS WORKFLOW`}
          centered
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontWeight: 800 }}
          className="text-3xl md:text-5xl font-extrabold tracking-tight text-center break-words text-[#1C1917]"
        />
        <SparkleDashAccent primaryColor="#FA541C" amberColor="#FFA940" className="mt-2" />
      </div>

      {/* Step & Process Cards: rounded-2xl, #F0E6D8 borders, numbered pill tags on amber-tinted background, bold mini-titles, and concise body copy */}
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none flex items-center justify-center relative z-10 px-1 py-1">
        <div className={`grid ${gridColsClass} gap-5 w-full max-w-6xl items-stretch`}>
          {slide.content.map((step, i) => {
            if (isImageBlock(step)) {
              return (
                <div key={i} className="min-w-0 flex flex-col">
                  <InlineImageBlock
                    block={step}
                    slideId={slide.id}
                    index={i}
                    theme={theme}
                    onDelete={() => removeSlideContentItem(slide.id, i)}
                    onCaptionChange={(caption) =>
                      updateSlideImageBlockCaption(slide.id, i, caption)
                    }
                  />
                </div>
              );
            }

            const rawStep = typeof step === 'string' ? step : '';
            const parsed = parseCardKpiAndHeading(rawStep);
            const miniTitle = parsed.heading || `Step ${String(i + 1).padStart(2, '0')}`;
            const bodyCopy = parsed.body || rawStep;

            return (
              <div
                key={i}
                className="bg-[#FFFFFF] border border-[#F0E6D8] p-5 rounded-2xl flex flex-col justify-between transition-colors duration-150 shadow-sm relative overflow-hidden min-w-0 group"
              >
                <CardCornerPetal index={i} className="absolute top-0 right-0 w-20 h-20" />

                {/* Numbered Pill Tag on Amber-Tinted Background */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F0E6D8] shrink-0 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF0E6] border border-[#FFA940]/50 text-[#FA541C] text-xs font-mono font-extrabold tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  {i < slide.content.length - 1 && (
                    <div className="w-7 h-7 rounded-full bg-[#FFF9F2] border border-[#F0E6D8] text-[#FA541C] flex items-center justify-center shrink-0">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                {/* Bold Mini-Title + Concise Body Copy */}
                <div className="min-w-0 flex-1 flex flex-col justify-start relative z-10">
                  <h4 className="text-base md:text-lg font-extrabold text-[#1C1917] mb-1.5 leading-snug">
                    {miniTitle}
                  </h4>
                  <EditableText
                    as="p"
                    initialValue={bodyCopy}
                    onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                    className="text-sm md:text-base font-normal text-[#78716C] w-full leading-relaxed break-words"
                  />
                </div>

                {/* Bottom Poppy Progress Pill */}
                <div className="mt-4 h-1.5 w-12 rounded-full bg-[#FA541C] shrink-0 relative z-10" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
