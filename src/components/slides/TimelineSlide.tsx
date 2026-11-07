import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor, CardCornerPetal } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function TimelineSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = getSlideTheme(selectedTemplate);
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-9 h-full flex flex-col relative overflow-hidden bg-[#FAF6EF]" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 mb-5 shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · EXECUTION ROADMAP & TIMELINE`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontWeight: 800 }}
          className="text-3xl md:text-5xl font-extrabold tracking-tight break-words text-[#1C1917]"
        />
      </div>

      {/* Non-overlapping Flex Rail Timeline */}
      <div className="relative flex-1 min-h-0 overflow-y-auto scrollbar-none flex flex-col justify-center max-w-5xl w-full mx-auto z-10 py-1 px-2">
        <div className="flex flex-col">
          {slide.content.map((item, i) => {
            const isLast = i === slide.content.length - 1;

            return (
              <div key={i} className="flex items-stretch gap-5 min-w-0 group">
                {/* Left Timeline Node & Connector Rail */}
                <div className="w-12 shrink-0 flex flex-col items-center">
                  <div className="px-3 py-1.5 rounded-full bg-[#FFF0E6] border border-[#FFA940]/50 text-[#FA541C] font-mono text-xs font-extrabold tabular-nums flex items-center justify-center shadow-2xs shrink-0 group-hover:bg-[#FA541C] group-hover:text-white transition-colors">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  {!isLast && (
                    <div className="w-0.5 flex-1 my-1.5 bg-[#FA541C]/40 rounded-full min-h-[16px]" />
                  )}
                </div>

                {/* Right Milestone Content Card */}
                <div className={`min-w-0 flex-1 ${isLast ? 'pb-1' : 'pb-4'}`}>
                  {isImageBlock(item) ? (
                    <div className="max-w-xl">
                      <InlineImageBlock
                        block={item}
                        slideId={slide.id}
                        index={i}
                        theme={theme}
                        onDelete={() => removeSlideContentItem(slide.id, i)}
                        onCaptionChange={(caption) =>
                          updateSlideImageBlockCaption(slide.id, i, caption)
                        }
                      />
                    </div>
                  ) : (
                    <div className="bg-[#FFFFFF] border border-[#F0E6D8] p-4 rounded-2xl w-full transition-colors duration-150 shadow-sm min-w-0 relative overflow-hidden">
                      <CardCornerPetal index={i} className="absolute top-0 right-0 w-16 h-16" />
                      <EditableText
                        as="p"
                        initialValue={typeof item === 'string' ? item : ''}
                        onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                        className="text-base md:text-lg leading-relaxed w-full font-semibold break-words text-[#1C1917] relative z-10"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
