import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor } from './BackgroundDecor';
import { SlideKickerHeader, SlideCalloutFooter } from './SlideChrome';
import { themes } from './SlideTheme';
import * as LucideIcons from 'lucide-react';
import { Search } from 'lucide-react';
import { StockMediaSearch } from '../StockMediaSearch';
import { useState } from 'react';
import {
  getFontPairConfig,
  getCardVariantClasses,
  getDensityClasses,
  parseCardKpiAndHeading,
} from '@/lib/slideFormatUtils';

interface SlideProps {
  slide: Slide;
}

export function BulletSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    updateSlideIcon,
    removeSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const [showIconSearch, setShowIconSearch] = useState(false);
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
  const density = getDensityClasses(slide.density);
  const cardSurface = getCardVariantClasses(slide.cardVariant, theme.cardClass, theme.isDark);

  const BulletIcon = slide.icon ? (LucideIcons as any)[slide.icon] : null;

  const isSplitRight = slide.layout === 'split-right';
  const isSplitLeft = slide.layout === 'split-left';
  const isSplit = isSplitRight || isSplitLeft;
  const isBentoOrKpi =
    slide.layout === 'bento-grid' ||
    slide.layout === 'kpi-cards' ||
    slide.layout === 'three-column';

  const gridColsClass =
    slide.layout === 'three-column' || (slide.layout === 'kpi-cards' && slide.content.length === 3)
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2';

  const saveCardBody = (index: number, newBody: string, parsed: ReturnType<typeof parseCardKpiAndHeading>) => {
    const trimmed = newBody.trim();
    if (parsed.metric && !trimmed.includes(parsed.metric)) {
      const reconstructed = parsed.heading
        ? `${parsed.metric} · ${parsed.heading} — ${trimmed}`
        : `${parsed.metric} — ${trimmed}`;
      updateSlideContentItem(slide.id, index, reconstructed);
    } else {
      updateSlideContentItem(slide.id, index, trimmed);
    }
  };

  const renderMainBody = () => (
    <div className="flex-1 min-w-0 flex flex-col justify-between z-10 overflow-y-auto scrollbar-none">
      <div className="shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · EXECUTIVE THESIS & KEY DRIVERS`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss }}
          className={`${density.titleSize} font-black mb-4 tracking-tight leading-[1.12] relative z-10 ${theme.titleColor}`}
        />
      </div>

      {isBentoOrKpi && !isSplit ? (
        <div className={`grid ${gridColsClass} gap-3.5 flex-grow items-stretch z-10 my-auto`}>
          {slide.content.map((item, i) => {
            if (isImageBlock(item)) {
              return (
                <div key={i} className="min-w-0">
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
              );
            }

            const rawText = typeof item === 'string' ? item : '';
            const parsed = parseCardKpiAndHeading(rawText);
            const cleanBody = parsed.body || rawText;

            return (
              <div
                key={i}
                className={`${cardSurface} p-4 rounded-2xl flex flex-col justify-between transition-all duration-300 relative overflow-hidden group`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      onClick={() => setShowIconSearch(true)}
                      className={`w-7 h-7 rounded-xl bg-gradient-to-br ${theme.accentGradient} shadow-sm flex-shrink-0 flex items-center justify-center cursor-pointer text-white font-mono text-[11px] font-black`}
                    >
                      {BulletIcon ? (
                        <BulletIcon className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <span>0{i + 1}</span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-mono uppercase tracking-wider font-bold break-words ${theme.mutedColor}`}
                    >
                      {parsed.heading || `DRIVER 0${i + 1}`}
                    </span>
                  </div>
                  {parsed.metric && (
                    <span
                      data-kpi-metric="true"
                      style={{ fontFamily: fontConfig.headingFontCss, color: theme.accent }}
                      className="text-xl md:text-2xl font-black tracking-tight shrink-0"
                    >
                      {parsed.metric}
                    </span>
                  )}
                </div>

                <EditableText
                  as="p"
                  initialValue={cleanBody}
                  onSave={(val) => saveCardBody(i, val, parsed)}
                  style={{ fontFamily: fontConfig.bodyFontCss }}
                  className={`text-base md:text-lg ${theme.bodyColor} w-full leading-snug font-medium`}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <ul
          className={`${
            slide.content.length > 3 ? 'space-y-2.5' : 'space-y-3'
          } flex-grow flex flex-col justify-center max-w-5xl z-10 my-auto`}
        >
          {slide.content.map((item, i) => {
            if (isImageBlock(item)) {
              return (
                <li key={i} className="list-none max-w-xl">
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

            const rawText = typeof item === 'string' ? item : '';
            const parsed = parseCardKpiAndHeading(rawText);
            const cleanBody = parsed.body || rawText;

            return (
              <li
                key={i}
                className={`flex items-start gap-3.5 group ${cardSurface} p-3.5 rounded-2xl transition-all duration-300 hover:translate-x-1 relative`}
              >
                <div
                  onClick={() => setShowIconSearch(true)}
                  className={`mt-0.5 w-7 h-7 rounded-xl bg-gradient-to-br ${theme.accentGradient} shadow-md group-hover:scale-105 transition-all duration-300 flex-shrink-0 flex items-center justify-center cursor-pointer relative overflow-hidden group/icon text-white font-mono text-xs font-bold`}
                >
                  {BulletIcon ? (
                    <BulletIcon className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <span>0{i + 1}</span>
                  )}
                  <div
                    data-export-ignore="true"
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover/icon:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <Search className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  {(parsed.metric || parsed.heading) && (
                    <div className="flex items-center gap-2 mb-0.5">
                      {parsed.metric && (
                        <span
                          style={{ fontFamily: fontConfig.headingFontCss }}
                          className={`text-xs font-black px-2 py-0.5 rounded-md bg-gradient-to-r ${theme.accentGradient} text-white`}
                        >
                          {parsed.metric}
                        </span>
                      )}
                      {parsed.heading && (
                        <span
                          className={`text-[11px] font-mono uppercase tracking-wider font-bold ${theme.mutedColor}`}
                        >
                          {parsed.heading}
                        </span>
                      )}
                    </div>
                  )}
                  <EditableText
                    as="p"
                    initialValue={cleanBody}
                    onSave={(val) => saveCardBody(i, val, parsed)}
                    style={{ fontFamily: fontConfig.bodyFontCss }}
                    className={`text-base md:text-lg ${theme.bodyColor} w-full leading-snug font-medium`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <SlideCalloutFooter slide={slide} theme={theme} />
    </div>
  );

  const renderVisualPanel = () => (
    <div className="w-[44%] shrink-0 relative overflow-hidden z-20 flex items-stretch">
      <div
        className={`w-full h-full relative overflow-hidden rounded-3xl border shadow-2xl ${
          theme.isDark ? 'border-white/15 bg-slate-950/60' : 'border-slate-300/90 bg-white/85'
        }`}
      >
        <EditableImage
          slideId={slide.id}
          imagePrompt={slide.imagePrompt || slide.title}
          image={slide.image}
          icon={slide.icon}
          className="w-full h-full"
        />
      </div>
    </div>
  );

  return (
    <div
      className={`p-8 h-full flex ${
        isSplit ? 'flex-row gap-6 items-stretch' : 'flex-col'
      } relative overflow-hidden`}
      style={{ fontFamily: fontConfig.bodyFontCss }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      {isSplitLeft && renderVisualPanel()}
      {renderMainBody()}
      {isSplitRight && renderVisualPanel()}

      {showIconSearch && (
        <StockMediaSearch
          onSelect={(url) => updateSlideIcon(slide.id, url)}
          onClose={() => setShowIconSearch(false)}
        />
      )}
    </div>
  );
}
