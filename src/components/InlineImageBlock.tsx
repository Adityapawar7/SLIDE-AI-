import { useState } from 'react';
import { Trash2, Wand2, X, ZoomIn } from 'lucide-react';
import type { SlideImageBlock } from '@/types';
import { EditableText } from './EditableText';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';
import { useSlideStore } from '@/store/slideStore';
import { GenerateImageModal } from './GenerateImageModal';

interface InlineImageBlockProps {
  block: SlideImageBlock;
  slideId?: number;
  index?: number;
  theme?: any;
  onDelete?: () => void;
  onCaptionChange?: (caption: string) => void;
  onEditImage?: (block: SlideImageBlock) => void;
  className?: string;
}

export function InlineImageBlock({
  block,
  slideId,
  theme,
  onDelete,
  onCaptionChange,
  onEditImage,
  className = '',
}: InlineImageBlockProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const { slides, selectedTemplate } = useSlideStore();
  const isDark = theme?.isDark ?? true;
  const targetSlide = slides.find((s) => s.id === slideId);

  const fallbackPrompt = block.prompt || block.caption || 'Slide Architectural Visual';
  const resolvedSrc =
    block.url && !block.url.startsWith('data:image/svg+xml')
      ? block.url
      : generateProceduralSlideImage(
          fallbackPrompt,
          selectedTemplate,
          block.style || '3D Isometric Render'
        );

  return (
    <>
      <div
        className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 shadow-xl ${
          isDark
            ? 'bg-slate-900/75 border-white/15 hover:border-[#00A3FF]/50'
            : 'bg-white/95 border-slate-300/90 hover:border-[#2563EB]/50'
        } ${className}`}
      >
        {/* Image Container with Aspect Ratio & Overflow Containment */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-900/20">
          <img
            src={resolvedSrc}
            alt={block.caption || block.prompt || 'Slide visual'}
            referrerPolicy="no-referrer"
            onError={(e) => {
              const fallback = generateProceduralSlideImage(
                fallbackPrompt,
                selectedTemplate,
                block.style || '3D Isometric Render'
              );
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />

          {/* Top-Left AI Badge */}
          <div
            data-export-ignore="true"
            className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#152036]/85 backdrop-blur-md border border-white/20 text-[9px] font-mono font-bold uppercase tracking-widest text-white"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
            <span className="truncate">AI Visual</span>
          </div>

          {/* Bottom-Left Contained Caption Pill Overlay */}
          <div
            className={`absolute bottom-2.5 left-2.5 z-10 max-w-[88%] overflow-hidden rounded-xl border px-3 py-1.5 backdrop-blur-md shadow-md ${
              isDark
                ? 'bg-[#0F172A]/88 border-white/20 text-slate-100'
                : 'bg-white/92 border-slate-300/90 text-[#0F172A]'
            }`}
          >
            <EditableText
              as="p"
              initialValue={block.caption || block.prompt || 'Slide visual'}
              onSave={(val) => onCaptionChange?.(val)}
              className={`text-xs font-semibold leading-snug whitespace-normal break-words ${
                isDark ? 'text-slate-100' : 'text-[#0F172A]'
              }`}
            />
          </div>

          {/* Hover Action Overlay */}
          <div
            data-export-ignore="true"
            className="absolute inset-0 bg-[#152036]/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 z-20"
          >
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setIsZoomed(true)}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all hover:scale-105 cursor-pointer shadow-lg"
              title="View full size"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-export-ignore="true"
              onClick={() => {
                if (onEditImage) {
                  onEditImage(block);
                } else {
                  setIsStudioOpen(true);
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg transition-all hover:scale-105 cursor-pointer"
              title="Refine or edit with AI prompt"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>AI Prompt</span>
            </button>

            {onDelete && (
              <button
                type="button"
                data-export-ignore="true"
                onClick={onDelete}
                className="p-2.5 rounded-xl bg-red-600/85 hover:bg-red-500 text-white transition-all hover:scale-105 cursor-pointer shadow-lg"
                title="Remove image block"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isZoomed && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-[#152036]/80 backdrop-blur-md animate-fade-in"
          onClick={() => setIsZoomed(false)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white border border-slate-200 rounded-3xl p-4 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#152036] transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={resolvedSrc}
              alt={block.caption || 'Zoomed view'}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const fallback = generateProceduralSlideImage(
                  fallbackPrompt,
                  selectedTemplate,
                  block.style || '3D Isometric Render'
                );
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="max-h-[75vh] w-auto object-contain rounded-2xl"
            />
            {block.caption && (
              <p className="mt-4 text-sm font-medium text-[#152036] text-center max-w-xl truncate">
                {block.caption}
              </p>
            )}
          </div>
        </div>
      )}

      {isStudioOpen && (
        <GenerateImageModal
          isOpen={isStudioOpen}
          onClose={() => setIsStudioOpen(false)}
          activeSlide={targetSlide}
          initialPrompt={fallbackPrompt}
          initialImageToEdit={resolvedSrc}
          defaultDestination="inline"
        />
      )}
    </>
  );
}
