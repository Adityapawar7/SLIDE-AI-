import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function ContentSlide({ slide }: SlideProps) {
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
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow items-stretch z-10 overflow-y-auto scrollbar-none">
        {slide.content.map((item, i) => {
          if (isImageBlock(item)) {
            return (
              <InlineImageBlock
                key={i}
                block={item}
                slideId={slide.id}
                index={i}
                theme={theme}
                onDelete={() => removeSlideContentItem(slide.id, i)}
                onCaptionChange={(caption) => updateSlideImageBlockCaption(slide.id, i, caption)}
              />
            );
          }

          return (
            <div
              key={i}
              className={`${theme.cardClass} rounded-3xl p-6 flex flex-col justify-center transition-all duration-300 relative overflow-hidden group shadow-lg`}
            >
              <div
                className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${theme.accentGradient} opacity-75 group-hover:opacity-100 transition-opacity`}
              />
              <EditableText
                as="p"
                initialValue={typeof item === 'string' ? item : ''}
                onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                className={`text-xl ${theme.bodyColor} w-full leading-relaxed pl-2 font-medium`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
