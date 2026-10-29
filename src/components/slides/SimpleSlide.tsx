import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock, getContentText } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function SimpleSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const imageBlocks = slide.content.filter(isImageBlock);
  const textItems = slide.content.filter((item) => typeof item === 'string');

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />

      <div className="flex-grow z-10 flex flex-col gap-6 justify-center">
        {textItems.length > 0 && (
          <EditableText
            as="p"
            initialValue={textItems.map(getContentText).join(' ')}
            onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
            className={`text-2xl ${theme.bodyColor} leading-relaxed font-light`}
          />
        )}

        {imageBlocks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
            {slide.content.map((item, i) => {
              if (!isImageBlock(item)) return null;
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
            })}
          </div>
        )}
      </div>
    </div>
  );
}
