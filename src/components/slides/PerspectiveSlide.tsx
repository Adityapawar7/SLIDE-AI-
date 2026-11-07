import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { BackgroundDecor, CardCornerPetal, SparkleDashAccent } from './BackgroundDecor';
import { SlideKickerHeader } from './SlideChrome';
import { getSlideTheme } from './SlideTheme';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';

interface SlideProps {
  slide: Slide;
}

export function PerspectiveSlide({ slide }: SlideProps) {
  const {
    selectedTemplate,
    updateSlideTitle,
    updateSlideContentItem,
    updateSlideImageBlockCaption,
  } = useSlideStore();
  const theme = getSlideTheme(selectedTemplate);
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-8 h-full flex flex-col relative overflow-hidden bg-[#FAF6EF]" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-20 flex flex-col items-center text-center mb-3 shrink-0">
        <SlideKickerHeader
          slide={slide}
          theme={theme}
          defaultKicker={`0${slide.id} · SPATIAL PERSPECTIVE PILLARS`}
          centered
        />
        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{ fontWeight: 800 }}
          className="text-3xl md:text-5xl font-extrabold tracking-tight text-center text-[#1C1917] py-1 break-words"
        />
        <SparkleDashAccent primaryColor="#FA541C" amberColor="#FFA940" className="mt-1" />
      </div>

      <div
        className="flex-1 min-h-0 flex items-center justify-center relative z-10 overflow-y-auto scrollbar-none"
        style={{ perspective: '1200px' }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch justify-center w-full max-w-6xl px-2 py-2">
          {slide.content.map((item, i) => {
            const total = Math.min(slide.content.length, 4);
            const mid = (total - 1) / 2;
            const offset = (i % 4) - mid;
            const rotation = offset * 5;
            const translateZ = -Math.abs(offset) * 16;
            const isImg = isImageBlock(item);

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24, rotateY: rotation }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotateY: rotation,
                  z: translateZ,
                }}
                transition={{
                  delay: i * 0.08,
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`relative min-w-0 bg-[#FFFFFF] border border-[#F0E6D8] hover:border-[#FA541C]/50 transition-colors duration-150 rounded-2xl p-5 shadow-sm flex flex-col gap-3.5 cursor-pointer group overflow-hidden ${
                  slide.content.length === 3 && i === 0 ? 'lg:col-start-1' : ''
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                <CardCornerPetal index={i} className="absolute top-0 right-0 w-20 h-20" />
                <div className="flex items-center justify-between gap-2 shrink-0 relative z-10">
                  <span className="px-3 py-1 rounded-full bg-[#FFF0E6] border border-[#FFA940]/45 text-[#FA541C] text-xs font-mono font-extrabold tabular-nums shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-[#78716C]">
                    Pillar 0{i + 1}
                  </span>
                </div>

                {isImg ? (
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#FFF9F2] border border-[#F0E6D8] z-10 shrink-0">
                    <img
                      src={item.url}
                      alt={item.caption || 'Visual'}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = generateProceduralSlideImage(
                          item.prompt || item.caption || slide.title || '3D Perspective Card',
                          selectedTemplate,
                          '3D Isometric Render'
                        );
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="min-w-0 flex-1 relative z-10">
                  <EditableText
                    as="p"
                    initialValue={
                      isImg
                        ? item.caption || item.prompt || 'Visual element'
                        : typeof item === 'string'
                        ? item
                        : ''
                    }
                    onSave={(val) => {
                      if (isImg) {
                        updateSlideImageBlockCaption(slide.id, i, val);
                      } else {
                        updateSlideContentItem(slide.id, i, val);
                      }
                    }}
                    className="text-base font-semibold leading-relaxed w-full break-words text-[#1C1917]"
                  />
                </div>

                <div className="h-1.5 w-10 bg-[#FA541C] rounded-full opacity-80 mt-auto relative z-10 shrink-0" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
