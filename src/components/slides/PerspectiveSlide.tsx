import { motion } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { isImageBlock } from '@/types';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';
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
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  return (
    <div className="p-8 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-3xl md:text-5xl font-black mb-3 tracking-tight text-center relative z-20 ${theme.titleColor} py-1 break-words`}
      />

      <div className="flex justify-center mb-4 z-10 shrink-0">
        <div className={`h-1 w-24 bg-gradient-to-r ${theme.accentGradient} rounded-full`} />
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
                whileHover={{
                  y: -8,
                  rotateY: 0,
                  z: 20,
                  scale: 1.02,
                  transition: { duration: 0.2, ease: 'easeOut' },
                }}
                className={`relative min-w-0 ${theme.cardClass} rounded-3xl p-5 shadow-xl flex flex-col gap-3.5 cursor-pointer group overflow-hidden ${
                  slide.content.length === 3 && i === 0 ? 'lg:col-start-1' : ''
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div
                    className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-sm font-mono font-black text-white shadow-md tabular-nums shrink-0`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <span className={`text-[10px] font-mono uppercase tracking-wider font-bold ${theme.mutedColor}`}>
                    Pillar 0{i + 1}
                  </span>
                </div>

                {isImg ? (
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900/20 border border-white/15 z-10 shrink-0">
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

                <div className="min-w-0 flex-1">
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
                    className={`text-base font-semibold leading-relaxed w-full break-words relative z-10 ${theme.bodyColor}`}
                  />
                </div>

                <div
                  className={`h-1.5 w-10 bg-gradient-to-r ${theme.accentGradient} rounded-full opacity-50 group-hover:opacity-100 group-hover:w-full transition-all duration-500 mt-auto relative z-10 shrink-0`}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
