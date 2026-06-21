import { type Slide, useSlideStore } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';
import * as LucideIcons from 'lucide-react';
import { Search } from 'lucide-react';
import { StockMediaSearch } from '../StockMediaSearch';
import { useState } from 'react';

interface SlideProps {
  slide: Slide;
}

export function BulletSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem, updateSlideIcon } = useSlideStore();
  const [showIconSearch, setShowIconSearch] = useState(false);
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const BulletIcon = slide.icon ? (LucideIcons as any)[slide.icon] : null;

  return (
    <div className="p-10 h-full flex flex-col relative overflow-hidden" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      <EditableText
        as="h3"
        initialValue={slide.title}
        onSave={(val) => updateSlideTitle(slide.id, val)}
        className={`text-4xl md:text-5xl font-black mb-6 tracking-tight relative z-10 ${theme.titleColor}`}
      />
      <ul className={`${slide.content.length > 4 ? 'space-y-2' : 'space-y-4'} flex-grow flex flex-col justify-center max-w-5xl z-10`}>
        {slide.content.map((item, i) => (
          <li key={i} className={`flex items-start gap-4 group ${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} ${slide.content.length > 4 ? 'p-3' : 'p-4'} rounded-2xl transition-all duration-300 hover:bg-white/10 hover:translate-x-3 shadow-lg border border-white/5 relative`}>
            <div 
              onClick={() => setShowIconSearch(true)}
              className={`mt-1.5 w-6 h-6 rounded-lg bg-gradient-to-br ${theme.color} shadow-lg group-hover:scale-110 transition-all duration-300 flex-shrink-0 flex items-center justify-center cursor-pointer relative overflow-hidden group/icon`}
            >
              {BulletIcon ? (
                <BulletIcon className="w-4 h-4 text-white" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/icon:opacity-100 flex items-center justify-center transition-opacity">
                <Search className="w-3 h-3 text-white" />
              </div>
            </div>
            <EditableText
              as="p"
              initialValue={item}
              onSave={(val) => updateSlideContentItem(slide.id, i, val)}
              className={`text-2xl ${theme.bodyColor} w-full leading-relaxed font-medium ${selectedTemplate === 'aurora' || selectedTemplate === 'royale' ? 'font-dm-mono' : ''}`}
            />
          </li>
        ))}
      </ul>

      {showIconSearch && (
        <StockMediaSearch 
          onSelect={(url) => updateSlideIcon(slide.id, url)}
          onClose={() => setShowIconSearch(false)}
        />
      )}
    </div>
  );
}
