import { useState } from 'react';
import { Check, XCircle, HelpCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
import { getContentText } from '@/types';
import { EditableText } from '../EditableText';
import { BackgroundDecor, CardCornerPetal } from './BackgroundDecor';
import { getSlideTheme } from './SlideTheme';

interface SlideProps {
  slide: Slide;
}

export function QuizSlide({ slide }: SlideProps) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const theme = getSlideTheme(selectedTemplate);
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
      className="p-8 md:p-10 h-full flex flex-col items-center justify-center relative overflow-hidden bg-[#FAF6EF]"
      style={fontStyle}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="z-10 w-full max-w-5xl flex flex-col items-center gap-4">
        {/* Header Row */}
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#FA541C] flex items-center justify-center text-white shadow-sm shrink-0">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <EditableText
                as="h3"
                initialValue={slide.title || 'Interactive Knowledge Check'}
                onSave={(val) => updateSlideTitle(slide.id, val)}
                style={{ fontWeight: 800 }}
                className="text-2xl md:text-4xl font-extrabold tracking-tight truncate text-[#1C1917]"
              />
            </div>
          </div>

          {selectedOption !== null && (
            <button
              type="button"
              data-export-ignore="true"
              onClick={() => setSelectedOption(null)}
              className="px-3.5 py-1.5 rounded-full border border-[#F0E6D8] bg-[#FFFFFF] hover:bg-[#FFF0E6] text-[#1C1917] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FA541C]" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>

        {/* Question & Options Card */}
        <div className="bg-[#FFFFFF] border border-[#F0E6D8] p-6 md:p-7 rounded-2xl shadow-sm w-full relative overflow-hidden">
          <CardCornerPetal index={0} className="absolute top-0 right-0 w-24 h-24" />
          <div className="mb-6 relative z-10">
            <EditableText
              as="p"
              initialValue={question}
              onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
              className="text-xl md:text-2xl font-extrabold leading-snug break-words text-[#1C1917] text-left"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 relative z-10">
            {options.map((option, i) => {
              const isSelected = selectedOption === i + 1;
              const isCorrect = i + 1 === correctAnswer;
              const showResult = selectedOption !== null;

              let cardStateClass =
                'border-[#F0E6D8] bg-[#FAF6EF] hover:bg-[#FFF0E6] hover:border-[#FFA940] shadow-2xs';
              let badgeStateClass =
                'bg-[#FFF0E6] border-[#FFA940]/50 text-[#FA541C]';
              let textStateClass = 'text-[#1C1917]';

              if (showResult) {
                if (isCorrect) {
                  cardStateClass = 'border-emerald-500 bg-emerald-50/95 shadow-sm';
                  badgeStateClass = 'bg-emerald-600 border-emerald-600 text-white';
                  textStateClass = 'text-emerald-950';
                } else if (isSelected) {
                  cardStateClass = 'border-red-500 bg-red-50/95';
                  badgeStateClass = 'bg-red-600 border-red-600 text-white';
                  textStateClass = 'text-red-950';
                } else {
                  cardStateClass = 'opacity-65 border-[#F0E6D8] bg-[#FAF6EF]/70';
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
                  <div
                    className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-mono font-extrabold text-sm border transition-colors ${badgeStateClass}`}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>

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

                  <AnimatePresence>
                    {showResult && isCorrect && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="shrink-0 w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center"
                      >
                        <Check className="w-4 h-4 text-emerald-700" />
                      </motion.div>
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="shrink-0 w-7 h-7 rounded-full bg-red-500/20 flex items-center justify-center"
                      >
                        <XCircle className="w-4 h-4 text-red-700" />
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
