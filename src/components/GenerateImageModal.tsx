import { useState, useEffect } from 'react';
import {
  Sparkles,
  Wand2,
  X,
  Loader2,
  Check,
  RefreshCw,
  Image as ImageIcon,
  Layers,
  Ratio,
  Palette,
  Lightbulb,
  Upload,
} from 'lucide-react';
import { generateAIImage, type GenerateImageOptions } from '@/api/generate';
import { generateProceduralSlideImage } from '@/lib/proceduralImageGenerator';
import { useSlideStore, type Slide } from '@/store/slideStore';
import type { SlideImageBlock } from '@/types';
import { toast } from 'sonner';

interface GenerateImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSlide?: Slide;
  initialPrompt?: string;
  initialImageToEdit?: string;
  defaultDestination?: 'inline' | 'main' | 'new_slide';
}

const STYLE_OPTIONS = [
  {
    id: '3D Isometric Render',
    label: '3D Isometric Render',
    desc: 'Volumetric isometric nodes & crystalline depth',
  },
  {
    id: 'System Architecture Diagram',
    label: 'System Architecture Diagram',
    desc: 'Multi-tier cloud topology & data pipelines',
  },
  {
    id: 'Editorial Photography',
    label: 'Editorial Photography',
    desc: 'Architectural daylight & Golden Ratio framing',
  },
  {
    id: 'Abstract Data Art',
    label: 'Abstract Data Art',
    desc: 'Luminous bezier splines & telemetry prisms',
  },
];

const ASPECT_RATIOS = [
  { id: '16:9', label: '16:9', desc: 'Widescreen Slide' },
  { id: '4:3', label: '4:3', desc: 'Classic Card' },
  { id: '1:1', label: '1:1', desc: 'Square Visual' },
];

export function GenerateImageModal({
  isOpen,
  onClose,
  activeSlide,
  initialPrompt = '',
  initialImageToEdit,
  defaultDestination = 'main',
}: GenerateImageModalProps) {
  const {
    slides,
    currentSlide,
    topic,
    selectedTemplate,
    updateSlideImage,
    updateSlideImagePrompt,
    insertSlideImageBlock,
    addSlide,
    updateSlideType,
  } = useSlideStore();

  const current = activeSlide || slides[currentSlide];

  const [activeTab, setActiveTab] = useState<'generate' | 'edit'>('generate');
  const [prompt, setPrompt] = useState(
    initialPrompt ||
      (current?.imagePrompt ? current.imagePrompt : '') ||
      (current?.title
        ? `${current.title} — ${topic || 'System Architecture & Visual Flow'}`
        : `3D architectural visualization of ${topic || 'autonomous cloud systems'}`)
  );
  const [selectedStyle, setSelectedStyle] = useState('System Architecture Diagram');
  const [selectedRatio, setSelectedRatio] = useState('16:9');
  const [destination, setDestination] = useState<'inline' | 'main' | 'new_slide'>(
    defaultDestination
  );
  const [caption, setCaption] = useState('');
  const [imageToEdit, setImageToEdit] = useState<string | null>(
    initialImageToEdit || current?.image || null
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{
    url: string;
    prompt: string;
    caption?: string;
    model?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialImageToEdit) {
        setImageToEdit(initialImageToEdit);
      } else if (current?.image) {
        setImageToEdit(current.image);
      }
      if (initialPrompt) {
        setPrompt(initialPrompt);
      } else if (current?.imagePrompt) {
        setPrompt(current.imagePrompt);
      } else if (current?.title) {
        setPrompt(`${current.title} — ${topic || 'System Architecture & Flow'}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialImageToEdit, initialPrompt, current?.id]);

  if (!isOpen) return null;

  const quickInspirations = [
    `3D isometric cloud system architecture diagram for ${topic || 'distributed microservices'} with telemetry conduits`,
    `Abstract 3D data visualization showing exponential enterprise growth and neural pipelines`,
    `Minimalist daylight architectural glass studio representing ${current?.title || 'modern product craft'}`,
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageToEdit(reader.result);
          setActiveTab('edit');
          toast.info('Reference image loaded for refinement.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    const finalPrompt = prompt.trim() || `${current?.title || 'Slide Visual'} — ${selectedStyle}`;
    setIsGenerating(true);

    try {
      const options: GenerateImageOptions = {
        prompt: finalPrompt,
        aspectRatio: selectedRatio,
        style: selectedStyle,
        theme: selectedTemplate,
        caption: caption.trim() || undefined,
        imageToEdit: activeTab === 'edit' && imageToEdit ? imageToEdit : undefined,
      };

      const result = await generateAIImage(options);
      const finalUrl =
        result?.url || generateProceduralSlideImage(finalPrompt, selectedTemplate, selectedStyle);
      setGeneratedResult({
        ...result,
        url: finalUrl,
      });
      if (!caption) {
        setCaption(finalPrompt.split(',')[0].slice(0, 64));
      }
      if (current && destination === 'main') {
        updateSlideImagePrompt(current.id, finalPrompt);
        updateSlideImage(current.id, finalUrl);
      }
      toast.success(`Generated "${selectedStyle}" visual!`);
    } catch {
      const fallbackUrl = generateProceduralSlideImage(finalPrompt, selectedTemplate, selectedStyle);
      setGeneratedResult({
        url: fallbackUrl,
        prompt: finalPrompt,
        caption: caption || finalPrompt.slice(0, 64),
        model: 'SlideAI Procedural 3D Engine',
      });
      if (current && destination === 'main') {
        updateSlideImagePrompt(current.id, finalPrompt);
        updateSlideImage(current.id, fallbackUrl);
      }
      toast.success('Generated 3D procedural slide visual');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInsert = () => {
    if (!generatedResult || !current) {
      toast.error('Please generate an image first');
      return;
    }

    const finalUrl = generatedResult.url;
    const finalCaption = caption.trim() || prompt.trim();

    if (destination === 'inline') {
      const newBlock: SlideImageBlock = {
        type: 'image',
        url: finalUrl,
        caption: finalCaption,
        aspectRatio: selectedRatio,
        prompt: prompt.trim(),
        style: selectedStyle,
      };
      insertSlideImageBlock(current.id, newBlock);
      toast.success('Inserted visual block into slide!');
    } else if (destination === 'main') {
      updateSlideImagePrompt(current.id, prompt.trim());
      updateSlideImage(current.id, finalUrl);
      if (current.type !== 'image') {
        updateSlideType(current.id, 'image');
      }
      toast.success('Updated primary slide visual!');
    } else if (destination === 'new_slide') {
      const targetIndex = currentSlide;
      addSlide(targetIndex);
      setTimeout(() => {
        const store = useSlideStore.getState();
        const newSlideIndex = store.currentSlide;
        const newSlide = store.slides[newSlideIndex];
        if (newSlide) {
          store.updateSlideType(newSlide.id, 'image');
          store.updateSlideImagePrompt(newSlide.id, prompt.trim());
          store.updateSlideImage(newSlide.id, finalUrl);
          store.updateSlideTitle(newSlide.id, finalCaption || 'Visual Architecture');
        }
      }, 50);
      toast.success('Created new image slide!');
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#152036]/35 backdrop-blur-md animate-fade-in font-sans"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] bg-white border border-slate-200 rounded-3xl shadow-[0_32px_80px_rgba(21,32,54,0.18)] overflow-hidden flex flex-col text-[#152036]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-200/80 bg-[#F8FAFC]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#2563EB] flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight text-[#152036]">
                  AI Slide Visual Studio
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-blue-50 text-[#2563EB] border border-blue-200">
                  Gemini 2.5 + 3D Engine
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Generate 16:9 isometric diagrams, architectural photography, or data visuals
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-[#152036] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-7 pt-3 pb-2 border-b border-slate-100 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('generate')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'generate'
                ? 'bg-[#152036] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#152036] hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00A3FF]" />
            <span>Generate from Prompt</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-[#152036] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#152036] hover:bg-slate-100'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5 text-[#00A3FF]" />
            <span>Refine Existing Visual</span>
          </button>

          {activeTab === 'edit' && (
            <label className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/80 text-xs font-semibold cursor-pointer border border-slate-200 text-[#152036] transition-all">
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Upload Reference</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-7 py-5 space-y-5">
          {activeTab === 'edit' && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-4">
              {imageToEdit ? (
                <div className="relative w-24 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                  <img
                    src={imageToEdit}
                    alt="Source"
                    onError={(e) => {
                      const fallback = generateProceduralSlideImage(
                        prompt,
                        selectedTemplate,
                        selectedStyle
                      );
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-24 h-14 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-[10px] shrink-0">
                  <ImageIcon className="w-4 h-4 mb-0.5" />
                  <span>No source</span>
                </div>
              )}
              <div className="flex-1">
                <h4 className="text-xs font-bold text-[#152036]">Visual Refinement Mode</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Describe the visual adjustments or architectural details you want to synthesize.
                </p>
              </div>
            </div>
          )}

          {/* Prompt Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#152036] flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Visual Description Prompt</span>
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {prompt.length} chars
              </span>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="Describe the 3D isometric system diagram, editorial illustration, or data visual..."
              className="w-full bg-[#F8FAFC] border border-slate-200 focus:border-[#2563EB] focus:bg-white rounded-2xl p-3.5 text-sm text-[#152036] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 transition-all resize-none"
            />

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mr-1">
                Presets:
              </span>
              {quickInspirations.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(sug)}
                  className="text-[11px] px-3 py-1 rounded-full bg-[#F2F6F5] hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 text-slate-600 hover:text-[#2563EB] transition-all text-left truncate max-w-xs cursor-pointer"
                >
                  ✦ {sug}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Visual Style Presets */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#152036] flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Visual Style</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STYLE_OPTIONS.map((style) => {
                const active = selectedStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-start justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-blue-50/80 border-[#2563EB] text-[#152036] shadow-sm'
                        : 'bg-[#F8FAFC] border-slate-200/90 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-[#152036]">{style.label}</div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{style.desc}</p>
                    </div>
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Ratio & Target Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#152036] flex items-center gap-1.5">
                <Ratio className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Aspect Ratio</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() => setSelectedRatio(ratio.id)}
                    className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                      selectedRatio === ratio.id
                        ? 'bg-[#152036] border-[#152036] text-white font-semibold'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{ratio.label}</div>
                    <div className="text-[10px] opacity-75 truncate">{ratio.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#152036] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Target Placement</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setDestination('main')}
                  className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                    destination === 'main'
                      ? 'bg-[#2563EB] border-[#2563EB] text-white font-semibold'
                      : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">Slide Visual</div>
                  <div className="text-[10px] opacity-80">Split / Hero</div>
                </button>
                <button
                  type="button"
                  onClick={() => setDestination('inline')}
                  className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                    destination === 'inline'
                      ? 'bg-[#2563EB] border-[#2563EB] text-white font-semibold'
                      : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">Inline Block</div>
                  <div className="text-[10px] opacity-80">In Content</div>
                </button>
                <button
                  type="button"
                  onClick={() => setDestination('new_slide')}
                  className={`py-2 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                    destination === 'new_slide'
                      ? 'bg-[#2563EB] border-[#2563EB] text-white font-semibold'
                      : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">New Slide</div>
                  <div className="text-[10px] opacity-80">Image Layout</div>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Result Preview */}
          {generatedResult && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-blue-200 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#152036]">
                    Visual Ready to Apply
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-md">
                  <img
                    src={generatedResult.url}
                    alt="Generated Preview"
                    onError={(e) => {
                      const fallback = generateProceduralSlideImage(
                        prompt,
                        selectedTemplate,
                        selectedStyle
                      );
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-[#152036] block mb-1">
                      Slide Caption / Title
                    </label>
                    <input
                      type="text"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Add a caption..."
                      className="w-full bg-white border border-slate-200 focus:border-[#2563EB] rounded-xl px-3 py-2 text-xs text-[#152036] focus:outline-none"
                    />
                  </div>
                  <div className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Style:</span>
                      <span className="font-semibold text-[#152036]">{selectedStyle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Placement:</span>
                      <span className="font-semibold text-[#2563EB] capitalize">
                        {destination.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-7 py-4 border-t border-slate-200/80 bg-[#F8FAFC] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#152036] hover:bg-slate-200/60 transition-all cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-md transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Image...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Image</span>
                </>
              )}
            </button>

            {generatedResult && (
              <button
                type="button"
                onClick={handleInsert}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#10B981] hover:bg-emerald-600 text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Apply to Slide</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
