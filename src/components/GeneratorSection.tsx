import React from 'react';
import { Type, Sparkles, Wand2, Loader2, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';

interface GeneratorSectionProps {
  topic: string;
  setTopic: (topic: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  selectedTemplate: string;
  setSelectedTemplate: (template: string) => void;
  templates: any[];
  handleGenerate: () => Promise<void>;
  isGenerating: boolean;
  generationProgress: number;
}

export const GeneratorSection: React.FC<GeneratorSectionProps> = ({
  topic,
  setTopic,
  description,
  setDescription,
  selectedTemplate,
  setSelectedTemplate,
  templates,
  handleGenerate,
  isGenerating,
  generationProgress
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
    >
      <Card className="max-w-4xl mx-auto border border-white/[0.06] bg-surface shadow-2xl shadow-black/30">
        <CardContent className="p-8 sm:p-10">
          <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/15 to-secondary/15 flex items-center justify-center border border-white/[0.08]">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Generate Your Presentation</h3>
                <p className="text-xs text-white/30 uppercase tracking-widest font-bold">AI Synthesis Engine</p>
              </div>
            </div>

            {/* Topic Input */}
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 px-1">Presentation Topic</label>
              <div className="relative group">
                <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="e.g., The Future of Artificial Intelligence in Education"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="pl-12 h-14 bg-background border-white/[0.08] focus:border-primary/40 text-white text-base placeholder:text-white/15 rounded-xl transition-all"
                />
              </div>
            </div>

            {/* Description Input */}
            <div className="space-y-3">
              <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 px-1">Additional Details (Optional)</label>
              <Textarea
                placeholder="Add specific points, key concepts, or requirements..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] bg-background border-white/[0.08] focus:border-primary/40 text-white text-base placeholder:text-white/15 rounded-xl p-5 resize-none transition-all"
              />
            </div>

            {/* Template Selection */}
            <div className="space-y-4">
              <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 px-1">Choose a Theme</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template) => {
                  const isSelected = selectedTemplate === template.id;
                  return (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`theme-card h-36 relative group overflow-hidden rounded-xl cursor-pointer transition-all duration-300 ${isSelected ? 'selected' : ''}`}
                    >
                      {/* Theme background preview */}
                      <div className={`absolute inset-0 ${template.preview} opacity-60`} />
                      {template.id === 'aurora' && <div className="aurora-bg absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity" />}
                      {template.id === 'royale' && <div className="gold-line" />}
                      
                      <div className="relative z-10 p-5 h-full flex flex-col justify-end bg-gradient-to-t from-black/60 via-black/20 to-transparent">
                        <div className="text-[8px] font-black tracking-[0.2em] text-white/40 mb-1">PREMIUM</div>
                        <div className="font-bold text-white text-sm tracking-tight" style={{ fontFamily: template.font }}>{template.name}</div>
                      </div>

                      {isSelected && (
                        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center z-30 shadow-lg shadow-primary/30 animate-in zoom-in duration-300">
                          <Check className="w-3.5 h-3.5 text-white" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Generate Button */}
            <div className="pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-14 text-base font-bold signature-glow text-white rounded-xl transition-all duration-300 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-3 active:scale-[0.98] hover:scale-[1.01]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Generate Presentation
                  </>
                )}
              </button>
            </div>

            {/* Progress Overlay */}
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 pt-2"
              >
                <Progress value={generationProgress} className="h-1.5 bg-white/[0.06]" />
                <p className="text-center text-xs font-bold uppercase tracking-widest text-primary">
                  {generationProgress < 30 && 'Analyzing context & structure...'}
                  {generationProgress >= 30 && generationProgress < 60 && 'Generating slide content...'}
                  {generationProgress >= 60 && generationProgress < 90 && 'Designing visual layouts...'}
                  {generationProgress >= 90 && 'Finalizing presentation...'}
                </p>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
