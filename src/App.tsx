import { useState, lazy, Suspense, useRef } from 'react';
import { generatePresentation, refineSpeakerNotes, rewriteSlideContent } from './api/generate';
import {
  Sparkles,
  Wand2,
  FileText,
  Download,
  Zap,
  Clock,
  ChevronRight,
  Check,
  Loader2,
  Layout,
  BarChart3,
  Quote,
  Play,
  Share2,
  Trash2,
  User,
  X,
  Plus,
  Layers,
  Image,
  ListChecks,
  PanelTop,
  Columns,
  RefreshCw,
  ChevronDown,
  Twitter,
  Linkedin,
  MessageCircle,
  QrCode,
  Copy,
  ArrowLeft
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { ThemeSwitcher } from './components/ThemeSwitcher';
// import { AIImage } from '@/components/AIImage'; // Unused here, handled by SlideRenderer
import { useSlideStore, type Slide as StoreSlide } from './store/slideStore';
import { SlideRenderer } from './components/SlideRenderer';

// Lazy-loaded views (only fetched when navigated to)
const Dashboard = lazy(() => import('./components/Dashboard').then(m => ({ default: m.Dashboard })));
const Profile = lazy(() => import('./components/Profile').then(m => ({ default: m.Profile })));
const Pricing = lazy(() => import('./components/Pricing').then(m => ({ default: m.Pricing })));
const SignIn = lazy(() => import('./components/SignIn').then(m => ({ default: m.SignIn })));
const PresenterMode = lazy(() => import('./components/PresenterMode').then(m => ({ default: m.PresenterMode })));
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

import { SlideWrapper } from './components/SlideWrapper';
import { SortableThumbnail } from './components/SortableThumbnail';
import { MobileNav } from './components/MobileNav';
import { templates } from './constants';
import { LandingPage } from './components/LandingPage';
import { GeneratorSection } from './components/GeneratorSection';

const LazyFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      <span className="text-sm text-muted-foreground font-medium">Loading...</span>
    </div>
  </div>
);

function App() {
  const {
    view,
    setView,
    user,
    setUser,
    slides,
    currentSlide,
    topic,
    description,
    selectedTemplate,
    setSlides,
    setCurrentSlide,
    setTopic,
    setDescription,
    setSelectedTemplate,
    moveSlide,
    reset,
    savePresentation,
    currentPresentationId,
    isPresenterMode,
    setPresenterMode,
    updateSlideType,
    updateSlideTitle,
    updateSlideContent,
    addSlide,
    deleteSlide,
    duplicateSlide
  } = useSlideStore();

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportProgress, setPdfExportProgress] = useState({ current: 0, total: 0 });
  const [exportingSlide, setExportingSlide] = useState<StoreSlide | null>(null);
  const pdfStageRef = useRef<HTMLDivElement>(null);

  // Animation variants for enhanced transitions
  const slideVariants = {
    enter: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? 100 : -100,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? -100 : 100,
      opacity: 0,
      scale: 1.05,
    }),
  };

  const buttonHoverVariants = {
    hover: { scale: 1.05, boxShadow: "0 10px 30px rgba(0, 74, 198, 0.3)" },
    tap: { scale: 0.95 },
  };

  const glowPulseVariants = {
    initial: { boxShadow: "0 0 20px rgba(0, 74, 198, 0.3)" },
    animate: {
      boxShadow: [
        "0 0 20px rgba(0, 74, 198, 0.3)",
        "0 0 40px rgba(0, 74, 198, 0.5)",
        "0 0 20px rgba(0, 74, 198, 0.3)"
      ]
    },
  };

  const handleSlideChange = (newIndex: number) => {
    const direction = newIndex > currentSlide ? 'right' : 'left';
    setSlideDirection(direction);
    setCurrentSlide(newIndex);
  };


  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const scrollToGenerator = () => {
    setView('landing');
    setTimeout(() => {
      const element = document.getElementById('generator-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleCreatePrompt = () => {
    if (user) {
      scrollToGenerator();
    } else {
      setIsSignInOpen(true);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = slides.findIndex((s) => s.id === active.id);
      const newIndex = slides.findIndex((s) => s.id === over.id);
      moveSlide(oldIndex, newIndex);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a presentation topic');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setView('landing');

    // Real progress simulation
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 5;
      });
    }, 500);

    try {
      const generatedSlides = await generatePresentation(topic, description, selectedTemplate);
      clearInterval(progressInterval);
      setGenerationProgress(100);
      setSlides(generatedSlides);
      setView('editor'); // Switch to editor view
      setCurrentSlide(0);
      savePresentation(); // Save for the first time
      toast.success(`Presentation generated with ${generatedSlides.length} slides!`);
    } catch (error) {
      clearInterval(progressInterval);
      setGenerationProgress(0);
      toast.error('Failed to generate presentation. Please check your API key and try again.');
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (slides.length === 0) return;
    setIsGenerating(true);
    toast.info('Preparing your presentation for download...');
    try {
      const { exportPresentationToPptx } = await import('./lib/exportPptx');
      await exportPresentationToPptx(slides, topic, selectedTemplate);
      toast.success('Presentation downloaded successfully!');
    } catch (error) {
       console.error(error);
       toast.error('Failed to generate PPTX. Please try again.');
    } finally {
       setIsGenerating(false);
    }
  };

  const handleExportPdf = async () => {
    if (slides.length === 0) {
      toast.error('No slides to export');
      return;
    }
    setIsExportingPdf(true);
    setPdfExportProgress({ current: 1, total: slides.length });
    toast.info('Preparing PDF export...');
    try {
      const { exportPresentationToPdf } = await import('./lib/exportPdf');
      await exportPresentationToPdf(
        slides,
        topic,
        selectedTemplate,
        (progress) => {
          setPdfExportProgress(progress);
        },
        async (slide) => {
          setExportingSlide(slide);
          // Wait for DOM to render the slide layout and images
          await new Promise((resolve) => setTimeout(resolve, 300));
          return pdfStageRef.current;
        }
      );
      toast.success('Presentation exported as PDF successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to export PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
      setExportingSlide(null);
    }
  };

  const handleRefineScript = async () => {
    const current = slides[currentSlide];
    if (!current) return;

    setIsGenerating(true);
    toast.info('AI is refining your script...');
    
    try {
      const refined = await refineSpeakerNotes(current.speakerNotes || '', current.title, topic);
      const newSlides = [...slides];
      newSlides[currentSlide] = { ...current, speakerNotes: refined };
      setSlides(newSlides);
      toast.success('Script refined successfully!');
    } catch (error) {
      toast.error('Failed to refine script.');
    } finally {
      setIsGenerating(false);
    }
  };


  const handleShare = (id?: string) => {
    const targetId = typeof id === 'string' ? id : (currentPresentationId || 'new');
    const url = `${window.location.origin}${window.location.pathname}?id=${targetId}`;
    setShareUrl(url);
    setIsShareModalOpen(true);
    navigator.clipboard.writeText(url);
    toast.success('Share link copied to clipboard!');
  };

  const resetGenerator = () => {
    reset();
    setView('landing');
  };

  const handleSignIn = (userData: { name: string; email: string }) => {
    setUser(userData);
    setIsSignInOpen(false);
    toast.success(`Welcome back, ${userData.name}!`);
  };

  const renderSlideContent = (slide: StoreSlide) => {
    return <SlideRenderer slide={slide} />;
  };

  if (isSignInOpen) {
    return <Suspense fallback={<LazyFallback />}><SignIn onBack={() => setIsSignInOpen(false)} onSignIn={handleSignIn} /></Suspense>;
  }

  if (view === 'dashboard' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-gradient-to-br from-background via-surface to-surface-container-lowest relative overflow-hidden font-sans">
          <Dashboard onShare={handleShare} />
          <MobileNav view={view} setView={setView} />
          {isShareModalOpen && <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} url={shareUrl} />}
          <Toaster />
        </div>
      </Suspense>
    );
  }

  if (view === 'profile' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-gradient-to-br from-background via-surface to-surface-container-lowest relative overflow-hidden font-sans">
          <Profile onBack={() => setView('dashboard')} />
          <MobileNav view={view} setView={setView} />
          <Toaster />
        </div>
      </Suspense>
    );
  }

  if (view === 'editor') {
    return (
      <div className="min-h-screen bg-surface overflow-hidden flex flex-col pt-20 font-sans">
        
        {/* Editorial Navigation Bar */}
        <div className="fixed top-0 left-0 right-0 h-20 bg-white/70 backdrop-blur-xl z-[60] flex items-center justify-between px-8 border-b border-on-surface/5">
          <div className="flex items-center gap-6">
             <button 
               onClick={resetGenerator}
               className="w-10 h-10 rounded-xl bg-on-surface/5 flex items-center justify-center hover:bg-on-surface/10 transition-colors text-on-surface/40 hover:text-primary"
             >
               <ArrowLeft className="w-5 h-5" />
             </button>
             <div className="flex flex-col">
                <div className="flex items-center gap-2">
                   <Layout className="w-4 h-4 text-primary opacity-40" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/30">Active Projection</span>
                </div>
                <span className="text-lg font-bold text-on-surface tracking-tight truncate max-w-[300px]">{topic || 'Synthesis Nexus'}</span>
             </div>
          </div>

          <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  setPresenterMode(true);
                  if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  }
                }}
                className="h-12 px-6 rounded-2xl bg-white border border-on-surface/5 text-[10px] font-black uppercase tracking-[0.2em] hover:text-primary transition-all hover:scale-[1.02] flex items-center gap-2 group shadow-sm"
              >
                <Play className="w-4 h-4 text-primary transition-transform group-hover:scale-110" />
                Present
              </button>
              
              <div className="h-8 w-px bg-on-surface/5 mx-2" />
              
              <ThemeSwitcher />
              
              <button 
                onClick={handleExportPdf}
                disabled={isExportingPdf || isGenerating}
                className="h-12 px-5 rounded-2xl bg-white border border-on-surface/10 text-on-surface text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all hover:scale-[1.02] hover:border-rose-400 hover:text-rose-600 active:scale-[0.98] shadow-sm disabled:opacity-50"
                title="Export presentation as PDF (jsPDF)"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                ) : (
                  <FileText className="w-4 h-4 text-rose-500" />
                )}
                Export PDF
              </button>

              <button 
                onClick={handleDownload} 
                disabled={isGenerating || isExportingPdf}
                className="signature-glow text-white h-12 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                title="Export presentation as PowerPoint PPTX"
              >
                <Download className="w-4 h-4" />
                Export PPTX
              </button>
          </div>
        </div>
        
        {isPresenterMode && <Suspense fallback={<LazyFallback />}><PresenterMode /></Suspense>}
        
        <div className="flex flex-1 overflow-hidden">
          {/* Editor Content Area */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
             <div className="max-w-4xl w-full space-y-6">
                
                {/* === EDITOR TOOLBAR === */}
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between gap-4 p-4 no-line-card bg-surface-container-low border border-white shadow-xl mb-8"
                >
                  {/* Left: Slide Management */}
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => addSlide(currentSlide)}
                      className="h-10 px-4 text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/40 hover:text-primary hover:bg-white transition-all rounded-xl flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                    <button 
                      onClick={() => duplicateSlide(currentSlide)}
                      className="h-10 px-4 text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/40 hover:text-primary hover:bg-white transition-all rounded-xl flex items-center gap-2"
                    >
                      <Copy className="w-4 h-4" /> Duplicate
                    </button>
                    <button 
                      onClick={() => { deleteSlide(currentSlide); toast.success('Synthesis node removed'); }}
                      disabled={slides.length <= 1}
                      className="h-10 px-4 text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/20 hover:text-red-500 hover:bg-white transition-all rounded-xl flex items-center gap-2 disabled:opacity-20"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>

                    <div className="w-px h-6 bg-on-surface/5 mx-2" />

                    {/* Layout / Type Selector */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="h-10 px-5 text-[9px] font-black uppercase tracking-[0.2em] bg-white border border-on-surface/5 hover:border-primary/20 transition-all rounded-xl flex items-center gap-3 shadow-sm">
                          <Layers className="w-4 h-4 text-primary opacity-40" />
                          <span className="capitalize">{slides[currentSlide]?.type || 'Content'}</span>
                          <ChevronDown className="w-3 h-3 opacity-20" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-64 bg-white border border-on-surface/10 rounded-2xl p-2 shadow-2xl">
                        <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/20 px-4 py-3">Architectural Layout</DropdownMenuLabel>
                        {[
                          { type: 'title' as const, icon: <PanelTop className="w-4 h-4" />, label: 'Title Slide' },
                          { type: 'bullet' as const, icon: <ListChecks className="w-4 h-4" />, label: 'Bullet Points' },
                          { type: 'content' as const, icon: <Layout className="w-4 h-4" />, label: 'Content Cards' },
                          { type: 'image' as const, icon: <Image className="w-4 h-4" />, label: 'Image + Text' },
                          { type: 'chart' as const, icon: <BarChart3 className="w-4 h-4" />, label: 'Chart / Data' },
                          { type: 'process' as const, icon: <RefreshCw className="w-4 h-4" />, label: 'Process Flow' },
                          { type: 'timeline' as const, icon: <Clock className="w-4 h-4" />, label: 'Timeline' },
                          { type: 'comparison' as const, icon: <Columns className="w-4 h-4" />, label: 'Comparison' },
                          { type: 'perspective' as const, icon: <Sparkles className="w-4 h-4" />, label: '3D Perspective' },
                          { type: 'quiz' as const, icon: <Zap className="w-4 h-4" />, label: 'Interactive Quiz' },
                          { type: 'conclusion' as const, icon: <Check className="w-4 h-4" />, label: 'Conclusion' },
                        ].map(item => (
                          <DropdownMenuItem 
                            key={item.type}
                            className={`cursor-pointer gap-4 px-4 py-3 rounded-xl mb-1 text-[11px] font-bold uppercase tracking-widest ${
                              slides[currentSlide]?.type === item.type 
                                ? 'bg-primary/5 text-primary' 
                                : 'text-on-surface/60 hover:bg-on-surface/5'
                            }`}
                            onClick={() => {
                              const slide = slides[currentSlide];
                              if (slide) {
                                updateSlideType(slide.id, item.type);
                                toast.success(`Layout transitioned to ${item.label}`);
                              }
                            }}
                          >
                            <span className="opacity-40">{item.icon}</span>
                            {item.label}
                            {slides[currentSlide]?.type === item.type && <Check className="w-4 h-4 ml-auto" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Right: AI Magic Rewrite with enhanced animations */}
                  <motion.button
                    disabled={isGenerating || !slides[currentSlide]}
                    onClick={async () => {
                      const slide = slides[currentSlide];
                      if (!slide) return;
                      setIsGenerating(true);
                      toast.info('✨ Synthesis in progress...');
                      try {
                        const result = await rewriteSlideContent(
                          slide.content, slide.title, slide.type, topic
                        );
                        updateSlideTitle(slide.id, result.title);
                        updateSlideContent(slide.id, result.content);
                        savePresentation();
                        toast.success('Slide synthesized successfully');
                      } catch {
                        toast.error('Synthesis failed');
                      } finally {
                        setIsGenerating(false);
                      }
                    }}
                    className="h-12 px-8 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] bg-gradient-to-r from-[#004ac6] to-violet-600 text-white relative overflow-hidden group/rewrite flex items-center gap-3 disabled:opacity-40 disabled:grayscale"
                    variants={buttonHoverVariants}
                    whileHover="hover"
                    whileTap="tap"
                    animate={isGenerating ? "animate" : "initial"}
                  >
                    {/* Animated background effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-primary/20 to-violet-500/20"
                      initial={{ x: '-100%' }}
                      animate={{ x: isGenerating ? '100%' : '-100%' }}
                      transition={{
                        duration: isGenerating ? 1.5 : 0,
                        repeat: isGenerating ? Infinity : 0,
                        ease: "linear"
                      }}
                    />
                    
                    {/* Glow effect */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl"
                      variants={glowPulseVariants}
                      animate="animate"
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: "reverse"
                      }}
                    />
                    
                    {isGenerating ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Loader2 className="w-5 h-5" />
                        </motion.div>
                        <span className="relative">Processing...</span>
                      </>
                    ) : (
                      <>
                        <motion.div
                          whileHover={{ rotate: 15 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Wand2 className="w-5 h-5" />
                        </motion.div>
                        <span className="relative">Nucleus Rewrite</span>
                      </>
                    )}
                    
                    {/* Particle effect on hover */}
                    <div className="absolute inset-0 overflow-hidden opacity-0 group-hover/rewrite:opacity-100 transition-opacity">
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1 h-1 bg-white rounded-full"
                          initial={{ y: 10, x: i * 10, opacity: 0 }}
                          whileHover={{
                            y: -20,
                            opacity: [0, 1, 0],
                            transition: {
                              duration: 0.8,
                              delay: i * 0.1,
                              repeat: Infinity
                            }
                          }}
                        />
                      ))}
                    </div>
                  </motion.button>
                </motion.div>

                <div id="slide-preview-container" className="relative aspect-video bg-gradient-to-br from-white to-surface/30 rounded-[2.5rem] overflow-hidden border border-on-surface/10 group/preview shadow-[0_40px_100px_rgba(0,0,0,0.05)] backdrop-blur-sm">
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={slides[currentSlide]?.id || 'empty'}
                      custom={slideDirection}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1] as any,
                        opacity: { duration: 0.2 }
                      }}
                      className="w-full h-full"
                    >
                      {slides.length > 0 && currentSlide >= 0 && currentSlide < slides.length && slides[currentSlide] && (
                        <SlideWrapper>
                          {renderSlideContent(slides[currentSlide])}
                        </SlideWrapper>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Slide navigation with enhanced animations */}
                  <div className="absolute inset-0 flex items-center justify-between px-8 opacity-0 group-hover/preview:opacity-100 transition-all duration-300 pointer-events-none">
                    <motion.button
                      whileHover={{ scale: 1.15, rotate: -5 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white to-white/80 border border-white/20 shadow-[0_20px_60px_rgba(0,74,198,0.2)] backdrop-blur-xl pointer-events-auto transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center text-on-surface/60 hover:text-primary group/nav"
                      onClick={() => handleSlideChange(Math.max(0, currentSlide - 1))}
                      disabled={currentSlide === 0}
                    >
                      <ChevronRight className="w-8 h-8 rotate-180 group-hover/nav:scale-110 transition-transform" />
                      <motion.div
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover/nav:opacity-100 transition-opacity"
                        initial={false}
                      />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white to-white/80 border border-white/20 shadow-[0_20px_60px_rgba(0,74,198,0.2)] backdrop-blur-xl pointer-events-auto transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center text-on-surface/60 hover:text-primary group/nav"
                      onClick={() => handleSlideChange(Math.min(slides.length - 1, currentSlide + 1))}
                      disabled={currentSlide === slides.length - 1}
                    >
                      <ChevronRight className="w-8 h-8 group-hover/nav:scale-110 transition-transform" />
                      <motion.div
                        className="absolute inset-0 rounded-2xl bg-gradient-to-l from-primary/5 to-transparent opacity-0 group-hover/nav:opacity-100 transition-opacity"
                        initial={false}
                      />
                    </motion.button>
                  </div>

                  {/* Enhanced slide counter badge */}
                  <motion.div
                    className="absolute bottom-6 left-6 bg-gradient-to-r from-white/95 to-white/85 border border-white/20 px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-primary shadow-[0_10px_30px_rgba(0,74,198,0.15)] backdrop-blur-xl pointer-events-none flex items-center gap-3"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <motion.div
                      className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-violet-500"
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.7, 1, 0.7]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                    <span className="text-xs">Active Node {currentSlide + 1} of {slides.length}</span>
                    <motion.div
                      className="w-16 h-1 bg-white/30 rounded-full overflow-hidden"
                      initial={{ width: 0 }}
                      animate={{ width: 16 }}
                      transition={{ delay: 0.5 }}
                    >
                      <motion.div
                        className="h-full bg-gradient-to-r from-primary to-violet-500"
                        initial={{ x: '-100%' }}
                        animate={{ x: '0%' }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      />
                    </motion.div>
                  </motion.div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button 
                    onClick={() => setShowNotes(!showNotes)}
                    className={`h-10 px-5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${showNotes ? 'bg-primary text-white shadow-lg' : 'bg-white border border-on-surface/5 text-on-surface/40 hover:text-primary'}`}
                  >
                    <FileText className="w-4 h-4" /> Script Notes
                  </button>
                  <button 
                    onClick={() => handleShare()}
                    className="h-10 px-5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] bg-white border border-on-surface/5 text-on-surface/40 hover:text-primary transition-all flex items-center gap-2"
                  >
                    <Share2 className="w-4 h-4" /> Broadcast
                  </button>
                </div>

                {showNotes && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "circOut" }}
                    className="relative mt-8 group"
                  >
                    <div className="no-line-card bg-surface-container-low border border-white p-10 shadow-2xl overflow-hidden">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/20">
                           <FileText className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                           <h4 className="font-black text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Synthesis Insights</h4>
                           <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                              <span className="text-[9px] font-black text-on-surface/30 uppercase tracking-widest leading-none">Neural Scripting Engine</span>
                           </div>
                        </div>
                      </div>

                      <div className="relative">
                        <Quote className="absolute -top-3 -left-3 w-10 h-10 text-primary/10" />
                        <Textarea
                          value={slides[currentSlide]?.speakerNotes || ''}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                            const newSlides = [...slides];
                            newSlides[currentSlide] = {
                              ...newSlides[currentSlide],
                              speakerNotes: e.target.value
                            };
                            setSlides(newSlides);
                          }}
                          placeholder="Initialize speaker synthesis..."
                          className="w-full min-h-[160px] bg-white border border-on-surface/5 rounded-[1.5rem] text-lg leading-relaxed text-on-surface/80 font-medium italic tracking-tight p-8 focus-visible:ring-1 focus-visible:ring-primary/20 focus-visible:ring-offset-0 resize-none shadow-sm"
                        />
                      </div>

                      <div className="mt-8 pt-8 border-t border-on-surface/5 flex items-center justify-between">
                         <div className="flex -space-x-3">
                            {[1,2,3].map(i => (
                              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-surface flex items-center justify-center overflow-hidden">
                                <User className="w-4 h-4 text-on-surface/20" />
                              </div>
                            ))}
                         </div>
                         <div className="flex items-center gap-3">
                           <button 
                             onClick={() => {
                               navigator.clipboard.writeText(slides[currentSlide]?.speakerNotes || '');
                               toast.success('Script copied to clipboard!');
                             }}
                             className="h-10 px-5 text-[9px] font-black uppercase tracking-[0.2em] text-on-surface/30 hover:text-primary transition-all flex items-center gap-2 bg-on-surface/5 rounded-xl"
                           >
                             <Copy className="w-4 h-4" /> Copy Protocol
                           </button>
                           <button 
                             onClick={handleRefineScript}
                             disabled={isGenerating}
                             className="h-10 px-5 text-[9px] font-black uppercase tracking-[0.2em] text-white bg-primary signature-glow transition-all rounded-xl flex items-center gap-2 hover:scale-[1.05] disabled:opacity-40"
                           >
                             Refine Script <Sparkles className="w-3.5 h-3.5" />
                           </button>
                         </div>
                      </div>
                    </div>
                  </motion.div>
                )}
             </div>
          </div>

          {/* Sidebar / Thumbnails */}
          <div className="w-80 border-l border-on-surface/5 bg-surface flex flex-col p-6 overflow-y-auto relative z-10">
             <div className="flex items-center justify-between mb-8 px-2">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface/40">Architectural Nodes</span>
                <span className="text-[9px] font-black text-primary bg-primary/5 px-3 py-1 rounded-full border border-primary/10 tracking-widest">{slides.length} NODES</span>
             </div>
             <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={slides.map(s => s.id)} strategy={verticalListSortingStrategy}>
                   <div className="flex flex-col gap-4">
                      {slides.map((slide, index) => (
                        <SortableThumbnail
                          key={slide.id}
                          slide={slide}
                          index={index}
                          isActive={currentSlide === index}
                          onClick={() => setCurrentSlide(index)}
                        />
                      ))}
                   </div>
                </SortableContext>
             </DndContext>
          </div>
        </div>
        {/* Offscreen / Background Stage for PDF Rendering */}
        {isExportingPdf && exportingSlide && (
          <div
            ref={pdfStageRef}
            style={{
              position: 'fixed',
              left: 0,
              top: 0,
              width: '1200px',
              height: '675px',
              zIndex: 9998,
              overflow: 'hidden',
              backgroundColor: '#000000',
            }}
          >
            <div style={{ width: '1200px', height: '675px', position: 'relative' }}>
              <SlideRenderer slide={exportingSlide} />
            </div>
          </div>
        )}

        {/* PDF Export Progress Modal */}
        {isExportingPdf && (
          <div className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white">
            <div className="max-w-md w-full p-8 rounded-3xl bg-zinc-900 border border-white/10 shadow-2xl flex flex-col items-center text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-500/10">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">Exporting Presentation to PDF</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Rendering slide {pdfExportProgress.current} of {pdfExportProgress.total} with jsPDF
                </p>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden p-0.5 border border-white/5">
                <div
                  className="bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(pdfExportProgress.current / Math.max(1, pdfExportProgress.total)) * 100}%`,
                  }}
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                <span>Generating widescreen 16:9 pages...</span>
              </div>
            </div>
          </div>
        )}

        <MobileNav view={view} setView={setView} />
        {isShareModalOpen && <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} url={shareUrl} />}
        <Toaster />
      </div>
    );
  }

  if (view === 'pricing') {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-[#F6F3EE] text-[#14130F] relative font-sans">
          <Pricing onBack={() => setView('landing')} onSignUp={() => setIsSignInOpen(true)} />
          <MobileNav view={view} setView={setView} />
          <Toaster />
        </div>
      </Suspense>
    );
  }

  // Default Landing View
  return (
    <div className="min-h-screen bg-[#F6F3EE] text-[#14130F] font-sans relative">
      <LandingPage 
        onGetStarted={handleCreatePrompt} 
        onSignIn={() => setIsSignInOpen(true)}
        user={user}
        setView={setView}
        selectedTemplate={selectedTemplate}
        setSelectedTemplate={setSelectedTemplate}
        templates={templates}
      >
        <GeneratorSection 
          topic={topic}
          setTopic={setTopic}
          description={description}
          setDescription={setDescription}
          selectedTemplate={selectedTemplate}
          setSelectedTemplate={setSelectedTemplate}
          templates={templates}
          handleGenerate={handleGenerate}
          isGenerating={isGenerating}
          generationProgress={generationProgress}
        />
      </LandingPage>

      {/* Global Overlays & Modals */}
      {isShareModalOpen && (
        <ShareModal 
          isOpen={isShareModalOpen} 
          onClose={() => setIsShareModalOpen(false)} 
          url={shareUrl} 
        />
      )}
      
      <MobileNav view={view} setView={setView} />
      <Toaster />
    </div>
  );
}

// Fixed ShareModal outside of App
function ShareModal({ isOpen, onClose, url }: { isOpen: boolean; onClose: () => void; url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('System link copied');
  };

  const shareLinks = [
    { 
      icon: <Twitter className="w-5 h-5 text-[#1DA1F2]" />, 
      label: 'Twitter', 
      color: 'bg-[#1DA1F2]/5', 
      href: `https://twitter.com/intent/tweet?text=Synthesized with SlideAI&url=${encodeURIComponent(url)}` 
    },
    { 
      icon: <Linkedin className="w-5 h-5 text-[#0077B5]" />, 
      label: 'LinkedIn', 
      color: 'bg-[#0077B5]/5', 
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` 
    },
    { 
      icon: <MessageCircle className="w-5 h-5 text-[#25D366]" />, 
      label: 'WhatsApp', 
      color: 'bg-[#25D366]/5', 
      href: `https://wa.me/?text=${encodeURIComponent('Check my SlideAI synthesis: ' + url)}` 
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-on-surface/5 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="relative w-full max-w-xl bg-surface border border-white rounded-[3rem] p-12 shadow-[0_50px_100px_rgba(0,0,0,0.1)] overflow-hidden font-sans"
          >
            <div className="grain-overlay opacity-[0.03]" />
            
            {/* Header */}
            <div className="flex items-center justify-between mb-10 relative z-10">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/10">
                  <Share2 className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl font-bold tracking-tight text-on-surface">Universal Share</h3>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/20">Collective Synthesis Node</p>
                </div>
              </div>
              <button onClick={onClose} className="w-12 h-12 rounded-full hover:bg-on-surface/5 flex items-center justify-center text-on-surface/20 hover:text-on-surface transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-10 relative z-10">
              {/* Link Logic Area */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface/40">Projection Access Key</p>
                  <span className="text-[9px] items-center gap-2 flex text-primary bg-primary/5 px-4 py-1.5 rounded-full border border-primary/10 uppercase font-black tracking-widest">
                    <Check className="w-3 h-3" /> Live Protocol
                  </span>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 bg-on-surface/5 border border-on-surface/5 rounded-2xl px-6 py-5 text-sm text-on-surface/60 font-medium truncate">
                    {url}
                  </div>
                  <button 
                    onClick={handleCopy}
                    className={`h-16 rounded-2xl px-8 font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl ${copied ? 'bg-emerald-500 text-white' : 'bg-primary text-white signature-glow'}`}
                  >
                    {copied ? 'Copied' : 'Transfer'}
                  </button>
                </div>
              </div>

              {/* Social Channels */}
              <div className="grid grid-cols-3 gap-6">
                {shareLinks.map((share) => (
                  <a 
                    key={share.label} 
                    href={share.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-3 group animate-reveal"
                  >
                    <div className={`w-16 h-16 rounded-[1.5rem] ${share.color} flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg border border-on-surface/5`}>
                      {share.icon}
                    </div>
                    <span className="text-[9px] font-black text-on-surface/30 uppercase tracking-[0.2em] group-hover:text-primary transition-colors">{share.label}</span>
                  </a>
                ))}
              </div>

              {/* Visual ID / QR Node */}
              <div className="bg-surface-container-low border border-white rounded-[2rem] p-8 flex items-center gap-8 group">
                <div className="w-24 h-24 bg-white rounded-2xl p-3 flex items-center justify-center shrink-0 shadow-xl border border-on-surface/5 transition-transform group-hover:scale-105">
                  <QrCode className="w-full h-full text-on-surface" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-bold tracking-tight text-on-surface">Identity Badge</h4>
                  <p className="text-sm text-on-surface/40 font-medium leading-relaxed">Broadcast your synthesis via high-fidelity visual nodes for instant mobile access.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default App;
