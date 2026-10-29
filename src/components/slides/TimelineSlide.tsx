import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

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
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-9 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 mb-5 shrink-0">
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-3xl md:text-5xl font-black tracking-tight break-words ${theme.titleColor}`}
        />
      </div>

      {/* Non-overlapping Flex Rail Timeline */}
      <div className="relative flex-1 min-h-0 overflow-y-auto scrollbar-none flex flex-col justify-center max-w-5xl w-full mx-auto z-10 py-1 px-2">
        <div className="flex flex-col">
          {slide.content.map((item, i) => {
            const isLast = i === slide.content.length - 1;

            return (
              <div key={i} className="flex items-stretch gap-5 min-w-0 group">
                {/* Left Timeline Node & Connector Rail (Never clips or overlaps card) */}
                <div className="w-11 shrink-0 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.accentGradient} text-white font-mono text-xs font-black tabular-nums flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 flex-1 my-1.5 bg-gradient-to-b ${theme.accentGradient} opacity-45 rounded-full min-h-[16px]`}
                    />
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
                    <div
                      className={`${theme.cardClass} p-5 rounded-2xl w-full transition-all duration-300 shadow-md min-w-0`}
                    >
                      <EditableText
                        as="p"
                        initialValue={typeof item === 'string' ? item : ''}
                        onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                        className={`text-lg md:text-xl leading-relaxed w-full font-semibold break-words ${theme.bodyColor}`}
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
