import { ArrowRight } from 'lucide-react';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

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
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const count = slide.content.length;
  const gridColsClass =
    count === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : count <= 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="p-9 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 mb-6 shrink-0">
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-3xl md:text-5xl font-black tracking-tight text-center break-words ${theme.titleColor}`}
        />
      </div>

      {/* Responsive Equal-Column Grid Container — Zero Horizontal Clipping or Badge Collision */}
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

            return (
              <div
                key={i}
                className={`${theme.cardClass} p-5 rounded-3xl flex flex-col justify-between transition-all duration-300 shadow-lg relative overflow-hidden min-w-0 group`}
              >
                {/* Dedicated Step Header Row — Prevents step numbers/icons from colliding with titles */}
                <div
                  className={`flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b shrink-0 ${
                    theme.isDark ? 'border-white/15' : 'border-slate-300/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-sm font-mono font-black shrink-0 shadow-md text-white tabular-nums`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <span
                      className={`text-xs font-mono font-bold uppercase tracking-wider truncate ${theme.mutedColor}`}
                    >
                      Phase {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {i < slide.content.length - 1 && (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        theme.isDark ? 'bg-white/10 text-white/80' : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                {/* Step Content Body */}
                <div className="min-w-0 flex-1 flex flex-col justify-center">
                  <EditableText
                    as="p"
                    initialValue={typeof step === 'string' ? step : ''}
                    onSave={(val) => updateSlideContentItem(slide.id, i, val)}
                    className={`text-base md:text-lg font-semibold w-full leading-relaxed break-words ${theme.bodyColor}`}
                  />
                </div>

                {/* Bottom Accent Progress Bar */}
                <div
                  className={`mt-4 h-1 w-12 group-hover:w-full transition-all duration-300 rounded-full bg-gradient-to-r ${theme.accentGradient} opacity-75 shrink-0`}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
