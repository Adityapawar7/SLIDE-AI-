import { useState } from 'react';
import { Check, XCircle, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Slide, useSlideStore } from '@/store/slideStore';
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

  const question = slide.content[0] || 'Knowledge Check?';
  const options = slide.content.slice(1);
  const correctAnswer = slide.correctAnswer || 1;

  const handleOptionClick = (index: number) => {
    setSelectedOption(index + 1);
  };

  return (
    <div className="p-10 h-full flex flex-col items-center justify-center relative overflow-hidden text-center" style={fontStyle}>
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />
      
      <div className="z-10 w-full max-w-5xl flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.color} flex items-center justify-center text-white shadow-xl animate-bounce mb-2`}>
                <HelpCircle className="w-8 h-8" />
            </div>
            <EditableText
              as="h3"
              initialValue={slide.title || 'Interactive Quiz'}
              onSave={(val) => updateSlideTitle(slide.id, val)}
              className={`text-4xl md:text-5xl font-black tracking-tight ${theme.titleColor} drop-shadow-md`}
            />
        </div>

        <div className={`${selectedTemplate === 'aurora' ? 'glass-aurora' : selectedTemplate === 'royale' ? 'obsidian-card' : 'glass'} p-6 rounded-[2.5rem] border border-white/10 shadow-2xl w-full relative overflow-hidden group`}>
             <div className={`absolute left-0 top-0 w-2 h-full bg-gradient-to-b ${theme.color} opacity-40`} />
             <EditableText
               as="p"
               initialValue={question}
               onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
               className={`text-2xl md:text-3xl font-bold leading-relaxed mb-10 ${theme.bodyColor} text-center`}
             />

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map((option, i) => {
                    const isSelected = selectedOption === i + 1;
                    const isCorrect = i + 1 === correctAnswer;
                    const showResult = selectedOption !== null;
                    
                    let stateClass = 'border-white/5 hover:bg-white/10 hover:border-white/20';
                    if (showResult) {
                        if (isCorrect) stateClass = 'border-green-500/50 bg-green-500/10 text-green-400';
                        else if (isSelected) stateClass = 'border-red-500/50 bg-red-500/10 text-red-400';
                        else stateClass = 'opacity-50 border-white/5';
                    }

                    return (
                        <motion.button
                            key={i}
                            whileHover={!showResult ? { scale: 1.02 } : {}}
                            whileTap={!showResult ? { scale: 0.98 } : {}}
                            onClick={() => handleOptionClick(i)}
                            disabled={showResult}
                            className={`p-6 rounded-2xl border text-left flex items-center gap-4 transition-all duration-300 relative overflow-hidden group/opt ${stateClass}`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-lg border ${isSelected ? 'bg-white text-black' : 'border-white/20 text-white/60'}`}>
                                {String.fromCharCode(65 + i)}
                            </div>
                            <EditableText
                              as="span"
                              initialValue={option}
                              onSave={(val) => updateSlideContentItem(slide.id, i + 1, val)}
                              className={`text-lg font-medium w-full ${showResult && isCorrect ? 'text-green-400' : showResult && isSelected ? 'text-red-400' : theme.bodyColor}`}
                            />
                            
                            <AnimatePresence>
                                {showResult && isCorrect && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4">
                                        <Check className="w-6 h-6 text-green-500" />
                                    </motion.div>
                                )}
                                {showResult && isSelected && !isCorrect && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-4">
                                        <XCircle className="w-6 h-6 text-red-500" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    );
                })}
             </div>
        </div>

        {selectedOption !== null && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xl font-bold">
                {selectedOption === correctAnswer ? (
                    <span className="text-green-400 flex items-center gap-2 bg-green-500/10 px-6 py-2 rounded-full border border-green-500/20">
                        <Check className="w-5 h-5" /> Correct! Great job.
                    </span>
                ) : (
                    <span className="text-red-400 flex items-center gap-2 bg-red-500/10 px-6 py-2 rounded-full border border-red-500/20">
                        <XCircle className="w-5 h-5" /> That's not quite it. Keep learning!
                    </span>
                )}
            </motion.div>
        )}
      </div>
    </div>
  );
}
