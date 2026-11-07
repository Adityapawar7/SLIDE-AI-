import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Palette,
  Building2,
  Image as ImageIcon,
  Type,
  Check,
  Sparkles,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { type BrandKit } from '@/lib/storageService';
import { Input } from './ui/input';
import { toast } from 'sonner';

interface BrandKitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FONT_PAIRINGS = [
  {
    id: 'editorial',
    label: 'Editorial Serif & Sans',
    headingFont: 'Newsreader, Georgia, serif',
    bodyFont: 'Plus Jakarta Sans, sans-serif',
    sample: 'Aa: Newsreader & Plus Jakarta Sans',
  },
  {
    id: 'executive',
    label: 'Classic Playfair & Inter',
    headingFont: 'Playfair Display, Georgia, serif',
    bodyFont: 'Inter, system-ui, sans-serif',
    sample: 'Aa: Playfair Display & Inter',
  },
  {
    id: 'geometric',
    label: 'Modern Geometric Studio',
    headingFont: 'Plus Jakarta Sans, sans-serif',
    bodyFont: 'Plus Jakarta Sans, sans-serif',
    sample: 'Aa: Plus Jakarta Sans Geometric',
  },
  {
    id: 'technical',
    label: 'Technical Architecture & Mono',
    headingFont: 'Inter, system-ui, sans-serif',
    bodyFont: 'JetBrains Mono, monospace',
    sample: 'Aa: Inter & JetBrains Mono',
  },
];

const COLOR_PRESETS = [
  { name: 'SlideAI Editorial Blue', primary: '#2563EB', accent: '#10B981' },
  { name: 'Obsidian & Gold', primary: '#152036', accent: '#D97706' },
  { name: 'Emerald Capital', primary: '#059669', accent: '#2563EB' },
  { name: 'Crimson Executive', primary: '#DC2626', accent: '#F59E0B' },
  { name: 'Royal Indigo', primary: '#4F46E5', accent: '#06B6D4' },
];

export function BrandKitModal({ isOpen, onClose }: BrandKitModalProps) {
  const { brandKit, setBrandKit, applyBrandKitToAllSlides } = useSlideStore();

  const [formState, setFormState] = useState<BrandKit>(brandKit);

  useEffect(() => {
    if (isOpen) {
      setFormState(brandKit);
    }
  }, [isOpen, brandKit]);

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo image must be under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, logoUrl: reader.result as string }));
        toast.success('Brand logo uploaded.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAndApplyAll = () => {
    const updated: BrandKit = {
      ...formState,
      companyName: formState.companyName.trim() || 'SlideAI Studio',
      enabled: true,
    };
    setBrandKit(updated);
    applyBrandKitToAllSlides();
    toast.success(`Brand Kit ("${updated.companyName}") applied to all slides!`);
    onClose();
  };

  const handleSaveOnly = () => {
    setBrandKit(formState);
    toast.success('Brand Kit design tokens saved.');
    onClose();
  };

  const handleResetDefault = () => {
    const defaults: BrandKit = {
      companyName: 'SlideAI Studio',
      logoUrl: '',
      primaryColor: '#2563EB',
      accentColor: '#10B981',
      headingFont: 'Newsreader, Georgia, serif',
      bodyFont: 'Plus Jakarta Sans, sans-serif',
      enabled: false,
    };
    setFormState(defaults);
    setBrandKit(defaults);
    toast.info('Reset Brand Kit to default editorial tokens.');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#152036]/30 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            className="relative w-full max-w-2xl bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-y-auto max-h-[90vh] font-sans text-[#152036]"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    className="text-xl font-semibold text-[#152036] tracking-tight"
                    style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                  >
                    Interactive Brand Kit & Design Tokens
                  </h3>
                  <p className="text-xs text-slate-500">
                    Standardize company watermark, colors, and typography across every slide & PPTX export.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#152036] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-6 pt-6">
              {/* Enable Brand Kit Watermark Toggle */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/80">
                <div>
                  <div className="text-xs font-semibold text-[#152036]">
                    Active Brand Kit Overlay on Slides
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Displays your company logo, brand header, custom font pairing, and accent line on all slides.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormState((prev) => ({ ...prev, enabled: !prev.enabled }))
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer border ${
                    formState.enabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {formState.enabled ? 'Enabled on Deck' : 'Disabled'}
                </button>
              </div>

              {/* Company Name & Logo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#152036] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Company / Organization Name</span>
                  </label>
                  <Input
                    value={formState.companyName}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, companyName: e.target.value }))
                    }
                    placeholder="e.g., Acme Capital"
                    className="bg-[#FAF8F5] border-slate-200 rounded-xl h-10 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#152036] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Brand Logo (URL or Upload)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={formState.logoUrl}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, logoUrl: e.target.value }))
                      }
                      placeholder="https://... or upload"
                      className="bg-[#FAF8F5] border-slate-200 rounded-xl h-10 text-xs flex-1"
                    />
                    <label className="h-10 px-3 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200 text-xs font-semibold text-[#152036] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Brand Hex Colors */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#152036]">
                    Primary & Accent Brand Colors
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            primaryColor: preset.primary,
                            accentColor: preset.accent,
                          }))
                        }
                        title={preset.name}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FAF8F5] hover:bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-600 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: preset.accent }}
                        />
                        <span className="hidden md:inline">{preset.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#152036]">Primary Brand Hex</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {formState.primaryColor}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formState.primaryColor}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, primaryColor: e.target.value }))
                        }
                        className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer bg-white p-0.5"
                      />
                      <Input
                        value={formState.primaryColor}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, primaryColor: e.target.value }))
                        }
                        className="w-24 h-9 font-mono text-xs bg-white border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#152036]">Accent Brand Hex</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {formState.accentColor}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formState.accentColor}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer bg-white p-0.5"
                      />
                      <Input
                        value={formState.accentColor}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, accentColor: e.target.value }))
                        }
                        className="w-24 h-9 font-mono text-xs bg-white border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Typography Pairing */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-[#152036] flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Heading & Body Font Pairing</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FONT_PAIRINGS.map((pair) => {
                    const isSelected = formState.headingFont === pair.headingFont;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            headingFont: pair.headingFont,
                            bodyFont: pair.bodyFont,
                          }))
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/70 border-[#2563EB] text-[#152036]'
                            : 'bg-[#FAF8F5] border-slate-200/90 hover:border-slate-300 text-[#152036]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{pair.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                        </div>
                        <div
                          className="text-xs text-slate-600 mt-1 truncate"
                          style={{ fontFamily: pair.headingFont }}
                        >
                          {pair.sample}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview Strip */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {formState.logoUrl ? (
                    <img
                      src={formState.logoUrl}
                      alt={formState.companyName}
                      className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 p-0.5"
                    />
                  ) : (
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: formState.primaryColor }}
                    />
                  )}
                  <div>
                    <div
                      className="text-sm font-bold text-[#152036]"
                      style={{ fontFamily: formState.headingFont }}
                    >
                      {formState.companyName || 'SlideAI Studio'}
                    </div>
                    <div
                      className="text-[11px] text-slate-500"
                      style={{ fontFamily: formState.bodyFont }}
                    >
                      Live Brand Watermark & Typography Preview
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-mono text-white font-semibold"
                    style={{ backgroundColor: formState.primaryColor }}
                  >
                    Primary
                  </span>
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-mono text-white font-semibold"
                    style={{ backgroundColor: formState.accentColor }}
                  >
                    Accent
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-3.5 py-2 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveOnly}
                    className="px-4 py-2.5 rounded-full bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200 text-xs font-semibold text-[#152036] cursor-pointer"
                  >
                    Save Tokens
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAndApplyAll}
                    className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-2xs transition-colors duration-150 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Apply Brand Kit to All Slides</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
