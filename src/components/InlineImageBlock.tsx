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
  const isDark = theme?.isDark ?? false;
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
        className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-colors duration-150 shadow-[0_1px_2px_rgba(0,0,0,0.05)] ${
          isDark
            ? 'bg-slate-900 border-slate-700 hover:border-[#2563EB]'
            : 'bg-white border-[#F0E6D8] hover:border-[#FA541C]/50'
        } ${className}`}
      >
        {/* Image Container with Aspect Ratio & Overflow Containment */}
        <div className="relative aspect-video w-full overflow-hidden bg-[#FAF6EF]">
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
            className="w-full h-full object-cover"
          />

          {/* Bottom-Left Contained Caption Overlay */}
          <div
            className={`absolute bottom-2.5 left-2.5 z-10 max-w-[88%] rounded-xl border px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] ${
              isDark
                ? 'bg-[#0F172A] border-slate-700 text-slate-100'
                : 'bg-white border-[#F0E6D8] text-[#1C1917]'
            }`}
          >
            <EditableText
              as="p"
              initialValue={block.caption || block.prompt || 'Slide visual'}
              onSave={(val) => onCaptionChange?.(val)}
              className={`text-xs font-semibold leading-snug whitespace-normal break-words ${
                isDark ? 'text-slate-100' : 'text-[#1C1917]'
              }`}
            />
          </div>

          {/* Hover Action Overlay */}
          <div
            data-export-ignore="true"
            className="absolute inset-0 bg-[#152036]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center gap-2 z-20"
          >
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setIsZoomed(true)}
              className="p-2.5 rounded-xl bg-white text-[#152036] border border-slate-200 transition-colors duration-150 hover:bg-slate-100 cursor-pointer"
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
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-colors duration-150 cursor-pointer"
              title="Edit image prompt"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Edit image</span>
            </button>

            {onDelete && (
              <button
                type="button"
                data-export-ignore="true"
                onClick={onDelete}
                className="p-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors duration-150 cursor-pointer"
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
          className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-[#152036]/75 backdrop-blur-sm"
          onClick={() => setIsZoomed(false)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#152036] transition-colors duration-150 cursor-pointer"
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
              className="max-h-[75vh] w-auto object-contain rounded-xl"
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
