import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Slide as StoreSlide } from '../store/slideStore';

interface SortableThumbnailProps {
  slide: StoreSlide;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

export function SortableThumbnail({ slide, index, isActive, onClick }: SortableThumbnailProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`group relative w-full h-24 rounded-2xl border transition-all duration-500 cursor-pointer overflow-hidden ${isActive
        ? 'bg-primary/5 border-primary shadow-[0_20px_40px_rgba(0,0,0,0.05)] translate-x-1'
        : 'bg-surface border-on-surface/5 hover:border-primary/20 hover:translate-x-1'
        }`}
    >

      
      <div className="relative h-full p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${isActive ? 'text-primary' : 'text-on-surface/20'}`}>
            Node {index + 1}
          </span>
          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
        </div>
        
        <div className="space-y-1">
          <h4 className={`text-[11px] font-bold truncate tracking-tight ${isActive ? 'text-on-surface' : 'text-on-surface/40'}`}>
            {slide.title || 'Untitled Node'}
          </h4>
          <p className="text-[8px] font-black uppercase tracking-widest text-on-surface/20">
            {slide.type} Projection
          </p>
        </div>
      </div>

      {isActive && (
        <motion.div 
          layoutId="active-indicator"
          className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-primary rounded-r-full"
        />
      )}
    </div>
  );
}
