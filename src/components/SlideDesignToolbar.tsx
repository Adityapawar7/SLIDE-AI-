import {
  Type,
  LayoutGrid,
  Sparkles,
  ImagePlus,
  Layers,
  TrendingUp,
  MessageSquareQuote,
  ChevronDown,
  Check,
  Wand2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useSlideStore } from '@/store/slideStore';
import {
  SLIDEAI_FONT_PAIRS,
  SLIDEAI_LAYOUT_STRUCTURES,
  SLIDEAI_VISUAL_STYLES,
  convertContentToKpiCards,
  synthesizeSlideCallout,
  type FontPairId,
  type SlideCardVariant,
  type SlideDensity,
} from '@/lib/slideFormatUtils';
import { toast } from 'sonner';

interface SlideDesignToolbarProps {
  onOpenAiImageModal: () => void;
}

export function SlideDesignToolbar({ onOpenAiImageModal }: SlideDesignToolbarProps) {
  const {
    slides,
    currentSlide,
    topic,
    selectedTemplate,
    updateSlideFormatting,
    applyFormattingToAllSlides,
    updateSlideFields,
    generateSlideVisualByStyle,
    polishDeckSmartStyle,
  } = useSlideStore();

  const activeSlide = slides[currentSlide];
  if (!activeSlide) return null;

  const activeFontPair =
    SLIDEAI_FONT_PAIRS.find((f) => f.id === activeSlide.fontPair) || SLIDEAI_FONT_PAIRS[0];
  const activeStructure =
    SLIDEAI_LAYOUT_STRUCTURES.find((l) => l.id === activeSlide.layout) ||
    SLIDEAI_LAYOUT_STRUCTURES[0];
  const activeCardVariant: SlideCardVariant = activeSlide.cardVariant || 'glass';
  const activeDensity: SlideDensity = activeSlide.density || 'balanced';

  const handleSelectFontPair = (fontPairId: FontPairId, applyAll: boolean = false) => {
    if (applyAll) {
      applyFormattingToAllSlides({ fontPair: fontPairId });
      const name = SLIDEAI_FONT_PAIRS.find((f) => f.id === fontPairId)?.name;
      toast.success(`Applied "${name}" font pairing to all ${slides.length} slides!`);
    } else {
      updateSlideFormatting(activeSlide.id, { fontPair: fontPairId });
      toast.success('Updated slide typography pairing.');
    }
  };

  const handleConvertSlideToKpiCards = () => {
    const kpiContent = convertContentToKpiCards(activeSlide.content, activeSlide.title || topic);
    updateSlideFields(
      activeSlide.id,
      {
        content: kpiContent,
        layout: 'kpi-cards',
        cardVariant: activeSlide.cardVariant || 'solid',
      },
      'Converted slide to KPI Metric Cards',
      'layout'
    );
    toast.success('Formatted slide into SlideAI KPI Metric Cards!');
  };

  const handleToggleCallout = () => {
    if (activeSlide.callout) {
      updateSlideFormatting(activeSlide.id, { callout: undefined });
      toast.info('Removed executive callout banner.');
    } else {
      const firstStr =
        Array.isArray(activeSlide.content) && typeof activeSlide.content[0] === 'string'
          ? activeSlide.content[0]
          : '';
      const newCallout = synthesizeSlideCallout(activeSlide.title, firstStr, topic);
      updateSlideFormatting(activeSlide.id, { callout: newCallout });
      toast.success('Added Executive Key Takeaway Callout banner!');
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      {/* 1. Typography Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="tool-typography-btn"
            aria-label={`Typography: ${activeFontPair.name}`}
            title={`Typography Pairing: ${activeFontPair.name}`}
            className="h-7 px-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200/90 text-[11px] font-semibold text-[#152036] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
          >
            <Type className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span>Typography</span>
            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="w-80 bg-white border-slate-200 text-[#152036] rounded-2xl p-2 shadow-xl z-[80]"
        >
          <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-2.5 py-1.5 flex items-center justify-between">
            <span>SlideAI Design System Fonts</span>
            <span className="text-[#2563EB] font-semibold">{selectedTemplate}</span>
          </DropdownMenuLabel>
          {SLIDEAI_FONT_PAIRS.map((fp) => {
            const isSelected = activeFontPair.id === fp.id;
            return (
              <div
                key={fp.id}
                className={`p-2 rounded-xl transition-colors flex flex-col gap-1 ${
                  isSelected ? 'bg-blue-50/90 border border-blue-200/80' : 'hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectFontPair(fp.id, false)}
                    className="flex-1 text-left flex items-center gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          style={{ fontFamily: fp.headingFontCss }}
                          className="text-xs font-bold text-[#152036]"
                        >
                          {fp.name}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600">
                          {fp.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                        {fp.description}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectFontPair(fp.id, true)}
                    className="px-2 py-1 rounded-md bg-white hover:bg-[#2563EB] hover:text-white border border-slate-200 text-[9px] font-mono uppercase tracking-wider font-semibold text-slate-600 transition-colors shrink-0 cursor-pointer"
                    title="Apply this font pairing to all slides in deck"
                  >
                    All Slides
                  </button>
                </div>
              </div>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 2. Card & Grid Structure + Surface/Density Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="tool-structure-btn"
            aria-label={`Structure: ${activeStructure.shortLabel}`}
            title={`Slide Structure & Density: ${activeStructure.shortLabel}`}
            className="h-7 px-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200/90 text-[11px] font-semibold text-[#152036] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Structure</span>
            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="w-80 bg-white border-slate-200 text-[#152036] rounded-2xl p-2 shadow-xl z-[80]"
        >
          <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-2.5 py-1">
            Card &amp; Visual Layout Structure
          </DropdownMenuLabel>
          {SLIDEAI_LAYOUT_STRUCTURES.map((lay) => {
            const isCurrent = activeStructure.id === lay.id;
            return (
              <DropdownMenuItem
                key={lay.id}
                onClick={() => {
                  if (lay.id === 'kpi-cards') {
                    handleConvertSlideToKpiCards();
                  } else if (
                    lay.id === 'cycle-loop' ||
                    lay.id === 'layered-stack' ||
                    lay.id === 'multi-pillar-pastel' ||
                    lay.id === 'bento-metrics'
                  ) {
                    const typeMap: Record<string, any> = {
                      'cycle-loop': 'cycle_loop',
                      'layered-stack': 'layered_stack',
                      'multi-pillar-pastel': 'multi_pillar_pastel',
                      'bento-metrics': 'bento_metrics',
                    };
                    useSlideStore.getState().morphSlideLayout(activeSlide.id, typeMap[lay.id]);
                    toast.success(`Switched to ${lay.label} smart diagram!`);
                  } else if (lay.id === 'split-right' || lay.id === 'split-left') {
                    generateSlideVisualByStyle(
                      activeSlide.id,
                      activeSlide.visualStyle || '3D Isometric Render',
                      lay.id
                    );
                    toast.success(`Applied ${lay.label} with synthesized visual!`);
                  } else {
                    updateSlideFields(
                      activeSlide.id,
                      {
                        layout: lay.id,
                        type:
                          activeSlide.type === 'cycle_loop' ||
                          activeSlide.type === 'layered_stack' ||
                          activeSlide.type === 'multi_pillar_pastel' ||
                          activeSlide.type === 'bento_metrics'
                            ? 'content'
                            : activeSlide.type,
                      },
                      `Switched layout structure to ${lay.label}`,
                      'layout'
                    );
                    toast.success(`Switched layout structure to ${lay.label}`);
                  }
                }}
                className={`rounded-xl px-2.5 py-1.5 cursor-pointer flex items-start justify-between gap-2 ${
                  isCurrent ? 'bg-indigo-50 text-indigo-950' : 'hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>{lay.label}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                    {lay.description}
                  </p>
                </div>
                {isCurrent && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />}
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuSeparator className="my-1.5 bg-slate-100" />
          <div className="px-2.5 py-1 flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3" /> Surface
            </span>
            <div className="flex items-center gap-1">
              {(['glass', 'solid', 'bordered', 'minimal'] as SlideCardVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    updateSlideFormatting(activeSlide.id, { cardVariant: v });
                    toast.success(`Card surface set to ${v}`);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                    activeCardVariant === v
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="px-2.5 py-1 flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> Density
            </span>
            <div className="flex items-center gap-1">
              {(['compact', 'balanced', 'spacious'] as SlideDensity[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    updateSlideFormatting(activeSlide.id, { density: d });
                    toast.success(`Slide density set to ${d}`);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                    activeDensity === d
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 3. Smart Block & Visual Insert Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="tool-add-block-btn"
            aria-label="Add Block"
            title="Insert Smart Blocks, KPI Cards, Visuals & Callouts"
            className="h-7 px-2.5 rounded-lg bg-blue-50/90 hover:bg-blue-100/80 border border-blue-200/80 text-[11px] font-semibold text-[#2563EB] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
          >
            <ImagePlus className="w-3.5 h-3.5 shrink-0" />
            <span>Add Block</span>
            <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="w-72 bg-white border-slate-200 text-[#152036] rounded-2xl p-2 shadow-xl z-[80]"
        >
          <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-2.5 py-1">
            Smart Blocks &amp; Visuals
          </DropdownMenuLabel>

          <DropdownMenuItem
            onClick={handleConvertSlideToKpiCards}
            className="rounded-xl px-2.5 py-2 cursor-pointer hover:bg-emerald-50 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <div>
                <div className="text-xs font-bold text-slate-800">KPI Metric Cards</div>
                <div className="text-[10px] text-slate-500">Convert bullets into big-number stat cards</div>
              </div>
            </div>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleToggleCallout}
            className="rounded-xl px-2.5 py-2 cursor-pointer hover:bg-amber-50 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="w-3.5 h-3.5 text-amber-600" />
              <div>
                <div className="text-xs font-bold text-slate-800">
                  {activeSlide.callout ? 'Remove Key Takeaway Banner' : 'Add Key Takeaway Banner'}
                </div>
                <div className="text-[10px] text-slate-500">Executive footer callout bar</div>
              </div>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="my-1.5 bg-slate-100" />
          <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-2.5 py-1">
            1-Click Visual Synthesis
          </DropdownMenuLabel>
          {SLIDEAI_VISUAL_STYLES.map((vs) => (
            <DropdownMenuItem
              key={vs.id}
              onClick={() => {
                generateSlideVisualByStyle(activeSlide.id, vs.id, 'split-right');
                toast.success(`Synthesized "${vs.label}" visual on slide!`);
              }}
              className="rounded-xl px-2.5 py-1.5 text-xs font-medium cursor-pointer hover:bg-blue-50 flex items-center justify-between"
            >
              <span>{vs.label}</span>
              <span className="text-[10px] font-mono text-[#2563EB]">Split Right</span>
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator className="my-1.5 bg-slate-100" />
          <DropdownMenuItem
            onClick={onOpenAiImageModal}
            className="rounded-xl px-2.5 py-2 text-xs font-bold text-[#2563EB] cursor-pointer hover:bg-blue-50 flex items-center gap-2"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Custom Prompt AI Image Studio...</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => {
              polishDeckSmartStyle();
              toast.success(
                'Smart Polish applied: Enhanced deck with Bento grids, KPI cards, split visuals & executive callouts!'
              );
            }}
            className="rounded-xl px-2.5 py-2 text-xs font-bold text-indigo-600 cursor-pointer hover:bg-indigo-50 flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart Polish Deck (All Slides)</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
