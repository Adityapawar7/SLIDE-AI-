import { Palette, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { templates } from '@/constants';
import { useSlideStore } from '@/store/slideStore';
import { motion } from 'framer-motion';

export function ThemeSwitcher() {
  const { selectedTemplate, setSelectedTemplate, savePresentation } = useSlideStore();

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    savePresentation();
  };

  const currentTheme = templates.find((t) => t.id === selectedTemplate) || templates[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="h-8 px-2.5 rounded-lg bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 text-[11px] font-semibold text-[#152036] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          title="Switch Presentation Theme"
        >
          <Palette className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          <span className="hidden sm:inline">{currentTheme?.name || 'Theme'}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        sideOffset={12}
        className="w-80 bg-white border border-slate-200/90 p-2 max-h-[75vh] overflow-y-auto rounded-2xl shadow-[0_20px_50px_rgba(21,32,54,0.12)] z-[90]"
      >
        <DropdownMenuLabel className="flex items-center justify-between px-3 py-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
            Presentation Themes
          </span>
          <span className="text-[10px] font-mono text-slate-400">9 Presets</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-100" />

        <div className="grid grid-cols-1 gap-1 py-1">
          {templates.map((template) => {
            const isSelected = selectedTemplate === template.id;
            return (
              <DropdownMenuItem
                key={template.id}
                onClick={() => handleTemplateChange(template.id)}
                className={`flex flex-col items-start gap-2 p-2.5 rounded-xl cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-blue-50/70 border border-blue-200'
                    : 'hover:bg-slate-50 border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-[#2563EB] bg-white border ${
                        isSelected ? 'border-[#2563EB]' : 'border-slate-200'
                      }`}
                    >
                      {template.icon}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-[#152036] tracking-tight">
                        {template.name}
                      </span>
                      <span className="text-[10px] text-slate-500 line-clamp-1">
                        {template.description}
                      </span>
                    </div>
                  </div>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-5 h-5 rounded-full bg-[#2563EB] flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </div>
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
