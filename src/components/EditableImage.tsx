import { useState } from 'react';
import { Upload, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { AIImage } from './AIImage';
import { useSlideStore } from '@/store/slideStore';
import { StockMediaSearch } from './StockMediaSearch';

interface EditableImageProps {
  slideId: number;
  imagePrompt?: string;
  image?: string;
  icon?: string;
  className?: string;
}

export function EditableImage({ slideId, imagePrompt, image, icon, className = '' }: EditableImageProps) {
  const { slides, updateSlideImage, updateSlideIcon } = useSlideStore();
  const [showStockSearch, setShowStockSearch] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateSlideImage(slideId, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIImageGenerated = (base64: string) => {
    updateSlideImage(slideId, base64);
  };

  const handleStockSelect = (url: string, type: 'image' | 'icon') => {
    if (type === 'image') {
      updateSlideImage(slideId, url);
    } else {
      updateSlideIcon(slideId, url);
    }
  };

  const hasMedia = !!image || !!icon;
  const IconComponent = icon ? (LucideIcons as any)[icon] : null;

  return (
    <div className={`relative group w-full h-full overflow-hidden rounded-md transition-all duration-300 ${className}`}>
      {icon && IconComponent ? (
         <div className="w-full h-full flex items-center justify-center bg-white/5 rounded-md">
            <IconComponent className="w-1/3 h-1/3 text-violet-400 opacity-80" />
         </div>
      ) : image ? (
        <img src={image} alt={imagePrompt || 'Slide image'} className="w-full h-full object-cover rounded-md" />
      ) : imagePrompt ? (
        <AIImage 
          prompt={imagePrompt} 
          stockKeywords={slides.find(s => s.id === slideId)?.stockKeywords}
          onImageGenerated={handleAIImageGenerated}
          className="w-full h-full absolute inset-0 rounded-md" 
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-white/5 text-muted-foreground rounded-md border border-dashed border-white/20">
          <span>No image generated</span>
        </div>
      )}
      
      {/* Full overlay when media is loaded */}
      {hasMedia && (
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 z-10 rounded-md">
          <div className="flex gap-2">
            <button 
              onClick={() => setShowStockSearch(true)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg text-white shadow-lg transition-all hover:scale-105 active:scale-95 text-sm font-bold"
            >
              <Search className="w-4 h-4" />
              Stock
            </button>
            <label className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg text-white shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer text-sm font-bold border border-white/10">
              <Upload className="w-4 h-4" />
              Upload
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </label>
          </div>
        </div>
      )}

      {/* Small icons when no media is loaded */}
      {!hasMedia && (
        <div className="absolute bottom-2 right-2 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
            onClick={() => setShowStockSearch(true)}
            className="flex items-center gap-1.5 bg-black/70 hover:bg-violet-600 px-3 py-1.5 rounded-lg text-white text-xs font-medium shadow-lg transition-all hover:scale-105"
          >
            <Search className="w-3 h-3" />
            Stock
          </button>
          <label className="flex items-center gap-1.5 bg-black/70 hover:bg-zinc-700 px-3 py-1.5 rounded-lg text-white text-xs font-medium shadow-lg transition-all hover:scale-105 cursor-pointer">
            <Upload className="w-3 h-3" />
            Upload
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleFileChange} 
            />
          </label>
        </div>
      )}

      {showStockSearch && (
        <StockMediaSearch 
          initialQuery={slides.find(s => s.id === slideId)?.stockKeywords}
          onSelect={handleStockSelect}
          onClose={() => setShowStockSearch(false)}
        />
      )}
    </div>
  );
}
