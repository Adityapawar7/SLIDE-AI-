import { useState, useEffect, useRef } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { generateAIImage } from '@/api/generate';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';
import { useSlideStore } from '@/store/slideStore';

interface AIImageProps {
  prompt: string;
  stockKeywords?: string;
  style?: string;
  onImageGenerated?: (base64: string) => void;
  className?: string;
}

export function AIImage({
  prompt,
  stockKeywords,
  style = 'System Architecture Diagram',
  onImageGenerated,
  className = '',
}: AIImageProps) {
  const { selectedTemplate } = useSlideStore();
  const effectivePrompt = prompt || stockKeywords || 'System Architecture & Visual Flow';

  // Synchronous instant procedural image so the slide is never empty
  const [imageUrl, setImageUrl] = useState<string>(() =>
    generateProceduralSlideImage(effectivePrompt, selectedTemplate, style)
  );
  const [loading, setLoading] = useState(false);
  const loadedPromptRef = useRef<string | null>(null);
  const savedRef = useRef(false);

  const loadImage = async (forceNew = false) => {
    if (!forceNew && loadedPromptRef.current === effectivePrompt && savedRef.current) return;

    setLoading(true);
    savedRef.current = false;

    try {
      const result = await generateAIImage({
        prompt: effectivePrompt,
        aspectRatio: '16:9',
        style,
        theme: selectedTemplate,
      });

      const finalUrl =
        result?.url || generateProceduralSlideImage(effectivePrompt, selectedTemplate, style);

      loadedPromptRef.current = effectivePrompt;
      setImageUrl(finalUrl);
      if (onImageGenerated && !savedRef.current) {
        savedRef.current = true;
        onImageGenerated(finalUrl);
      }
    } catch {
      const fallbackUrl = generateProceduralSlideImage(effectivePrompt, selectedTemplate, style);
      setImageUrl(fallbackUrl);
      if (onImageGenerated && !savedRef.current) {
        savedRef.current = true;
        onImageGenerated(fallbackUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePrompt, selectedTemplate]);

  const regenerate = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    loadedPromptRef.current = null;
    loadImage(true);
  };

  return (
    <div className={`relative group ${className}`}>
      {loading && (
        <div
          data-export-ignore="true"
          className="absolute inset-0 flex flex-col items-center justify-center bg-[#152036]/45 backdrop-blur-sm rounded-md z-20"
        >
          <Loader2 className="w-8 h-8 animate-spin text-[#00A3FF] mb-2" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">
            Synthesizing Slide Visual...
          </span>
        </div>
      )}
      <img
        src={imageUrl}
        alt={effectivePrompt}
        onError={(e) => {
          const fallback = generateProceduralSlideImage(effectivePrompt, selectedTemplate, style);
          if (e.currentTarget.src !== fallback) {
            e.currentTarget.src = fallback;
          }
        }}
        className="w-full h-full object-cover rounded-md shadow-2xl transition-opacity duration-300"
      />
      {!loading && (
        <button
          type="button"
          data-export-ignore="true"
          onClick={regenerate}
          title="Regenerate Visual"
          className="absolute top-3 right-3 p-2 bg-[#152036]/75 hover:bg-[#2563EB] rounded-full opacity-0 group-hover:opacity-100 transition-all text-white border border-white/15 z-30 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
