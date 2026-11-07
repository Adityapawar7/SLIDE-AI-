import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { EditableImage } from '../EditableImage';
import { InlineImageBlock } from '../InlineImageBlock';
import { BackgroundDecor, CardCornerPetal } from './BackgroundDecor';
import { SlideKickerHeader, SlideCalloutFooter } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';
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
  const theme = getSlideTheme(selectedTemplate);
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

  const saveCardBody = (
    index: number,
    newBody: string,
    parsed: ReturnType<typeof parseCardKpiAndHeading>
  ) => {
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
          defaultKicker={`0${slide.id} · KEY DRIVERS & METRICS`}
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
          className={`${density.titleSize} font-extrabold mb-4 tracking-tight leading-[1.1] relative z-10 text-[#1C1917]`}
        />
      </div>

      {isBentoOrKpi && !isSplit ? (
        <div className={`grid ${gridColsClass} gap-4 flex-grow items-stretch z-10 my-auto`}>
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
            const hasMetric = Boolean(parsed.metric) || slide.layout === 'kpi-cards';
            const displayMetric = parsed.metric || `0${i + 1}`;

            return (
              <div
                key={i}
                className={`${cardSurface} p-5 rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] flex flex-col justify-between transition-all duration-300 relative overflow-hidden group`}
              >
                <CardCornerPetal index={i} className="absolute top-0 right-0 w-20 h-20" />

                <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
                  <span
                    onClick={() => setShowIconSearch(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E6] border border-[#FFA940]/45 text-[#FA541C] font-mono text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    {BulletIcon ? (
                      <BulletIcon className="w-3.5 h-3.5 text-[#FA541C]" />
                    ) : (
                      <span>{String(i + 1).padStart(2, '0')}</span>
                    )}
                  </span>

                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#78716C] truncate">
                    {parsed.heading || `BENCHMARK 0${i + 1}`}
                  </span>
                </div>

                {hasMetric && (
                  <div className="my-1 relative z-10">
                    <span
                      data-kpi-metric="true"
                      style={{
                        fontFamily: fontConfig.headingFontCss,
                        fontWeight: 800,
                        color: i % 2 === 0 ? '#FA541C' : '#1C1917',
                      }}
                      className="text-4xl md:text-5xl font-extrabold tracking-tight leading-none block"
                    >
                      {displayMetric}
                    </span>
                  </div>
                )}

                <EditableText
                  as="p"
                  initialValue={cleanBody}
                  onSave={(val) => saveCardBody(i, val, parsed)}
                  style={{ fontFamily: fontConfig.bodyFontCss }}
                  className="text-sm md:text-base text-[#78716C] w-full leading-snug font-medium relative z-10 mt-1"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <ul
          className={`${
            slide.content.length > 3 ? 'space-y-2.5' : 'space-y-3.5'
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
                className={`flex items-start gap-4 group ${cardSurface} p-4 rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] transition-all duration-300 hover:translate-x-1 relative overflow-hidden`}
              >
                <CardCornerPetal index={i} className="absolute top-0 right-0 w-16 h-16" />

                <div
                  onClick={() => setShowIconSearch(true)}
                  className="mt-0.5 px-3 py-1 rounded-full bg-[#FFF0E6] border border-[#FFA940]/45 text-[#FA541C] font-mono text-xs font-extrabold flex-shrink-0 flex items-center justify-center cursor-pointer relative overflow-hidden group/icon"
                >
                  {BulletIcon ? (
                    <BulletIcon className="w-3.5 h-3.5 text-[#FA541C]" />
                  ) : (
                    <span>{String(i + 1).padStart(2, '0')}</span>
                  )}
                  <div
                    data-export-ignore="true"
                    className="absolute inset-0 bg-[#FA541C]/90 opacity-0 group-hover/icon:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <Search className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="min-w-0 flex-1 relative z-10">
                  {(parsed.metric || parsed.heading) && (
                    <div className="flex items-center gap-2 mb-1">
                      {parsed.metric && (
                        <span
                          style={{ fontFamily: fontConfig.headingFontCss, fontWeight: 800 }}
                          className="text-sm font-extrabold px-2.5 py-0.5 rounded-full bg-[#FA541C] text-white"
                        >
                          {parsed.metric}
                        </span>
                      )}
                      {parsed.heading && (
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#1C1917]">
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
                    className="text-base md:text-lg text-[#78716C] w-full leading-snug font-medium"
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
      <div className="w-full h-full relative overflow-hidden rounded-2xl border border-[#F0E6D8] bg-[#FFFFFF] shadow-sm">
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
      } relative overflow-hidden bg-[#FAF6EF]`}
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
