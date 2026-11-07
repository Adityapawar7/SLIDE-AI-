import { useState, useEffect } from 'react';
import { Upload, Search, Sparkles, Wand2, Loader2, X, Maximize2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { StockMediaSearch } from './StockMediaSearch';
import { GenerateImageModal } from './GenerateImageModal';
import { generateAIImage } from '@/api/generate';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';
import { buildDynamicSlideSvgMarkup } from '@/lib/exportPptx';
import { themes } from './slides/SlideTheme';
import { toast } from 'sonner';

interface EditableImageProps {
  slideId: number;
  imagePrompt?: string;
  image?: string;
  icon?: string;
  className?: string;
}

const INLINE_STYLES = [
  '3D Isometric Render',
  'Editorial Photography',
  'System Architecture Diagram',
  'Abstract Glass Art',
] as const;

export function EditableImage({
  slideId,
  imagePrompt,
  image,
  icon,
  className = '',
}: EditableImageProps) {
  const {
    slides,
    topic,
    selectedTemplate,
    updateSlideImage,
    updateSlideIcon,
    updateSlideImagePrompt,
    updateSlideFormatting,
    savePresentation,
  } = useSlideStore();

  const theme = themes[selectedTemplate] || themes.aesthetics;
  const slideIndex = Math.max(
    0,
    slides.findIndex((s) => s.id === slideId)
  );
  const targetSlide = slides[slideIndex] || slides.find((s) => s.id === slideId);

  const defaultPrompt =
    imagePrompt ||
    targetSlide?.imagePrompt ||
    `${targetSlide?.title || topic || 'System Architecture & Visual Flow'} — ${
      typeof targetSlide?.content?.[0] === 'string'
        ? targetSlide.content[0]
        : '16:9 presentation visual'
    }`;

  const [showInlineStudio, setShowInlineStudio] = useState(false);
  const [inlinePrompt, setInlinePrompt] = useState(defaultPrompt);
  const [inlineStyle, setInlineStyle] = useState<string>(
    targetSlide?.visualStyle || 'System Architecture Diagram'
  );
  const [isGeneratingInline, setIsGeneratingInline] = useState(false);
  const [customGeneratedUrl, setCustomGeneratedUrl] = useState<string | null>(null);

  const [showStockSearch, setShowStockSearch] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);

  useEffect(() => {
    setInlinePrompt(defaultPrompt);
  }, [defaultPrompt, slideId]);

  // Reset local override if slide changes
  useEffect(() => {
    setCustomGeneratedUrl(null);
    if (targetSlide?.visualStyle) {
      setInlineStyle(targetSlide.visualStyle);
    }
  }, [slideId, targetSlide?.visualStyle]);

  const hasCustomImage =
    Boolean(customGeneratedUrl) ||
    Boolean(targetSlide?.isCustomImage && image) ||
    Boolean(
      image &&
        (image.startsWith('data:image/jpeg') ||
          image.startsWith('data:image/jpg') ||
          image.startsWith('data:image/webp') ||
          image.startsWith('http://') ||
          image.startsWith('https://'))
    );

  const resolvedImageSrc =
    customGeneratedUrl ||
    (hasCustomImage && image
      ? image
      : generateProceduralSlideImage(
          inlinePrompt || defaultPrompt,
          selectedTemplate,
          inlineStyle
        ));

  const dynamicSvgMarkup = !hasCustomImage
    ? buildDynamicSlideSvgMarkup(
        {
          ...(targetSlide || { id: slideId, title: topic, content: [] }),
          imagePrompt: inlinePrompt || defaultPrompt,
          visualStyle: inlineStyle,
        },
        selectedTemplate,
        slideIndex
      )
    : '';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCustomGeneratedUrl(reader.result);
          updateSlideImage(slideId, reader.result);
          savePresentation();
          toast.success('Uploaded custom slide image');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInlineGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalPrompt = inlinePrompt.trim() || defaultPrompt;
    setIsGeneratingInline(true);

    try {
      const result = await generateAIImage({
        prompt: finalPrompt,
        style: inlineStyle,
        aspectRatio: '16:9',
        theme: selectedTemplate,
      });

      const finalUrl =
        result?.url || generateProceduralSlideImage(finalPrompt, selectedTemplate, inlineStyle);

      setCustomGeneratedUrl(finalUrl);
      updateSlideImagePrompt(slideId, finalPrompt);
      updateSlideFormatting(slideId, { visualStyle: inlineStyle });
      updateSlideImage(slideId, finalUrl);
      savePresentation();
      setShowInlineStudio(false);
      toast.success(`Generated "${inlineStyle}" slide visual`);
    } catch {
      const fallbackUrl = generateProceduralSlideImage(finalPrompt, selectedTemplate, inlineStyle);
      setCustomGeneratedUrl(fallbackUrl);
      updateSlideImagePrompt(slideId, finalPrompt);
      updateSlideFormatting(slideId, { visualStyle: inlineStyle });
      updateSlideImage(slideId, fallbackUrl);
      savePresentation();
      setShowInlineStudio(false);
      toast.success('Generated slide visual');
    } finally {
      setIsGeneratingInline(false);
    }
  };

  const handleStockSelect = (url: string, type: 'image' | 'icon') => {
    if (type === 'image') {
      setCustomGeneratedUrl(url);
      updateSlideImage(slideId, url);
      savePresentation();
    } else {
      updateSlideIcon(slideId, url);
      savePresentation();
    }
  };

  const IconComponent = icon ? (LucideIcons as any)[icon] : null;
  const cleanCaption = (inlinePrompt || defaultPrompt).replace(
    /^(Cinematic|Hyper-realistic|Photorealistic|Wide-angle|3D render of)\s+/i,
    ''
  );

  return (
    <div
      className={`relative group/image w-full h-full overflow-hidden rounded-none transition-all duration-300 ${className}`}
    >
      {icon && IconComponent ? (
        <div
          className={`w-full h-full flex items-center justify-center ${
            theme.isDark ? 'bg-slate-900/60' : 'bg-slate-100/80'
          }`}
        >
          <IconComponent className="w-1/3 h-1/3 text-[#2563EB] opacity-85" />
        </div>
      ) : hasCustomImage ? (
        <img
          src={resolvedImageSrc}
          alt={cleanCaption}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const fallback = generateProceduralSlideImage(
              inlinePrompt || defaultPrompt,
              selectedTemplate,
              inlineStyle
            );
            if (e.currentTarget.src !== fallback) {
              e.currentTarget.src = fallback;
            }
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover/image:scale-[1.02]"
        />
      ) : (
        <div
          className="w-full h-full [&>svg]:w-full [&>svg]:h-full [&>svg]:object-cover transition-transform duration-500 group-hover/image:scale-[1.02]"
          dangerouslySetInnerHTML={{ __html: dynamicSvgMarkup }}
        />
      )}

      {/* Top-Right Studio Controls + Bottom-Left Unclipped Caption Pill */}
      {!showInlineStudio && (
        <>
          {/* Top-right action bar: AI Prompt & AI Image Studio */}
          <div
            data-export-ignore="true"
            className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2 max-w-[90%]"
          >
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setShowInlineStudio(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-[#2563EB] text-[#152036] hover:text-white border border-slate-200/90 shadow-lg text-[11px] font-semibold transition-all cursor-pointer backdrop-blur-md whitespace-nowrap shrink-0"
              title="Edit AI Image Prompt & Style"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#2563EB] group-hover/image:text-current shrink-0" />
              <span>AI Prompt</span>
            </button>

            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setShowAIModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#152036]/90 hover:bg-[#2563EB] text-white border border-white/20 shadow-lg text-[11px] font-semibold transition-all cursor-pointer backdrop-blur-md whitespace-nowrap shrink-0"
              title="Open Full AI Image Studio"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00A3FF] shrink-0" />
              <span>AI Image Studio</span>
            </button>
          </div>

          {/* Bottom-Left Image Caption Pill — Editor-only interactive Click to Edit badge */}
          <div
            data-export-ignore="true"
            onClick={() => setShowInlineStudio(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setShowInlineStudio(true);
            }}
            className={`absolute bottom-4 left-4 z-20 max-w-[85%] overflow-hidden rounded-2xl border px-4 py-2.5 backdrop-blur-md shadow-xl transition-all cursor-pointer ${
              theme.isDark
                ? 'bg-[#0F172A]/88 border-white/20 text-white hover:border-[#00A3FF]/60'
                : 'bg-white/92 border-slate-300/90 text-[#0F172A] hover:border-[#2563EB]/60'
            }`}
            title="Click to customize visual prompt or style"
          >
            <div data-export-ignore="true" className="flex items-center gap-2 mb-0.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
              <span
                data-export-ignore="true"
                className={`text-[10px] font-mono font-bold uppercase tracking-wider truncate ${
                  theme.isDark ? 'text-[#38BDF8]' : 'text-[#2563EB]'
                }`}
              >
                {inlineStyle} · Click to Edit
              </span>
            </div>
            <p
              className={`text-xs font-semibold truncate leading-snug ${
                theme.isDark ? 'text-slate-100' : 'text-[#1E293B]'
              }`}
            >
              {cleanCaption}
            </p>
          </div>

          {/* Hover Quick Action Bar at Top-Left */}
          <div
            data-export-ignore="true"
            className="absolute top-3.5 left-3.5 z-20 opacity-0 group-hover/image:opacity-100 transition-opacity duration-200 flex items-center gap-1.5"
          >
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setShowStockSearch(true)}
              className="flex items-center gap-1.5 bg-white/95 hover:bg-white px-2.5 py-1.5 rounded-xl text-[#152036] border border-slate-200 shadow-md transition-all text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3 h-3 text-[#2563EB]" />
              <span>Library</span>
            </button>

            <label
              data-export-ignore="true"
              className="flex items-center gap-1.5 bg-white/95 hover:bg-white px-2.5 py-1.5 rounded-xl text-[#152036] border border-slate-200 shadow-md transition-all cursor-pointer text-[11px] font-semibold whitespace-nowrap"
            >
              <Upload className="w-3 h-3 text-[#10B981]" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </>
      )}

      {/* INLINE AI IMAGE PROMPT STUDIO OVERLAY */}
      {showInlineStudio && (
        <div
          data-export-ignore="true"
          className="absolute inset-0 z-30 bg-white/98 backdrop-blur-xl p-5 flex flex-col justify-between text-[#152036] animate-fade-in overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#152036] truncate">
                    Inline AI Visual Studio
                  </h4>
                  <p className="text-[10px] text-slate-500 truncate">
                    Customize prompt &amp; visual style for this slide
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInlineStudio(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Visual Prompt
              </label>
              <textarea
                rows={3}
                value={inlinePrompt}
                onChange={(e) => setInlinePrompt(e.target.value)}
                placeholder="Describe the visual architecture, diagram, or illustration for this slide..."
                className="w-full rounded-xl bg-[#F8FAFC] border border-slate-300 focus:border-[#2563EB] p-2.5 text-xs text-[#152036] placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Visual Style Preset
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {INLINE_STYLES.map((styleName) => {
                  const active = inlineStyle === styleName;
                  return (
                    <button
                      key={styleName}
                      type="button"
                      onClick={() => setInlineStyle(styleName)}
                      className={`px-2.5 py-2 rounded-xl border text-left text-[11px] font-semibold transition-all cursor-pointer truncate ${
                        active
                          ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                          : 'bg-[#F2F6F5] text-[#152036] border-slate-200/90 hover:border-[#2563EB]/40'
                      }`}
                    >
                      {styleName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setShowInlineStudio(false);
                setShowAIModal(true);
              }}
              className="px-3 py-2 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/80 text-[11px] font-semibold text-slate-700 hover:text-[#152036] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3 text-[#2563EB]" />
              <span>Full Studio</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingInline}
              onClick={() => handleInlineGenerate()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              {isGeneratingInline ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating Visual...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Image</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {showStockSearch && (
        <StockMediaSearch
          initialQuery={targetSlide?.stockKeywords || targetSlide?.title}
          onSelect={handleStockSelect}
          onClose={() => setShowStockSearch(false)}
        />
      )}

      {showAIModal && (
        <GenerateImageModal
          isOpen={showAIModal}
          onClose={() => setShowAIModal(false)}
          activeSlide={targetSlide}
          initialPrompt={inlinePrompt || defaultPrompt}
          initialImageToEdit={resolvedImageSrc}
          defaultDestination="main"
        />
      )}
    </div>
  );
}
