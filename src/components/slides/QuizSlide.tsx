import { useState } from 'react';
import { Check, XCircle, HelpCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { getContentText } from '@/types';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function QuizSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const theme = themes[selectedTemplate] || themes.aurora;
  const fontStyle = { fontFamily: theme.font };

  const question = getContentText(slide.content[0] || 'Knowledge Check?');
  const rawOptions = slide.content.slice(1).map(getContentText);
  const options =
    rawOptions.length > 0
      ? rawOptions
      : [
          'Autonomous microservices with zero-trust verification',
          'Manual weekly monolithic deployments',
          'Fragmented point-to-point scripts',
          'Unverified staging environments',
        ];
  const correctAnswer = slide.correctAnswer || 1;

  const handleOptionClick = (index: number) => {
    setSelectedOption(index + 1);
  };

  return (
    <div
      className="p-8 md:p-10 h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={fontStyle}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="z-10 w-full max-w-5xl flex flex-col items-center gap-4">
        {/* Header Row */}
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-white shadow-lg shrink-0`}
            >
              <HelpCircle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <EditableText
                as="h3"
                initialValue={slide.title || 'Interactive Knowledge Check'}
                onSave={(val) => updateSlideTitle(slide.id, val)}
                className={`text-2xl md:text-4xl font-black tracking-tight truncate ${theme.titleColor}`}
              />
            </div>
          </div>

          {selectedOption !== null && (
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setSelectedOption(null)}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                theme.isDark
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                  : 'bg-white hover:bg-slate-100 border-slate-300 text-[#0F172A] shadow-2xs'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>

        {/* Question & Options Card */}
        <div
          className={`${theme.cardClass} p-6 md:p-7 rounded-3xl shadow-xl w-full relative overflow-hidden`}
        >
          <div className="mb-6">
            <EditableText
              as="p"
              initialValue={question}
              onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
              className={`text-xl md:text-2xl font-bold leading-snug break-words ${theme.titleColor} text-left`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {options.map((option, i) => {
              const isSelected = selectedOption === i + 1;
              const isCorrect = i + 1 === correctAnswer;
              const showResult = selectedOption !== null;

              let cardStateClass = theme.isDark
                ? 'border-white/20 bg-slate-900/65 hover:bg-slate-800/80 hover:border-white/35'
                : 'border-slate-300/90 bg-white/90 hover:bg-blue-50/70 hover:border-[#2563EB]/50 shadow-2xs';

              let badgeStateClass = theme.isDark
                ? 'bg-white/10 border-white/25 text-white'
                : 'bg-slate-100 border-slate-300 text-[#0F172A]';

              let textStateClass = theme.bodyColor;

              if (showResult) {
                if (isCorrect) {
                  cardStateClass = theme.isDark
                    ? 'border-emerald-400/70 bg-emerald-500/20 shadow-md'
                    : 'border-emerald-500 bg-emerald-50/95 shadow-md';
                  badgeStateClass = 'bg-emerald-600 border-emerald-600 text-white';
                  textStateClass = theme.isDark ? 'text-emerald-200' : 'text-emerald-950';
                } else if (isSelected) {
                  cardStateClass = theme.isDark
                    ? 'border-red-400/70 bg-red-500/20'
                    : 'border-red-500 bg-red-50/95';
                  badgeStateClass = 'bg-red-600 border-red-600 text-white';
                  textStateClass = theme.isDark ? 'text-red-200' : 'text-red-950';
                } else {
                  cardStateClass = theme.isDark
                    ? 'opacity-60 border-white/10 bg-slate-900/40'
                    : 'opacity-65 border-slate-200 bg-slate-50/70';
                }
              }

              return (
                <motion.div
                  key={i}
                  whileHover={!showResult ? { scale: 1.008 } : {}}
                  whileTap={!showResult ? { scale: 0.995 } : {}}
                  onClick={() => handleOptionClick(i)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleOptionClick(i);
                  }}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all duration-200 min-w-0 cursor-pointer ${cardStateClass}`}
                >
                  {/* Option Index Badge (A/B/C/D) — Never overlapped */}
                  <div
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-mono font-bold text-sm border transition-colors ${badgeStateClass}`}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>

                  {/* Option Text Container — min-w-0 flex-1 prevents collision with badge or right icon */}
                  <div
                    className="min-w-0 flex-1 overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <EditableText
                      as="span"
                      initialValue={option}
                      onSave={(val) => updateSlideContentItem(slide.id, i + 1, val)}
                      className={`block text-base font-semibold leading-snug break-words ${textStateClass}`}
                    />
                  </div>

                  {/* Right Status Icon — shrink-0 flex child */}
                  <AnimatePresence>
                    {showResult && isCorrect && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="shrink-0 w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center"
                      >
                        <Check
                          className={`w-4 h-4 ${
                            theme.isDark ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                        />
                      </motion.div>
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="shrink-0 w-7 h-7 rounded-full bg-red-500/20 flex items-center justify-center"
                      >
                        <XCircle
                          className={`w-4 h-4 ${
                            theme.isDark ? 'text-red-300' : 'text-red-700'
                          }`}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
