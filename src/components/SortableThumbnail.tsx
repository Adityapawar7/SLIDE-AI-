import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSlideStore, type Slide as StoreSlide } from '../store/slideStore';
import { getContentText } from '../types';
import { themes } from './slides/SlideTheme';

interface SortableThumbnailProps {
  slide: StoreSlide;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

export function SortableThumbnail({ slide, index, isActive, onClick }: SortableThumbnailProps) {
  const { selectedTemplate } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aurora;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.6 : 1,
  };

  const firstBullet = slide.content?.[0] ? getContentText(slide.content[0]) : '';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`group relative w-full rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden p-2.5 text-left shrink-0 ${
        isActive
          ? 'bg-blue-50/70 border-[#2563EB] shadow-[0_6px_20px_rgba(37,99,235,0.12)]'
          : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/80'
      }`}
    >
      {/* Active Left Rail Bar */}
      {isActive && (
        <motion.div
          layoutId="active-indicator"
          className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-[#2563EB] rounded-r-full"
        />
      )}

      {/* Top Row: Slide Number + Layout Tag + Active Dot */}
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <span
          className={`text-[10px] font-mono uppercase tracking-wider truncate ${
            isActive ? 'text-[#2563EB] font-semibold' : 'text-slate-500'
          }`}
        >
          {String(index + 1).padStart(2, '0')} · {slide.type}
        </span>
        {isActive && <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />}
      </div>

      {/* Miniature 16:9 Theme-Aware Slide Preview */}
      <div
        className={`w-full aspect-[16/9] rounded-lg p-2.5 flex flex-col justify-between border overflow-hidden relative bg-gradient-to-br ${
          theme.color
        } ${
          isActive
            ? 'border-[#2563EB]/40 shadow-xs'
            : theme.isDark
            ? 'border-white/10'
            : 'border-slate-200/90'
        }`}
      >
        <div className="space-y-1 relative z-10">
          <div
            className={`h-1 w-7 rounded-full bg-gradient-to-r ${theme.accentGradient}`}
          />
          <h4
            className={`text-[11px] font-semibold leading-snug line-clamp-1 ${theme.titleColor}`}
          >
            {slide.title || 'Untitled Slide'}
          </h4>
        </div>

        {firstBullet ? (
          <p className={`text-[9px] line-clamp-1 leading-tight opacity-75 relative z-10 ${theme.bodyColor}`}>
            {firstBullet}
          </p>
        ) : (
          <div className="space-y-1 relative z-10">
            <div
              className={`h-1 w-3/4 rounded-full ${
                theme.isDark ? 'bg-white/20' : 'bg-slate-400/30'
              }`}
            />
            <div
              className={`h-1 w-1/2 rounded-full ${
                theme.isDark ? 'bg-white/15' : 'bg-slate-400/25'
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
