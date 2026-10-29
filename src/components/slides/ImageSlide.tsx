import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ImageSlide({ slide }: SlideProps) {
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
    <div className="p-0 h-full flex relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      {/* Left Content Column */}
      <div className="flex-1 min-w-0 p-10 flex flex-col justify-center z-20 overflow-y-auto scrollbar-none">
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-3xl md:text-4xl font-black mb-6 tracking-tight leading-tight break-words ${theme.titleColor}`}
        />
        <ul className="space-y-3.5 flex flex-col justify-center min-w-0">
          {slide.content.map((item, i) => {
            if (isImageBlock(item)) {
              return (
                <li key={i} className="list-none min-w-0">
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
                </li>
              );
            }

            return (
              <li
                key={i}
                className={`flex items-start gap-3.5 group ${theme.cardClass} p-4 rounded-2xl transition-all duration-300 shadow-lg min-w-0`}
              >
                <div
                  className={`w-3 h-3 mt-2 rounded-full bg-gradient-to-r ${theme.accentGradient} shrink-0`}
                />
                <div className="min-w-0 flex-1">
                  <EditableText
                    as="p"
                    initialValue={typeof item === 'string' ? item : ''}
                    onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                    className={`text-lg md:text-xl ${theme.bodyColor} w-full leading-relaxed font-medium break-words`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right Visual Column — Strictly Contained with Unclipped Caption Pill */}
      <div className="flex-1 min-w-0 relative overflow-hidden p-5 pl-0 z-20 flex items-stretch">
        <div
          className={`w-full h-full relative overflow-hidden rounded-3xl border shadow-2xl ${
            theme.isDark ? 'border-white/15 bg-slate-950/60' : 'border-slate-300/90 bg-white/80'
          }`}
        >
          <EditableImage
            slideId={slide.id}
            imagePrompt={slide.imagePrompt}
            image={slide.image}
            icon={slide.icon}
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}
