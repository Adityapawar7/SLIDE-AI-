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
  Zap
} from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { SlideRenderer } from './SlideRenderer';
import { SlideWrapper } from './SlideWrapper';
import { Button } from './ui/button';
import { toast } from 'sonner';

export function PresenterMode() {
  const { 
    slides, 
    currentSlide, 
    setCurrentSlide, 
    setPresenterMode, 
    topic
  } = useSlideStore();
  
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(0);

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
    } else {
      toast.info("End of presentation");
    }
  }, [currentSlide, slides.length, setCurrentSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(currentSlide - 1);
    }
  }, [currentSlide, setCurrentSlide]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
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
      if (e.key === 'f') toggleFullscreen();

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

  // Unique 3D Animation Variants
  const slideVariants = {
    initial: (direction: number) => ({
      opacity: 0,
      rotateY: direction > 0 ? 45 : -45,
      scale: 0.9,
      z: -100,
      filter: 'blur(10px)'
    }),
    animate: {
      opacity: 1,
      rotateY: 0,
      scale: 1,
      z: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring' as any,
        stiffness: 100,
        damping: 20,
        duration: 0.8,
        opacity: { duration: 0.4 }
      }
    },
    exit: (direction: number) => ({
      opacity: 0,
      rotateY: direction > 0 ? -45 : 45,
      scale: 0.9,
      z: -100,
      filter: 'blur(10px)',
      transition: {
        duration: 0.5,
        opacity: { duration: 0.3 }
      }
    })
  };

  if (slides.length === 0) return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-[#050505] text-white flex flex-col overflow-hidden select-none font-sans"
      style={{ perspective: '3000px' }}
    >
      {/* Dynamic Ambient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-violet-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      {/* Top Navigation / Controls */}
      <div className="h-16 border-b border-white/5 bg-black/60 backdrop-blur-2xl flex items-center justify-between px-8 shrink-0 z-10 transition-all hover:bg-black/80">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.4)]">
               <Zap className="w-5 h-5 text-white" />
             </div>
             <div>
               <h2 className="font-extrabold tracking-tight text-base leading-tight uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">{topic}</h2>
               <p className="text-[9px] font-mono text-white/30 tracking-[0.2em] uppercase">Slide {currentSlide + 1} of {slides.length}</p>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 rounded-full px-4 py-1.5 border border-white/10 backdrop-blur-md">
             <div className="flex items-center gap-2 text-violet-400">
               <Clock className="w-3.5 h-3.5" />
               <span className="font-mono text-xs font-bold leading-none">{formatTime(elapsedTime)}</span>
             </div>
             <div className="h-4 w-px bg-white/10" />
             <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-white/10" onClick={() => setIsPaused(!isPaused)}>
               {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
             </Button>
          </div>

          <div className="h-6 w-px bg-white/10 mx-1" />

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 transition-colors" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            <Button 
              variant="destructive" 
              size="icon" 
              className="w-9 h-9 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.2)] transition-transform hover:scale-110 active:scale-95" 
              onClick={() => setPresenterMode(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden p-6 lg:p-12 relative items-center justify-center">
        {/* Main Presentation Window */}
        <div className="w-full h-full flex flex-col relative max-w-[1600px]">
           <div className="flex-1 relative flex items-center justify-center">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentSlide}
                  custom={direction}
                  variants={slideVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="w-full h-full shadow-[0_80px_150px_-30px_rgba(0,0,0,0.9)] rounded-[2.5rem] overflow-hidden relative group/slide border border-white/5"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <SlideWrapper>
                    <SlideRenderer slide={slides[currentSlide]} />
                  </SlideWrapper>
                  
                  {/* Subtle navigation overlays on hover */}
                  <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black/40 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer hover:bg-black/10" onClick={prevSlide}>
                    <ChevronLeft className="w-16 h-16 text-white/20 translate-x-[-10px] group-hover/slide:translate-x-0 transition-transform duration-500" />
                  </div>
                  <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black/40 to-transparent opacity-0 group-hover/slide:opacity-100 transition-all flex items-center justify-center cursor-pointer hover:bg-black/10" onClick={nextSlide}>
                    <ChevronRight className="w-16 h-16 text-white/20 translate-x-[10px] group-hover/slide:translate-x-0 transition-transform duration-500" />
                  </div>
                </motion.div>
              </AnimatePresence>
           </div>

           {/* Floating Bottom Control Bar */}
           <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 z-20">
              <div className="flex items-center gap-2 bg-black/60 backdrop-blur-3xl border border-white/10 p-2 rounded-2xl shadow-2xl opacity-0 hover:opacity-100 transition-opacity duration-300">
                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-xl hover:bg-white/10 text-white/40 hover:text-white" onClick={prevSlide} disabled={currentSlide === 0}>
                   <ChevronLeft className="w-6 h-6" />
                </Button>
                
                <div className="px-4 flex flex-col items-center">
                   <span className="text-[10px] font-mono font-bold text-violet-400 tracking-tighter">SLIDE</span>
                   <span className="text-xl font-black leading-none">{currentSlide + 1} <span className="text-white/20 text-xs">/ {slides.length}</span></span>
                </div>

                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-xl hover:bg-white/10 text-white/40 hover:text-white" onClick={nextSlide} disabled={currentSlide === slides.length - 1}>
                   <ChevronRight className="w-6 h-6" />
                </Button>
              </div>
           </div>

           {/* Minimal Progress Line at thin bottom */}
           <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[40%] h-1 bg-white/5 rounded-full overflow-hidden shrink-0">
             <motion.div 
               className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
               initial={{ width: 0 }}
               animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
               transition={{ duration: 0.8, ease: "circOut" }}
             />
           </div>
        </div>


      </div>
    </div>
  );
}
