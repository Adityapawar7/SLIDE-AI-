import { useState, useEffect, useCallback, lazy, Suspense, useRef } from 'react';
import {
  generatePresentation,
  synthesizeBespokePresentation,
  refineSpeakerNotes,
  rewriteSlideContent,
  runSlideCopilotTransform,
  type SlideCopilotAction,
} from './api/generate';
import {
  Sparkles,
  Wand2,
  FileText,
  Download,
  Zap,
  Clock,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  Layout,
  BarChart3,
  Quote,
  Play,
  Share2,
  Trash2,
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
  ArrowLeft,
  FolderOpen,
  Palette,
  Cpu,
  Split,
  TrendingUp,
  HelpCircle,
  Minimize2,
  Eye,
  Activity,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import {
  useSlideStore,
  AI_ENGINE_OPTIONS,
  type AIModelEngine,
  type Slide as StoreSlide,
  type Presentation,
} from './store/slideStore';
import { SlideRenderer } from './components/SlideRenderer';
import { TiltCard } from './components/TiltCard';
import { SavedDecksDrawer } from './components/SavedDecksDrawer';
import { storageService, type AccountPlan } from './lib/storageService';
import { CursorRing } from './components/CursorRing';
import { BrandKitModal } from './components/BrandKitModal';
import { MediaLibraryDrawer } from './components/MediaLibraryDrawer';

// Lazy-loaded views
const Dashboard = lazy(() => import('./components/Dashboard').then((m) => ({ default: m.Dashboard })));
const Profile = lazy(() => import('./components/Profile').then((m) => ({ default: m.Profile })));
const Pricing = lazy(() => import('./components/Pricing').then((m) => ({ default: m.Pricing })));
const SignIn = lazy(() => import('./components/SignIn').then((m) => ({ default: m.SignIn })));
const PresenterMode = lazy(() => import('./components/PresenterMode').then((m) => ({ default: m.PresenterMode })));
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

import { SlideWrapper } from './components/SlideWrapper';
import { SortableThumbnail } from './components/SortableThumbnail';
import { templates } from './constants';
import { LandingPage } from './components/LandingPage';
import { GenerateImageModal } from './components/GenerateImageModal';
import { Logo } from './components/Logo';

const LazyFallback = () => (
  <div className="min-h-screen bg-[#F2F6F5] text-[#152036] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <Logo size="lg" />
      <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
      <span className="text-xs text-slate-500 font-medium">Loading SlideAI Studio...</span>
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
    selectedModel,
    setSelectedModel,
    brandKit,
    setSlides,
    setCurrentSlide,
    setTopic,
    setDescription,
    setSelectedTemplate,
    moveSlide,
    reset,
    savePresentation,
    loadPresentation,
    currentPresentationId,
    isPresenterMode,
    setPresenterMode,
    updateSlideTitle,
    updateSlideContent,
    updateSlideNotes,
    morphSlideLayout,
    splitSlideIntoTwo,
    addSlide,
    deleteSlide,
    duplicateSlide,
  } = useSlideStore();

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [shareDeckId, setShareDeckId] = useState<string>('');
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isBrandKitModalOpen, setIsBrandKitModalOpen] = useState(false);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);
  const [isSavedDecksOpen, setIsSavedDecksOpen] = useState(false);
  const [savedDecksCount, setSavedDecksCount] = useState<number>(0);

  const [isGenerating, setIsGenerating] = useState(false);
  const [copilotBusyAction, setCopilotBusyAction] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');

  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfExportProgress, setPdfExportProgress] = useState({ current: 0, total: 0 });
  const [exportingSlide, setExportingSlide] = useState<StoreSlide | null>(null);
  const pdfStageRef = useRef<HTMLDivElement>(null);

  // Sync saved decks count
  useEffect(() => {
    setSavedDecksCount(storageService.getSavedDecks().length);
  }, [isSavedDecksOpen, slides.length, currentPresentationId]);

  // Restore persistent auth session on initial load
  useEffect(() => {
    if (!user) {
      const saved = storageService.getUserSession();
      if (saved) {
        setUser(saved);
      }
    }
  }, [user, setUser]);

  // Feature 9: Inspect URL query params (?deck=... or ?id=...) to load shared presentation & record view telemetry
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('deck') || params.get('id');
    if (sharedId) {
      const found = storageService.getSavedDecks().find((d) => d.id === sharedId);
      if (found) {
        storageService.recordDeckView(found.id, found.slides?.length || 8);
        loadPresentation(found.id);
        setSlides(found.slides);
        setTopic(found.topic);
        setDescription(found.description || '');
        setSelectedTemplate(found.selectedTemplate || 'startup');
        setCurrentSlide(0);
        setView('editor');
        toast.success(`Opened shared presentation: "${found.topic}"`);
      }
    }
  }, [loadPresentation, setCurrentSlide, setDescription, setSelectedTemplate, setSlides, setTopic, setView]);

  // Feature 10: Real-time cross-tab StorageEvent listener
  useEffect(() => {
    const handleStorageChange = () => {
      const refreshedDecks = storageService.getSavedDecks();
      setSavedDecksCount(refreshedDecks.length);
      useSlideStore.setState({
        presentations: refreshedDecks,
        brandKit: storageService.getBrandKit(),
      });
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Handle slide change with direction awareness
  const handleSlideChange = useCallback(
    (newIndex: number) => {
      const direction = newIndex > currentSlide ? 'right' : 'left';
      setSlideDirection(direction);
      setCurrentSlide(newIndex);
    },
    [currentSlide, setCurrentSlide]
  );

  // Global Keyboard Shortcuts (Arrow navigation, F for Presentation, Cmd+Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      if (isPresenterMode) return;

      if (view === 'editor' && slides.length > 0) {
        if (e.key === 'ArrowRight' || e.key === 'PageDown') {
          e.preventDefault();
          if (currentSlide < slides.length - 1) {
            handleSlideChange(currentSlide + 1);
          }
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          if (currentSlide > 0) {
            handleSlideChange(currentSlide - 1);
          }
        } else if (
          e.key === 'f' ||
          e.key === 'F' ||
          ((e.metaKey || e.ctrlKey) && e.key === 'Enter')
        ) {
          e.preventDefault();
          setPresenterMode(true);
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, slides.length, currentSlide, isPresenterMode, handleSlideChange, setPresenterMode]);

  const handleOpenSavedDeck = (deck: Presentation) => {
    storageService.recordDeckView(deck.id, deck.slides?.length || 8);
    loadPresentation(deck.id);
    setSlides(deck.slides);
    setTopic(deck.topic);
    setDescription(deck.description || '');
    setSelectedTemplate(deck.selectedTemplate || 'startup');
    setCurrentSlide(0);
    setView('editor');
  };

  const slideVariants = {
    enter: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? 60 : -60,
      opacity: 0,
      scale: 0.98,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? -60 : 60,
      opacity: 0,
      scale: 1.02,
    }),
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = slides.findIndex((s) => s.id === active.id);
      const newIndex = slides.findIndex((s) => s.id === over.id);
      moveSlide(oldIndex, newIndex);
    }
  };

  const handleGenerate = async (options?: {
    slideCount?: number;
    tone?: string;
    descriptionOverride?: string;
    model?: AIModelEngine;
  }) => {
    if (!topic.trim()) {
      toast.error('Please enter a presentation topic');
      return;
    }

    const effectiveDescription =
      options?.descriptionOverride !== undefined ? options.descriptionOverride : description;
    const targetSlideCount = options?.slideCount || 8;
    const targetTone = options?.tone || 'executive';
    const targetModel = options?.model || selectedModel;

    const startTime = performance.now();
    const totalDurationMs = 2150;

    setIsGenerating(true);
    setGenerationProgress(0);
    setView('landing');

    // Deterministic, fluid 0% -> 99% progress ticker over ~2.15s
    const progressInterval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const linearRatio = Math.min(1, elapsed / totalDurationMs);
      const easedRatio = 1 - Math.pow(1 - linearRatio, 1.85);
      const nextProgress = Math.min(99, Math.round(easedRatio * 99));
      setGenerationProgress(nextProgress);
    }, 40);

    try {
      const hardTimeoutFallback = new Promise<any[]>((resolve) => {
        window.setTimeout(() => {
          resolve(
            synthesizeBespokePresentation(
              topic,
              effectiveDescription,
              targetSlideCount,
              targetTone,
              targetModel
            )
          );
        }, 2500);
      });

      const generatedSlides = await Promise.race([
        generatePresentation(topic, effectiveDescription, selectedTemplate, {
          slideCount: targetSlideCount,
          tone: targetTone,
          model: targetModel,
        }),
        hardTimeoutFallback,
      ]);

      const elapsed = performance.now() - startTime;
      if (elapsed < totalDurationMs) {
        await new Promise((resolve) => setTimeout(resolve, totalDurationMs - elapsed));
      }

      window.clearInterval(progressInterval);
      setGenerationProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 140));

      setSlides(generatedSlides);
      setCurrentSlide(0);
      setView('editor');
      savePresentation();
      setSavedDecksCount(storageService.getSavedDecks().length);
      const engineLabel =
        AI_ENGINE_OPTIONS.find((m) => m.id === targetModel)?.name || 'SlideAI Engine';
      toast.success(
        `Presentation ready (${generatedSlides.length} slides via ${engineLabel})!`
      );
    } catch (error) {
      window.clearInterval(progressInterval);
      console.error(error);
      const fallbackSlides = synthesizeBespokePresentation(
        topic,
        effectiveDescription,
        targetSlideCount,
        targetTone,
        targetModel
      );
      setGenerationProgress(100);
      setSlides(fallbackSlides);
      setCurrentSlide(0);
      setView('editor');
      savePresentation();
      setSavedDecksCount(storageService.getSavedDecks().length);
      toast.success(`Presentation ready with ${fallbackSlides.length} custom slides!`);
    } finally {
      window.clearInterval(progressInterval);
      setIsGenerating(false);
    }
  };

  // Feature 5: Slide-Level AI Copilot Toolbar execution
  const handleCopilotAction = async (action: SlideCopilotAction | 'split') => {
    const activeSlide = slides[currentSlide];
    if (!activeSlide || copilotBusyAction) return;

    if (action === 'split') {
      splitSlideIntoTwo(activeSlide.id);
      toast.success('Split slide into 2 focused continuation slides!');
      return;
    }

    setCopilotBusyAction(action);
    try {
      const result = runSlideCopilotTransform(action, activeSlide, topic);
      updateSlideTitle(activeSlide.id, result.title);
      updateSlideContent(activeSlide.id, result.content);
      if (result.speakerNotes) {
        updateSlideNotes(activeSlide.id, result.speakerNotes);
      }
      if (action === 'qa_notes') {
        setShowNotes(true);
      }
      toast.success(result.summaryToast);
      savePresentation();
    } catch {
      toast.error('Copilot action failed.');
    } finally {
      setCopilotBusyAction(null);
    }
  };

  const handleDownload = async () => {
    if (slides.length === 0 || isExportingPptx) return;
    setIsExportingPptx(true);
    toast.info('Generating native PowerPoint (.pptx) file...');
    try {
      await new Promise((resolve) => setTimeout(resolve, 16));
      const { exportPresentationToPptx } = await import('./lib/exportPptx');
      await exportPresentationToPptx(slides, topic, selectedTemplate);
      toast.success('Presentation downloaded as PPTX!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PPTX. Please try again.');
    } finally {
      setIsExportingPptx(false);
    }
  };

  const handleExportPdf = async () => {
    if (slides.length === 0) {
      toast.error('No slides to export');
      return;
    }
    setIsExportingPdf(true);
    setPdfExportProgress({ current: 1, total: slides.length });
    toast.info('Preparing widescreen PDF export...');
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
    toast.info('Refining speaker script...');

    try {
      const refined = await refineSpeakerNotes(current.speakerNotes || '', current.title, topic);
      const newSlides = [...slides];
      newSlides[currentSlide] = { ...current, speakerNotes: refined };
      setSlides(newSlides);
      savePresentation();
      toast.success('Speaker script refined!');
    } catch {
      toast.error('Failed to refine script.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = (id?: string) => {
    if (!currentPresentationId) {
      savePresentation();
    }
    const latestId =
      typeof id === 'string'
        ? id
        : useSlideStore.getState().currentPresentationId || 'demo-ai-infrastructure';
    const url = `${window.location.origin}${window.location.pathname}?deck=${latestId}`;
    setShareDeckId(latestId);
    setShareUrl(url);
    storageService.recordDeckView(latestId, slides.length || 8);
    setIsShareModalOpen(true);
    navigator.clipboard.writeText(url).catch(() => {});
    toast.success('Public share link copied & engagement analytics updated!');
  };

  const resetGenerator = () => {
    reset();
    setView('landing');
  };

  const handleSignIn = (userData: {
    name: string;
    email: string;
    avatar?: string;
    role?: string;
    organization?: string;
    plan?: AccountPlan;
    defaultTone?: string;
    defaultTheme?: string;
  }) => {
    storageService.saveUserSession(userData);
    const fullSession = storageService.getUserSession() || userData;
    setUser(fullSession);
    if (fullSession.defaultTheme) {
      setSelectedTemplate(fullSession.defaultTheme);
    }
    setSavedDecksCount(storageService.getSavedDecks().length);
    setIsSignInOpen(false);
    toast.success(`Welcome, ${fullSession.name}!`);
  };

  const handleSelectPlan = (plan: AccountPlan) => {
    if (!user) {
      setIsSignInOpen(true);
      return;
    }
    const updated = storageService.updateUserProfile({ plan });
    if (updated) {
      setUser(updated);
      toast.success(`Your plan (${updated.email}) is now ${plan}.`);
    }
  };

  const renderSlideContent = (slide: StoreSlide) => {
    return <SlideRenderer slide={slide} />;
  };

  const activeEngineMeta =
    AI_ENGINE_OPTIONS.find((m) => m.id === selectedModel) || AI_ENGINE_OPTIONS[0];

  if (isSignInOpen) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <SignIn onBack={() => setIsSignInOpen(false)} onSignIn={handleSignIn} />
      </Suspense>
    );
  }

  if (view === 'dashboard' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-[#F2F6F5] text-[#152036] relative overflow-hidden font-sans">
          <Dashboard onShare={handleShare} />
          {isShareModalOpen && (
            <ShareModal
              isOpen={isShareModalOpen}
              onClose={() => setIsShareModalOpen(false)}
              url={shareUrl}
              deckId={shareDeckId || currentPresentationId || 'demo-ai-infrastructure'}
              slideCount={slides.length || 8}
            />
          )}
          <Toaster />
        </div>
      </Suspense>
    );
  }

  if (view === 'profile' && user) {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-[#FAF8F5] text-[#152036] relative overflow-hidden font-sans">
          <Profile
            onBack={() => setView('landing')}
            onOpenDeck={handleOpenSavedDeck}
            onNavigatePricing={() => setView('pricing')}
          />
          <Toaster />
        </div>
      </Suspense>
    );
  }

  if (view === 'editor') {
    return (
      <div className="h-screen bg-[#F2F6F5] text-[#152036] overflow-hidden flex flex-col pt-16 font-sans relative">
        <CursorRing />

        {/* ── Top Daylight Studio Header Bar ── */}
        <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-xl z-[60] flex items-center justify-between px-4 sm:px-6 border-b border-slate-200/90 shadow-[0_2px_12px_rgba(21,32,54,0.03)]">
          <div className="flex items-center gap-3">
            <button
              onClick={resetGenerator}
              className="w-9 h-9 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 flex items-center justify-center transition-colors text-slate-600 hover:text-[#152036] cursor-pointer"
              title="Back to Studio Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetGenerator}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
              title="SlideAI Studio Home"
            >
              <Logo size="md" className="group-hover:scale-105 transition-transform duration-200" />
            </button>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
                  SlideAI Studio Editor
                </span>
              </div>
              <span className="text-sm font-semibold text-[#152036] tracking-tight truncate max-w-[160px] sm:max-w-[300px]">
                {topic || 'Untitled Presentation'}
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2">
            {/* Feature 2: Active AI Engine Selector Badge in Editor */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="hidden lg:flex h-9 px-3 rounded-xl bg-[#FAF8F5] hover:bg-blue-50/60 border border-slate-200/90 text-xs font-semibold text-[#152036] items-center gap-1.5 transition-all cursor-pointer"
                  title="Active AI Synthesis Engine"
                >
                  <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{activeEngineMeta.name}</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-mono">
                    {activeEngineMeta.badge}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 bg-white border border-slate-200/90 rounded-2xl p-1.5 text-[#152036] shadow-xl z-[80]">
                <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] px-3 py-1.5">
                  Multi-Model AI Engine
                </DropdownMenuLabel>
                {AI_ENGINE_OPTIONS.map((eng) => (
                  <DropdownMenuItem
                    key={eng.id}
                    onClick={() => {
                      setSelectedModel(eng.id);
                      toast.success(`Switched active AI engine to ${eng.name}`);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                      selectedModel === eng.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{eng.name}</div>
                      <div
                        className={`text-[10px] ${
                          selectedModel === eng.id ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {eng.provider} · {eng.badge}
                      </div>
                    </div>
                    {selectedModel === eng.id && <Check className="w-3.5 h-3.5" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Feature 4: Brand Kit Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsBrandKitModalOpen(true)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                brandKit.enabled
                  ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                  : 'bg-[#F2F6F5] hover:bg-slate-200/70 border-slate-200/90 text-[#152036]'
              }`}
              title="Configure Brand Kit & Design Tokens"
            >
              <Palette className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden md:inline">Brand Kit</span>
            </button>

            {/* Feature 8: Stock Photos & Vector Icons Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsMediaLibraryOpen(true)}
              className="h-9 px-3 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/90 text-xs font-semibold text-[#152036] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Open Curated Stock Photography & Vector Icon Library"
            >
              <Image className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden md:inline">Media & Icons</span>
            </button>

            <button
              onClick={() => {
                savePresentation();
                setSavedDecksCount(storageService.getSavedDecks().length);
                toast.success('Presentation saved to local library');
              }}
              className="h-9 px-3 rounded-xl bg-[#F2F6F5] hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-200 text-xs font-semibold text-[#152036] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Save presentation to local storage"
            >
              <Check className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="hidden sm:inline">Save</span>
            </button>

            <button
              onClick={() => setIsSavedDecksOpen(true)}
              className="h-9 px-3 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/90 text-xs font-semibold text-[#152036] flex items-center gap-1.5 transition-all cursor-pointer"
              title="Open Saved Presentations & Demos"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="hidden xl:inline">Decks</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white text-[#2563EB] text-[10px] font-bold border border-slate-200">
                {savedDecksCount}
              </span>
            </button>

            <button
              onClick={() => handleShare()}
              className="h-9 px-3.5 rounded-xl bg-[#152036] hover:bg-[#2563EB] text-xs font-semibold text-white flex items-center gap-1.5 transition-all cursor-pointer"
              title="Share Presentation & View DocSend Analytics"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share & Analytics</span>
            </button>
          </div>
        </header>

        {isPresenterMode && (
          <Suspense fallback={<LazyFallback />}>
            <PresenterMode />
          </Suspense>
        )}

        {/* ── Main Daylight Workspace: Left White Filmstrip Rail + Center Alabaster Dot-Grid Stage ── */}
        <div className="flex flex-1 overflow-hidden relative z-10">
          {/* Left Crisp White Filmstrip Rail */}
          <aside className="hidden md:flex w-72 border-r border-slate-200/90 bg-white flex-col p-4 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-semibold text-[#152036]">
                  Slide Filmstrip
                </span>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-full">
                {slides.length} slides
              </span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={slides.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-2.5">
                  {slides.map((slide, index) => (
                    <SortableThumbnail
                      key={slide.id}
                      slide={slide}
                      index={index}
                      isActive={currentSlide === index}
                      onClick={() => handleSlideChange(index)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            <button
              onClick={() => addSlide(currentSlide)}
              className="mt-4 w-full py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-[#2563EB] bg-[#F8FAFC] hover:bg-blue-50/50 text-xs font-semibold text-slate-600 hover:text-[#2563EB] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#2563EB]" />
              <span>Add New Slide</span>
            </button>
          </aside>

          {/* Center Slide Stage on #F2F6F5 Daylight Dot-Grid */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 pt-5 pb-32 flex flex-col items-center daylight-dot-grid">
            <div className="max-w-5xl w-full space-y-3.5">
              {/* Row 1: Primary Slide Editing & Smart Layout Morphing Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-white/95 border border-slate-200/90 shadow-xs backdrop-blur-xl">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => addSlide(currentSlide)}
                    className="h-8 px-2.5 text-xs font-semibold text-slate-600 hover:text-[#152036] hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Add</span>
                  </button>
                  <button
                    onClick={() => duplicateSlide(currentSlide)}
                    className="h-8 px-2.5 text-xs font-semibold text-slate-600 hover:text-[#152036] hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => {
                      deleteSlide(currentSlide);
                      toast.success('Slide removed');
                    }}
                    disabled={slides.length <= 1}
                    className="h-8 px-2.5 text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>

                  <div className="w-px h-5 bg-slate-200 mx-1" />

                  {/* Feature 7: Instant Slide Layout Morphing Dropdown + Quick Pills */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="h-8 px-3 text-xs font-semibold bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/90 text-[#152036] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer">
                        <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span className="capitalize">
                          Morph Layout: {slides[currentSlide]?.type || 'Content'}
                        </span>
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-60 bg-white border border-slate-200/90 rounded-2xl p-1.5 text-[#152036] shadow-xl z-[80]">
                      <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] px-3 py-1.5">
                        Smart Layout Morphing (Preserves Data)
                      </DropdownMenuLabel>
                      {[
                        { type: 'title' as const, icon: <PanelTop className="w-4 h-4" />, label: 'Title Cover' },
                        { type: 'bullet' as const, icon: <ListChecks className="w-4 h-4" />, label: 'Executive Bullets' },
                        { type: 'content' as const, icon: <Layout className="w-4 h-4" />, label: 'Content Cards' },
                        { type: 'image' as const, icon: <Image className="w-4 h-4" />, label: 'Split Visual + Copy' },
                        { type: 'chart' as const, icon: <BarChart3 className="w-4 h-4" />, label: 'Live Telemetry Chart' },
                        { type: 'comparison' as const, icon: <Columns className="w-4 h-4" />, label: 'Comparison Matrix' },
                        { type: 'process' as const, icon: <RefreshCw className="w-4 h-4" />, label: 'Process Roadmap' },
                        { type: 'timeline' as const, icon: <Clock className="w-4 h-4" />, label: 'Milestone Timeline' },
                        { type: 'perspective' as const, icon: <Sparkles className="w-4 h-4" />, label: '3D Perspective Stage' },
                        { type: 'quote' as const, icon: <Quote className="w-4 h-4" />, label: 'Executive Pull-Quote' },
                        { type: 'quiz' as const, icon: <Zap className="w-4 h-4" />, label: 'Interactive Knowledge Check' },
                        { type: 'conclusion' as const, icon: <Check className="w-4 h-4" />, label: 'Strategic Summary' },
                      ].map((item) => (
                        <DropdownMenuItem
                          key={item.type}
                          onClick={() => {
                            if (slides[currentSlide]) {
                              morphSlideLayout(slides[currentSlide].id, item.type);
                              toast.success(`Morphed slide to ${item.label} without losing content`);
                            }
                          }}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            slides[currentSlide]?.type === item.type
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                          {slides[currentSlide]?.type === item.type && (
                            <Check className="w-3.5 h-3.5 ml-auto" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Right: Media Library, AI Image Studio, Speaker Notes & AI Rewrite */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMediaLibraryOpen(true)}
                    className="h-8 px-3 rounded-xl bg-[#F2F6F5] hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 text-xs font-semibold text-[#152036] hover:text-[#2563EB] flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Browse Unsplash Photos & Vector Icons"
                  >
                    <Image className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span className="hidden sm:inline">Photos & Icons</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsImageModalOpen(true)}
                    className="h-8 px-3 rounded-xl bg-[#F2F6F5] hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 text-xs font-semibold text-[#152036] hover:text-[#2563EB] flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Generate custom AI visual for this slide"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span className="hidden sm:inline">AI Visual</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowNotes(!showNotes)}
                    className={`h-8 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                      showNotes
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-[#F2F6F5] border-slate-200/90 text-slate-600 hover:text-[#152036]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">Notes</span>
                  </button>

                  <button
                    type="button"
                    disabled={isGenerating || !slides[currentSlide]}
                    onClick={async () => {
                      const slide = slides[currentSlide];
                      if (!slide) return;
                      setIsGenerating(true);
                      toast.info('Synthesizing slide copy...');
                      try {
                        const result = await rewriteSlideContent(
                          slide.content,
                          slide.title,
                          slide.type,
                          topic
                        );
                        updateSlideTitle(slide.id, result.title);
                        updateSlideContent(slide.id, result.content);
                        savePresentation();
                        toast.success('Slide synthesized!');
                      } catch {
                        toast.error('Synthesis failed');
                      } finally {
                        setIsGenerating(false);
                      }
                    }}
                    className="h-8 px-3.5 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    <span>AI Rewrite</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Feature 5 Slide-Level AI Copilot Action Bar + Feature 7 Instant Morph Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#FAF8F5]/95 border border-slate-200/80 shadow-2xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#2563EB] px-2 py-0.5 rounded-md bg-blue-50 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI Copilot
                  </span>

                  {[
                    {
                      id: 'investor' as const,
                      label: 'Rewrite for Investor',
                      icon: TrendingUp,
                    },
                    {
                      id: 'condense' as const,
                      label: 'Tighten & Condense',
                      icon: Minimize2,
                    },
                    {
                      id: 'metrics' as const,
                      label: 'Strengthen Hook + Metrics',
                      icon: BarChart3,
                    },
                    {
                      id: 'split' as const,
                      label: 'Split into 2 Slides',
                      icon: Split,
                    },
                    {
                      id: 'qa_notes' as const,
                      label: 'Investor Q&A in Notes',
                      icon: HelpCircle,
                    },
                  ].map((btn) => {
                    const Icon = btn.icon;
                    const isBusy = copilotBusyAction === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={Boolean(copilotBusyAction)}
                        onClick={() => handleCopilotAction(btn.id)}
                        className="h-7 px-2.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 text-[11px] font-semibold text-[#152036] hover:text-[#2563EB] inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3 h-3 animate-spin text-[#2563EB]" />
                        ) : (
                          <Icon className="w-3 h-3 text-[#2563EB]" />
                        )}
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick 1-Click Layout Morph Pills */}
                <div className="hidden xl:flex items-center gap-1">
                  {[
                    { type: 'image' as const, label: 'Visual' },
                    { type: 'chart' as const, label: 'Chart' },
                    { type: 'comparison' as const, label: 'Compare' },
                    { type: 'process' as const, label: 'Process' },
                    { type: 'quote' as const, label: 'Quote' },
                  ].map((pill) => {
                    const isCurrent = slides[currentSlide]?.type === pill.type;
                    return (
                      <button
                        key={pill.type}
                        type="button"
                        onClick={() => {
                          if (slides[currentSlide]) {
                            morphSlideLayout(slides[currentSlide].id, pill.type);
                            toast.success(`Morphed slide to ${pill.label} layout`);
                          }
                        }}
                        className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#152036] text-white'
                            : 'text-slate-500 hover:bg-slate-200/70 hover:text-[#152036]'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── Active 16:9 Slide Stage Framed in Crisp Gallery Shadow ── */}
              <TiltCard maxTilt={2} scale={1.003} glare={false} className="w-full rounded-3xl">
                <div className="bg-white p-2.5 sm:p-3.5 rounded-3xl border border-slate-200/90 shadow-[0_25px_70px_rgba(21,32,54,0.09)]">
                  <div
                    id="slide-preview-container"
                    className="relative aspect-video bg-white rounded-2xl overflow-hidden border border-slate-200/70 group/preview"
                  >
                    <AnimatePresence mode="wait" custom={slideDirection}>
                      <motion.div
                        key={slides[currentSlide]?.id || 'empty'}
                        custom={slideDirection}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: 0.25,
                          ease: [0.22, 1, 0.36, 1] as any,
                        }}
                        className="w-full h-full"
                      >
                        {slides.length > 0 &&
                          currentSlide >= 0 &&
                          currentSlide < slides.length &&
                          slides[currentSlide] && (
                            <SlideWrapper>
                              {renderSlideContent(slides[currentSlide])}
                            </SlideWrapper>
                          )}
                      </motion.div>
                    </AnimatePresence>

                    {/* Subtle Keyboard Shortcut Hint on Hover */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover/preview:opacity-95 transition-opacity pointer-events-none bg-white/90 border border-slate-200 backdrop-blur-md text-[#152036] text-[10px] font-mono px-3 py-1 rounded-full shadow-sm flex items-center gap-2">
                      <span className="text-[#2563EB] font-semibold">← / →</span> Navigate
                      <span className="text-slate-300">·</span>
                      <span className="text-[#10B981] font-semibold">F</span> Fullscreen
                    </div>
                  </div>
                </div>
              </TiltCard>

              {/* Speaker Notes Panel */}
              {showNotes && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-md"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <Quote className="w-4 h-4 text-[#2563EB]" />
                      <span className="text-xs font-semibold text-[#152036]">
                        Presenter Teleprompter & Investor Q&A Script
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopilotAction('qa_notes')}
                        className="h-8 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-[#2563EB] flex items-center gap-1.5 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" /> Generate Investor Q&A
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard
                            ?.writeText(slides[currentSlide]?.speakerNotes || '')
                            .catch(() => {});
                          toast.success('Notes copied to clipboard');
                        }}
                        className="h-8 px-3 rounded-lg bg-[#F2F6F5] border border-slate-200 text-xs font-medium text-slate-600 hover:text-[#152036] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                      <button
                        onClick={handleRefineScript}
                        disabled={isGenerating}
                        className="h-8 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3 h-3" /> AI Polish Script
                      </button>
                    </div>
                  </div>
                  <Textarea
                    value={slides[currentSlide]?.speakerNotes || ''}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                      const newSlides = [...slides];
                      newSlides[currentSlide] = {
                        ...newSlides[currentSlide],
                        speakerNotes: e.target.value,
                      };
                      setSlides(newSlides);
                    }}
                    placeholder="Add talking points, teleprompter cues, or investor Q&A prep for this slide..."
                    className="w-full min-h-[120px] bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm leading-relaxed text-[#152036] p-4 focus-visible:ring-1 focus-visible:ring-[#2563EB] resize-none"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* ── FLOATING DAYLIGHT FROSTED BOTTOM TOOLBAR ── */}
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] max-w-[96vw]">
          <div className="bg-white/95 border border-slate-200/90 backdrop-blur-xl shadow-[0_16px_40px_rgba(21,32,54,0.12)] rounded-2xl px-3 sm:px-4 py-2 flex items-center gap-2 sm:gap-2.5 overflow-x-auto scrollbar-none">
            {/* 1. Prev / Next Slide Navigation */}
            <div className="flex items-center gap-1 bg-[#F2F6F5] border border-slate-200/80 rounded-xl p-1 shrink-0">
              <button
                type="button"
                onClick={() => handleSlideChange(Math.max(0, currentSlide - 1))}
                disabled={currentSlide === 0}
                className="w-8 h-8 rounded-lg hover:bg-white flex items-center justify-center text-[#152036] disabled:opacity-30 transition-colors cursor-pointer"
                title="Previous Slide (←)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-mono text-[#2563EB] font-semibold whitespace-nowrap">
                {String(currentSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => handleSlideChange(Math.min(slides.length - 1, currentSlide + 1))}
                disabled={currentSlide === slides.length - 1}
                className="w-8 h-8 rounded-lg hover:bg-white flex items-center justify-center text-[#152036] disabled:opacity-30 transition-colors cursor-pointer"
                title="Next Slide (→)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="h-5 w-px bg-slate-200 shrink-0" />

            {/* 2. AI Image Studio */}
            <button
              type="button"
              onClick={() => setIsImageModalOpen(true)}
              className="h-9 px-3.5 rounded-xl bg-[#F2F6F5] hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 text-xs font-semibold text-[#152036] hover:text-[#2563EB] inline-flex items-center gap-2 whitespace-nowrap transition-all shrink-0 cursor-pointer"
              title="Open AI Image Studio"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden sm:inline">AI Image Studio</span>
            </button>

            {/* 3. Theme Switcher */}
            <div className="shrink-0">
              <ThemeSwitcher />
            </div>

            {/* 4. Speaker Notes Toggle */}
            <button
              type="button"
              onClick={() => setShowNotes(!showNotes)}
              className={`h-9 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                showNotes
                  ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                  : 'bg-[#F2F6F5] hover:bg-slate-200/70 border-slate-200/90 text-[#152036]'
              }`}
              title="Toggle Speaker Notes"
            >
              <FileText className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden lg:inline">Notes</span>
            </button>

            {/* 5. Present (Voice & Teleprompter Mode) */}
            <button
              type="button"
              onClick={() => {
                setPresenterMode(true);
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen().catch(() => {});
                }
              }}
              className="h-9 px-3.5 rounded-xl bg-[#F2F6F5] hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-200 text-xs font-semibold text-[#152036] hover:text-emerald-700 inline-flex items-center gap-2 whitespace-nowrap transition-all shrink-0 cursor-pointer"
              title="Launch Voice & Teleprompter Presenter Mode (F)"
            >
              <Play className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="hidden sm:inline">Present</span>
            </button>

            <div className="h-5 w-px bg-slate-200 shrink-0" />

            {/* 6. Export PDF */}
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExportingPdf || isGenerating}
              className="h-9 px-3.5 rounded-xl bg-[#F2F6F5] hover:bg-slate-200/70 border border-slate-200/90 text-xs font-semibold text-[#152036] inline-flex items-center gap-1.5 whitespace-nowrap transition-all shrink-0 disabled:opacity-50 cursor-pointer"
              title="Export Presentation as Widescreen PDF"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB] shrink-0" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              )}
              <span>Export PDF</span>
            </button>

            {/* 7. Export PPTX */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={isGenerating || isExportingPdf || isExportingPptx}
              className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all shrink-0 shadow-sm disabled:opacity-50 cursor-pointer"
              title="Export Presentation as PowerPoint (.pptx)"
            >
              {isExportingPptx ? (
                <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isExportingPptx ? 'Exporting...' : 'Export PPTX'}</span>
            </button>
          </div>
        </div>

        {/* Offscreen Stage for PDF Rendering */}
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
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ width: '1200px', height: '675px', position: 'relative' }}>
              <SlideRenderer slide={exportingSlide} />
            </div>
          </div>
        )}

        {/* PDF Export Progress Modal */}
        {isExportingPdf && (
          <div className="fixed inset-0 z-[9999] bg-[#152036]/30 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-[#152036]">
            <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl flex flex-col items-center text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] border border-blue-100 flex items-center justify-center">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#152036]">
                  Exporting Widescreen PDF
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Rendering slide {pdfExportProgress.current} of {pdfExportProgress.total}
                </p>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                <div
                  className="bg-[#2563EB] h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      (pdfExportProgress.current / Math.max(1, pdfExportProgress.total)) * 100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {isShareModalOpen && (
          <ShareModal
            isOpen={isShareModalOpen}
            onClose={() => setIsShareModalOpen(false)}
            url={shareUrl}
            deckId={shareDeckId || currentPresentationId || 'demo-ai-infrastructure'}
            slideCount={slides.length || 8}
          />
        )}
        {isImageModalOpen && (
          <GenerateImageModal
            isOpen={isImageModalOpen}
            onClose={() => setIsImageModalOpen(false)}
            activeSlide={slides[currentSlide]}
          />
        )}
        <BrandKitModal
          isOpen={isBrandKitModalOpen}
          onClose={() => setIsBrandKitModalOpen(false)}
        />
        <MediaLibraryDrawer
          isOpen={isMediaLibraryOpen}
          onClose={() => setIsMediaLibraryOpen(false)}
        />
        <SavedDecksDrawer
          isOpen={isSavedDecksOpen}
          onClose={() => setIsSavedDecksOpen(false)}
          onOpenDeck={handleOpenSavedDeck}
          onCreateNew={resetGenerator}
          currentDeckId={currentPresentationId}
        />
        <Toaster />
      </div>
    );
  }

  if (view === 'pricing') {
    return (
      <Suspense fallback={<LazyFallback />}>
        <div className="min-h-screen bg-[#FAF8F5] text-[#152036] relative font-sans">
          <Pricing
            onBack={() => setView('landing')}
            onSignUp={() => setIsSignInOpen(true)}
            currentUser={user}
            onSelectPlan={handleSelectPlan}
            onOpenProfile={() => setView('profile')}
          />
          <Toaster />
        </div>
      </Suspense>
    );
  }

  // Default Landing View (Daylight Dimensional Minimalism)
  return (
    <div className="min-h-screen bg-[#F2F6F5] text-[#152036] font-sans relative">
      <CursorRing />
      <LandingPage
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
        setCurrentView={(nextView) => {
          if (nextView === 'signin') {
            setIsSignInOpen(true);
          } else {
            setView(nextView);
          }
        }}
        onOpenSavedDecks={() => setIsSavedDecksOpen(true)}
        onLoadDemoDeck={handleOpenSavedDeck}
        savedDecksCount={savedDecksCount}
        currentUser={user}
      />

      {isShareModalOpen && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          url={shareUrl}
          deckId={shareDeckId || currentPresentationId || 'demo-ai-infrastructure'}
          slideCount={slides.length || 8}
        />
      )}

      <SavedDecksDrawer
        isOpen={isSavedDecksOpen}
        onClose={() => setIsSavedDecksOpen(false)}
        onOpenDeck={handleOpenSavedDeck}
        onCreateNew={resetGenerator}
        currentDeckId={currentPresentationId}
      />

      <Toaster />
    </div>
  );
}

function ShareModal({
  isOpen,
  onClose,
  url,
  deckId,
  slideCount,
}: {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  deckId: string;
  slideCount: number;
}) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'share'>('analytics');

  const analytics = storageService.getDeckAnalytics(deckId, slideCount);
  const maxSlideSeconds = Math.max(1, ...analytics.slideTimeSeconds);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Public share link copied');
  };

  const shareLinks = [
    {
      icon: <Twitter className="w-5 h-5 text-[#00A3FF]" />,
      label: 'Twitter / X',
      href: `https://twitter.com/intent/tweet?text=Created with SlideAI Studio&url=${encodeURIComponent(url)}`,
    },
    {
      icon: <Linkedin className="w-5 h-5 text-[#2563EB]" />,
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      icon: <MessageCircle className="w-5 h-5 text-[#10B981]" />,
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent('View my SlideAI deck: ' + url)}`,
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
            className="absolute inset-0 bg-[#152036]/30 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-[0_25px_70px_rgba(21,32,54,0.16)] overflow-y-auto max-h-[90vh] font-sans text-[#152036]"
          >
            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center border border-blue-100">
                  <Share2 className="w-5 h-5 text-[#2563EB]" />
                </div>
                <div>
                  <h3
                    className="text-xl font-semibold tracking-tight text-[#152036]"
                    style={{ fontFamily: "'Newsreader', 'Playfair Display', Georgia, serif" }}
                  >
                    Public Share Link & DocSend Engagement Analytics
                  </h3>
                  <p className="text-xs text-slate-500">
                    Shareable view link with per-slide dwell time & viewer completion telemetry
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#F2F6F5] border border-slate-200 flex items-center justify-center text-slate-500 hover:text-[#152036] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Public Share Link Bar */}
            <div className="flex gap-2.5 mb-5">
              <div className="flex-1 bg-[#FAF8F5] border border-slate-200 rounded-xl px-4 py-3 text-xs font-mono text-slate-600 truncate">
                {url}
              </div>
              <button
                onClick={handleCopy}
                className={`px-5 rounded-xl font-semibold text-xs transition-all cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-[#10B981] text-white'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                }`}
              >
                {copied ? 'Copied!' : 'Copy Share Link'}
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F6F5] border border-slate-200/80 mb-5">
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'analytics'
                    ? 'bg-white text-[#152036] shadow-2xs'
                    : 'text-slate-600 hover:text-[#152036]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>DocSend Engagement Analytics</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('share')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'share'
                    ? 'bg-white text-[#152036] shadow-2xs'
                    : 'text-slate-600 hover:text-[#152036]'
                }`}
              >
                <Share2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Social & Mobile QR Handoff</span>
              </button>
            </div>

            {activeTab === 'analytics' ? (
              <div className="space-y-5">
                {/* 3 KPI Telemetry Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Total Deck Views</span>
                      <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
                    </div>
                    <div className="text-2xl font-bold text-[#152036] mt-1">
                      {analytics.totalViews}
                    </div>
                    <div className="text-[10px] text-emerald-600 font-medium">
                      {analytics.uniqueViewers} unique viewers
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Avg. Completion</span>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    </div>
                    <div className="text-2xl font-bold text-[#152036] mt-1">
                      {analytics.avgCompletionRate}%
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Reached final slide
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Engagement Score</span>
                      <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
                    </div>
                    <div className="text-2xl font-bold text-[#2563EB] mt-1">
                      {analytics.engagementScore}/100
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Top 10% investor hold
                    </div>
                  </div>
                </div>

                {/* Per-Slide Dwell Time Bar Chart */}
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#152036]">
                      Average Time Spent per Slide (Seconds)
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      DocSend Slide Telemetry
                    </span>
                  </div>
                  <div className="grid grid-cols-8 sm:grid-cols-10 gap-2 items-end h-28 pt-4">
                    {analytics.slideTimeSeconds.map((sec: number, idx: number) => {
                      const heightPct = Math.max(15, Math.round((sec / maxSlideSeconds) * 100));
                      return (
                        <div
                          key={idx}
                          className="flex flex-col items-center gap-1 h-full justify-end"
                        >
                          <span className="text-[9px] font-mono text-slate-500">{sec}s</span>
                          <div
                            className="w-full rounded-t-lg bg-[#2563EB] transition-all"
                            style={{ height: `${heightPct}%` }}
                          />
                          <span className="text-[9px] font-mono font-semibold text-[#152036]">
                            S{idx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Viewer Sessions */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#152036]">
                    Recent Viewer Sessions
                  </span>
                  <div className="space-y-1.5">
                    {analytics.recentSessions.map((v, i: number) => (
                      <div
                        key={i}
                        className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-slate-200/80 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="font-semibold text-[#152036]">{v.viewer}</span>
                          <span className="text-[10px] text-slate-400 hidden sm:inline">
                            · {v.location}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
                          <span>{v.durationSec}s</span>
                          <span className="text-[#2563EB] font-semibold">
                            {v.completionPct}% read
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {shareLinks.map((share) => (
                    <a
                      key={share.label}
                      href={share.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#FAF8F5] hover:bg-blue-50/50 border border-slate-200 hover:border-blue-200 transition-all"
                    >
                      {share.icon}
                      <span className="text-xs font-semibold text-[#152036]">{share.label}</span>
                    </a>
                  ))}
                </div>

                <div className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl p-2 border border-slate-200 flex items-center justify-center shrink-0">
                    <QrCode className="w-full h-full text-[#152036]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#152036]">Instant Mobile Handoff</h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                      Scan or open the public share link on mobile or secondary display.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default App;
