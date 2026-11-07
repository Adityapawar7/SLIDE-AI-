import { Palette, Check, Sparkles } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { AESTHETICS_THEME } from '@/constants/themes';
import { useSlideStore } from '@/store/slideStore';
import { toast } from 'sonner';

export function ThemeSwitcher() {
  const { setSelectedTemplate, savePresentation } = useSlideStore();

  const handleConfirmTheme = () => {
    setSelectedTemplate('aesthetics');
    savePresentation();
    toast.success('Active Design System: Aesthetics (Warm Cream & Poppy Editorial)');
  };

  const swatches = [
    { label: 'Canvas', hex: AESTHETICS_THEME.palette.background },
    { label: 'Poppy', hex: AESTHETICS_THEME.palette.accentPrimary },
    { label: 'Amber', hex: AESTHETICS_THEME.palette.accentYellow },
    { label: 'Coral', hex: AESTHETICS_THEME.palette.accentSecondary },
    { label: 'Espresso', hex: AESTHETICS_THEME.palette.textPrimary },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          title="Active Signature Design System: Aesthetics"
          className="bg-[#FAF6EF] border-[#F0E6D8] hover:bg-[#FFF0E6] text-[#1C1917] gap-2 rounded-xl h-9 px-3.5 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
        >
          <Palette className="w-3.5 h-3.5 text-[#FA541C]" />
          <span className="hidden sm:inline font-bold">{AESTHETICS_THEME.label}</span>
          <span className="w-2 h-2 rounded-full bg-[#FA541C]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-[#FFFFFF] border-[#F0E6D8] text-[#1C1917] rounded-2xl p-3 shadow-[0_20px_50px_rgba(28,25,23,0.14)] z-50">
        <DropdownMenuLabel className="text-[11px] font-bold uppercase tracking-wider text-[#78716C] px-2 py-1 flex items-center justify-between">
          <span>Signature Design System</span>
          <span className="text-[#FA541C] font-mono inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Active & Locked
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#F0E6D8] my-1.5" />

        <div
          onClick={handleConfirmTheme}
          className="rounded-xl p-3.5 bg-[#FAF6EF] border border-[#FA541C]/35 cursor-pointer transition-all"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[#1C1917]">
                  {AESTHETICS_THEME.label}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFF0E6] text-[#FA541C] border border-[#FFA940]/40 font-bold">
                  Default
                </span>
              </div>
              <p className="text-xs font-semibold text-[#FA541C] mt-0.5">
                {AESTHETICS_THEME.subtitle}
              </p>
            </div>
            <div className="w-6 h-6 rounded-full bg-[#FA541C] text-white flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
          </div>

          <p className="text-[11px] text-[#78716C] leading-relaxed mb-3">
            {AESTHETICS_THEME.description}
          </p>

          <div className="flex items-center justify-between pt-2.5 border-t border-[#F0E6D8]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#78716C] font-bold">
              Plus Jakarta Sans 800
            </span>
            <div className="flex items-center gap-1.5">
              {swatches.map((s) => (
                <span
                  key={s.label}
                  title={`${s.label}: ${s.hex}`}
                  className="w-4 h-4 rounded-full border border-black/10 shadow-2xs"
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
