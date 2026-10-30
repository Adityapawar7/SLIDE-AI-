import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Clock,
  Play,
  Pause,
  Mic,
  MicOff,
  FileText,
  Gauge,
  RotateCcw,
  Eye,
  Subtitles,
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { SlideRenderer } from './SlideRenderer';
import { SlideWrapper } from './SlideWrapper';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { Logo } from './Logo';

export function PresenterMode() {
  const {
    slides,
    currentSlide,
    setCurrentSlide,
    setPresenterMode,
    topic,
  } = useSlideStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(0);

  // Feature 6: Teleprompter & Presenter HUD state
  const [showHud, setShowHud] = useState(true);
  const [teleprompterPlaying, setTeleprompterPlaying] = useState(false);
  const [teleprompterSpeed, setTeleprompterSpeed] = useState<number>(1.5);
  const teleprompterRef = useRef<HTMLDivElement>(null);

  // Feature 6: Web Speech API Live Voice Captioning & Auto-Advance
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Timer logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!isPaused) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPaused, startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const nextSlide = useCallback(() => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide(currentSlide + 1);
      if (teleprompterRef.current) {
        teleprompterRef.current.scrollTop = 0;
      }
    } else {
      toast.info('End of presentation');
    }
  }, [currentSlide, slides.length, setCurrentSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(currentSlide - 1);
      if (teleprompterRef.current) {
        teleprompterRef.current.scrollTop = 0;
      }
    }
  }, [currentSlide, setCurrentSlide]);

  // Auto-scrolling teleprompter effect
  useEffect(() => {
    if (!teleprompterPlaying) return;
    const interval = setInterval(() => {
      if (teleprompterRef.current) {
        teleprompterRef.current.scrollTop += teleprompterSpeed;
      }
    }, 50);
    return () => clearInterval(interval);
  }, [teleprompterPlaying, teleprompterSpeed]);

  // Web Speech API live captioning & voice trigger ("next slide" / "previous slide")
  const toggleVoiceCaptioning = useCallback(() => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      toast.error('Web Speech API is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      setLiveTranscript('');
      toast.info('Live voice captioning stopped.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcriptPiece;
          } else {
            interim += transcriptPiece;
          }
        }
        const combined = (finalChunk || interim).trim();
        if (combined) {
          setLiveTranscript(combined);
          const lower = combined.toLowerCase();
          if (
            lower.includes('next slide') ||
            lower.includes('move forward') ||
            lower.includes('advance slide')
          ) {
            nextSlide();
            toast.success('Voice command: Advancing to next slide');
          } else if (lower.includes('previous slide') || lower.includes('go back')) {
            prevSlide();
            toast.success('Voice command: Returning to previous slide');
          }
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
      toast.success(
        'Voice Captioning active! Say "Next slide" at any time to hands-free advance.'
      );
    } catch {
      toast.error('Could not start microphone recognition.');
    }
  }, [isListening, nextSlide, prevSlide]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => {
        toast.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') nextSlide();
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') prevSlide();
      if (e.key === 'Escape') setPresenterMode(false);
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
      if (e.key === 't' || e.key === 'T') setShowHud((prev) => !prev);
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [nextSlide, prevSlide, setPresenterMode, toggleFullscreen]);

  const slideVariants = {
    initial: (dir: number) => ({
      opacity: 0,
      rotateY: dir > 0 ? 35 : -35,
      scale: 0.92,
      z: -80,
      filter: 'blur(8px)',
    }),
    animate: {
      opacity: 1,
      rotateY: 0,
      scale: 1,
      z: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring' as any,
        stiffness: 110,
        damping: 20,
        duration: 0.7,
        opacity: { duration: 0.35 },
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      rotateY: dir > 0 ? -35 : 35,
      scale: 0.92,
      z: -80,
      filter: 'blur(8px)',
      transition: {
        duration: 0.4,
        opacity: { duration: 0.25 },
      },
    }),
  };

  if (slides.length === 0) return null;

  const activeSlideObj = slides[currentSlide];
  const upcomingSlideObj =
    currentSlide < slides.length - 1 ? slides[currentSlide + 1] : null;
  const activeNotes =
    activeSlideObj?.speakerNotes ||
    ` Walk the audience through "${activeSlideObj?.title}". Emphasize the strategic implications, key metrics, and execution takeaways on this slide before transitioning to ${
      upcomingSlideObj ? `"${upcomingSlideObj.title}"` : 'final Q&A'
    }.`;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-[#0B0F19] text-white flex flex-col overflow-hidden select-none font-sans"
      style={{ perspective: '3000px' }}
    >
      {/* Top Navigation / Presenter Controls */}
      <div className="h-16 border-b border-white/10 bg-black/70 backdrop-blur-2xl flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <Logo size="md" />
          <div>
            <h2 className="font-bold tracking-tight text-sm sm:text-base leading-tight text-white truncate max-w-[220px] sm:max-w-[420px]">
              {topic}
            </h2>
            <p className="text-[10px] font-mono text-white/50 tracking-wider uppercase">
              Slide {currentSlide + 1} of {slides.length} · Voice & Teleprompter Studio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Elapsed Timer Pill */}
          <div className="flex items-center gap-2 bg-white/5 rounded-full px-3.5 py-1.5 border border-white/10">
            <Clock className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span className="font-mono text-xs font-bold leading-none">
              {formatTime(elapsedTime)}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              title={isPaused ? 'Resume Timer' : 'Pause Timer'}
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setStartTime(Date.now());
                setElapsedTime(0);
              }}
              className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Voice Captioning & Hands-Free Trigger */}
          <button
            type="button"
            onClick={toggleVoiceCaptioning}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              isListening
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
            }`}
            title='Toggle Live Voice Captions & "Next Slide" Voice Trigger'
          >
            {isListening ? (
              <>
                <Mic className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span className="hidden md:inline">Voice Active</span>
              </>
            ) : (
              <>
                <MicOff className="w-3.5 h-3.5 text-white/60" />
                <span className="hidden md:inline">Voice Control</span>
              </>
            )}
          </button>

          {/* Toggle Teleprompter & HUD */}
          <button
            type="button"
            onClick={() => setShowHud(!showHud)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
              showHud
                ? 'bg-[#2563EB] border-blue-400 text-white'
                : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
            }`}
            title="Toggle Teleprompter & Next Slide HUD (T)"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Teleprompter HUD</span>
          </button>

          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 rounded-full border border-white/10 bg-white/5 hover:bg-white/10"
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="destructive"
            size="icon"
            className="w-9 h-9 rounded-full"
            onClick={() => setPresenterMode(false)}
            title="Exit Presenter Mode (Esc)"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Split Stage: Presentation Canvas + Optional Teleprompter Side/Bottom HUD */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-4 lg:p-8 gap-6 relative items-center justify-center">
        {/* Primary Slide Stage */}
        <div className="flex-1 w-full h-full flex flex-col relative items-center justify-center">
          <div className="w-full h-full max-w-[1440px] flex items-center justify-center relative">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlide}
                custom={direction}
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full aspect-video max-h-full shadow-[0_50px_120px_rgba(0,0,0,0.85)] rounded-3xl overflow-hidden relative group/slide border border-white/10 bg-white"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <SlideWrapper>
                  <SlideRenderer slide={activeSlideObj} />
                </SlideWrapper>

                {/* Hover Navigation Zones */}
                <div
                  className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/30 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer"
                  onClick={prevSlide}
                >
                  <ChevronLeft className="w-12 h-12 text-white/70" />
                </div>
                <div
                  className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black/30 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer"
                  onClick={nextSlide}
                >
                  <ChevronRight className="w-12 h-12 text-white/70" />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Live Voice Captions Overlay Bar */}
          {isListening && (
            <div className="mt-4 px-5 py-2.5 rounded-2xl bg-black/80 border border-emerald-500/30 backdrop-blur-xl flex items-center gap-3 max-w-2xl">
              <Subtitles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm text-white font-medium">
                {liveTranscript || 'Listening to presenter voice... (Say "Next slide" to advance)'}
              </span>
            </div>
          )}
        </div>

        {/* Teleprompter & Next Slide Preview HUD Panel */}
        {showHud && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className="w-full lg:w-96 h-64 lg:h-full bg-[#111827]/95 border border-white/10 rounded-3xl p-5 flex flex-col justify-between gap-4 shrink-0 backdrop-blur-2xl shadow-2xl"
          >
            {/* Teleprompter Controls */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#3B82F6]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  Auto-Scroll Teleprompter
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTeleprompterPlaying(!teleprompterPlaying)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                    teleprompterPlaying
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/10 text-white/80 hover:bg-white/15'
                  }`}
                >
                  {teleprompterPlaying ? (
                    <>
                      <Pause className="w-3 h-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" /> Scroll
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTeleprompterSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2.5 : 1))
                  }
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-mono text-white/80 flex items-center gap-1 cursor-pointer"
                  title="Teleprompter Scroll Speed"
                >
                  <Gauge className="w-3 h-3 text-[#3B82F6]" />
                  <span>{teleprompterSpeed}x</span>
                </button>
              </div>
            </div>

            {/* Speaker Notes Scrollable Teleprompter Box */}
            <div
              ref={teleprompterRef}
              className="flex-1 overflow-y-auto pr-2 space-y-3 text-base sm:text-lg leading-relaxed font-medium text-white/90 scroll-smooth"
            >
              <div className="text-xs font-mono uppercase tracking-wider text-blue-400">
                Slide {currentSlide + 1}: {activeSlideObj?.title}
              </div>
              <p className="whitespace-pre-line">{activeNotes}</p>
            </div>

            {/* Upcoming Next Slide Preview */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/50">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  Up Next
                </span>
                <span>
                  {upcomingSlideObj
                    ? `Slide ${currentSlide + 2} of ${slides.length}`
                    : 'Final Slide'}
                </span>
              </div>

              {upcomingSlideObj ? (
                <div
                  onClick={nextSlide}
                  className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {upcomingSlideObj.title}
                    </div>
                    <div className="text-[11px] text-white/60 truncate mt-0.5">
                      {Array.isArray(upcomingSlideObj.content) &&
                      typeof upcomingSlideObj.content[0] === 'string'
                        ? upcomingSlideObj.content[0]
                        : `Layout: ${upcomingSlideObj.type}`}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/50 shrink-0" />
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-white/50 text-center">
                  End of Presentation Deck
                </div>
              )}

              {/* Prev / Next Quick Bar */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-30 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  className="py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-30 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Next Slide <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </div>
    </div>
  );
}
