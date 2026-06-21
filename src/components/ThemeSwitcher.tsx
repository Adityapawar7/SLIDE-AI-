import { Palette, Check, Sparkles } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { templates } from '@/constants';
import { useSlideStore } from '@/store/slideStore';
import { motion } from 'framer-motion';

export function ThemeSwitcher() {
  const { selectedTemplate, setSelectedTemplate, savePresentation } = useSlideStore();

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    savePresentation();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9 px-3 text-xs font-bold border-white/10 hover:border-violet-500/30 transition-all gap-2 group bg-black/40 backdrop-blur-md shadow-lg shadow-violet-500/5"
        >
          <Palette className="w-4 h-4 text-violet-400 group-hover:rotate-12 transition-transform" />
          <span>Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-80 glass bg-black/95 border-white/10 backdrop-blur-2xl p-2 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10"
      >
        <DropdownMenuLabel className="flex items-center gap-2 px-3 py-2">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-400">Premium Templates</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/5" />
        
        <div className="grid grid-cols-1 gap-1 py-1">
          {templates.map((template) => (
            <DropdownMenuItem 
              key={template.id}
              onClick={() => handleTemplateChange(template.id)}
              className={`flex flex-col items-start gap-2 p-3 rounded-xl cursor-pointer transition-all ${
                selectedTemplate === template.id 
                  ? 'bg-violet-500/10 border border-violet-500/30' 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-violet-400 bg-white/5 border border-white/10 ${
                    selectedTemplate === template.id ? 'border-violet-500/50' : ''
                  }`}>
                    {template.icon}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white tracking-tight">{template.name}</span>
                    <span className="text-[10px] text-white/40 font-medium line-clamp-1">{template.description}</span>
                  </div>
                </div>
                {selectedTemplate === template.id && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-white" />
                  </motion.div>
                )}
              </div>
              
              {/* Visual Preview Bar */}
              <div className="w-full h-8 rounded-lg overflow-hidden flex border border-white/5 mt-1">
                <div className={`flex-1 ${template.preview}`} />
                <div className="w-1/3 bg-white/5 flex flex-col justify-center px-2 gap-1">
                  <div className="h-1 w-full bg-white/20 rounded-full" />
                  <div className="h-1 w-2/3 bg-white/10 rounded-full" />
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
