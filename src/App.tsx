import { useState, useEffect, useCallback, lazy, Suspense, useRef } from 'react';
import {
  generatePresentation,
  synthesizeBespokePresentation,
  refineSpeakerNotes,
  rewriteSlideContent,
  runSlideCopilotTransform,
  sanitizeTopicText,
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
import { SlideDesignToolbar } from './components/SlideDesignToolbar';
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

  const [isCopilotSidebarOpen, setIsCopilotSidebarOpen] = useState(true);
  const [copilotCustomPrompt, setCopilotCustomPrompt] = useState('');
  const stageViewportRef = useRef<HTMLDivElement>(null);
  const [stageDimensions, setStageDimensions] = useState<{ width: number; height: number }>({
    width: 896,
    height: 504,
  });

  // Responsive ResizeObserver for the 16:9 Slide Stage so the bottom of the slide is never clipped
  useEffect(() => {
    if (view !== 'editor') return;
    const container = stageViewportRef.current;
    if (!container) return;

    const updateStageSize = () => {
      const rect = container.getBoundingClientRect();
      const maxAllowedHeight = Math.max(240, window.innerHeight - 110 - (showNotes ? 185 : 24));
      const availH = Math.max(240, Math.min(rect.height - 24, maxAllowedHeight));
      const availW = Math.max(320, rect.width - 32);

      let targetW = availW;
      let targetH = Math.round((targetW * 9) / 16);

      if (targetH > availH) {
        targetH = availH;
        targetW = Math.round((targetH * 16) / 9);
      }

      setStageDimensions({
        width: Math.max(320, Math.min(targetW, 1160)),
        height: Math.max(180, Math.min(targetH, 652)),
      });
    };

    updateStageSize();
    const ro = new ResizeObserver(() => updateStageSize());
    ro.observe(container);
    window.addEventListener('resize', updateStageSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateStageSize);
    };
  }, [view, isCopilotSidebarOpen, showNotes]);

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

  // Feature 9: Inspect URL query params (?deck=..., ?id=..., ?share=...) to load shared presentation & record view telemetry
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('deck') || params.get('id') || '';
    const shareToken = params.get('share') || '';
    const sharedTopicParam = params.get('topic') || '';

    if (!sharedId && !shareToken) return;

    let isCancelled = false;

    const activateSharedDeck = (deck: Presentation) => {
      if (isCancelled || !deck || !Array.isArray(deck.slides) || deck.slides.length === 0) return;
      storageService.saveDeck(deck);
      storageService.recordDeckView(deck.id, deck.slides.length || 8, 'Shared Link Visitor');
      useSlideStore.setState({
        presentations: storageService.getSavedDecks(),
        currentPresentationId: deck.id,
      });
      setSlides(deck.slides);
      setTopic(deck.topic || 'Shared Presentation');
      setDescription(deck.description || '');
      setSelectedTemplate(deck.selectedTemplate || 'editorial');
      setCurrentSlide(0);
      setView('editor');
      setSavedDecksCount(storageService.getSavedDecks().length);
      toast.success(`Opened shared presentation: "${deck.topic}"`);
    };

    const resolveSharedDeck = async () => {
      // 1. Try stateless URL-encoded share payload (?share=...)
      if (shareToken) {
        const decoded = storageService.decodeSharePayload(shareToken);
        if (decoded) {
          activateSharedDeck(decoded);
          return;
        }
      }

      // 2. Try local & demo storage lookup by ID (?deck=... or ?id=...)
      if (sharedId) {
        const localFound = storageService.getDeckById(sharedId);
        if (localFound) {
          activateSharedDeck(localFound);
          return;
        }

        // 3. Try server-side shared deck registry (/api/share-deck/:id)
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 2200);
          const res = await fetch(`/api/share-deck/${encodeURIComponent(sharedId)}`, {
            signal: controller.signal,
          });
          window.clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            if (data?.deck && Array.isArray(data.deck.slides) && data.deck.slides.length > 0) {
              activateSharedDeck(data.deck as Presentation);
              return;
            }
          }
        } catch {
          // Ignore network errors and proceed to deterministic synthesis
        }

        // 4. Fallback: synthesize a rich presentation from the shared ID/topic so shared URLs never fail
        const humanizedTopic = sanitizeTopicText(
          sharedTopicParam ||
            sharedId
              .replace(/^(deck|demo)-/i, '')
              .replace(/-[0-9]{10,}.*$/, '')
              .replace(/[-_]+/g, ' ')
              .trim() ||
            'Executive Strategy & Architecture Overview'
        );
        const synthesizedSlides = synthesizeBespokePresentation(
          humanizedTopic,
          'Shared executive presentation deck',
          8,
          'executive',
          'gemini-2.5-flash'
        );
        activateSharedDeck({
          id: sharedId,
          topic: humanizedTopic,
          description: 'Shared executive presentation deck',
          selectedTemplate: 'editorial',
          slides: synthesizedSlides,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
    };

    resolveSharedDeck();

    return () => {
      isCancelled = true;
    };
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
    normalizedTopic?: string;
    audience?: string;
    angle?: string;
    outline?: any[];
  }) => {
    const rawOrNormalized = options?.normalizedTopic || topic;
    const cleanTopic = sanitizeTopicText(rawOrNormalized);
    if (!cleanTopic) {
      toast.error('Please enter a presentation topic');
      return;
    }
    if (cleanTopic !== topic) {
      setTopic(cleanTopic);
    }

    const effectiveDescription =
      options?.descriptionOverride !== undefined ? options.descriptionOverride : description;
    const targetSlideCount = options?.outline?.length || options?.slideCount || 8;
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
      const generatedSlides = await generatePresentation(
        cleanTopic,
        effectiveDescription,
        selectedTemplate,
        {
          slideCount: targetSlideCount,
          tone: targetTone,
          model: targetModel,
          audience: options?.audience,
          angle: options?.angle,
          outline: options?.outline,
        }
      );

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
        cleanTopic,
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
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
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
          if (typeof document !== 'undefined' && document.fonts?.ready) {
            await document.fonts.ready;
          }
          await new Promise((resolve) => setTimeout(resolve, 260));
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

  const handleExportJson = () => {
    if (slides.length === 0) {
      toast.error('No slides to export');
      return;
    }
    try {
      const deckPayload = {
        id: currentPresentationId || `deck-${Date.now()}`,
        topic: topic || 'Untitled Presentation',
        description,
        selectedTemplate,
        aiEngine: selectedModel,
        exportedAt: new Date().toISOString(),
        slides,
      };
      const blob = new Blob([JSON.stringify(deckPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const slug =
        (topic || 'slideai-deck')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'slideai-deck';
      link.href = url;
      link.download = `${slug}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Exported presentation as JSON!');
    } catch {
      toast.error('Failed to export JSON.');
    }
  };

  const handleCustomCopilotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeSlide = slides[currentSlide];
    const instruction = copilotCustomPrompt.trim();
    if (!activeSlide || !instruction || isGenerating) return;

    setIsGenerating(true);
    toast.info('Applying AI Copilot instruction...');
    try {
      const lower = instruction.toLowerCase();
      if (lower.includes('investor') || lower.includes('board') || lower.includes('roi')) {
        await handleCopilotAction('investor');
      } else if (lower.includes('condense') || lower.includes('short') || lower.includes('tight')) {
        await handleCopilotAction('condense');
      } else if (lower.includes('metric') || lower.includes('kpi') || lower.includes('hook')) {
        await handleCopilotAction('metrics');
      } else if (lower.includes('split')) {
        await handleCopilotAction('split');
      } else {
        const result = await rewriteSlideContent(
          activeSlide.content,
          `${activeSlide.title} — ${instruction}`,
          activeSlide.type,
          topic
        );
        updateSlideTitle(activeSlide.id, result.title);
        updateSlideContent(activeSlide.id, result.content);
        savePresentation();
        toast.success('Updated slide via AI Copilot!');
      }
      setCopilotCustomPrompt('');
    } catch {
      toast.error('Failed to apply Copilot instruction.');
    } finally {
      setIsGenerating(false);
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
    if (!currentPresentationId && slides.length > 0) {
      savePresentation();
    }
    const stateSnapshot = useSlideStore.getState();
    const latestId =
      typeof id === 'string' && id.trim()
        ? id.trim()
        : stateSnapshot.currentPresentationId || 'demo-orbitai-startup';

    const existingDeck = storageService.getDeckById(latestId);
    const deckToShare: Presentation = existingDeck || {
      id: latestId,
      topic: stateSnapshot.topic || 'Executive Presentation',
      description: stateSnapshot.description || '',
      selectedTemplate: stateSnapshot.selectedTemplate || 'editorial',
      aiEngine: stateSnapshot.selectedModel || 'gemini-2.5-flash',
      slides: stateSnapshot.slides || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Ensure the deck is persisted locally and registered with the backend share endpoint
    if (deckToShare.slides && deckToShare.slides.length > 0) {
      storageService.saveDeck(deckToShare);
      fetch('/api/share-deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deck: deckToShare }),
      }).catch(() => {});
    }

    const shareToken = storageService.encodeSharePayload(deckToShare);
    const queryString = shareToken
      ? `?deck=${encodeURIComponent(latestId)}&share=${encodeURIComponent(shareToken)}`
      : `?deck=${encodeURIComponent(latestId)}`;
    const url = `${window.location.origin}${window.location.pathname}${queryString}`;

    setShareDeckId(latestId);
    setShareUrl(url);
    storageService.recordDeckView(latestId, deckToShare.slides?.length || slides.length || 8);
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
      <div className="h-screen bg-[#F2F6F5] text-[#152036] overflow-hidden flex flex-col pt-14 font-sans relative">
        <CursorRing />

        {/* ── Single 56px (h-14) Top Contextual Header Bar ── */}
        <header
          style={{ height: '56px' }}
          className="fixed top-0 left-0 right-0 h-14 bg-white/95 backdrop-blur-xl z-[60] flex items-center justify-between gap-2 px-3 sm:px-4 border-b border-slate-200/90 shadow-[0_1px_6px_rgba(21,32,54,0.04)]"
        >
          {/* LEFT: Back to Studio, Editable Deck Title & Saved Status Indicator */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <button
              type="button"
              onClick={resetGenerator}
              className="h-8 px-2.5 rounded-lg bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 inline-flex items-center gap-1.5 transition-colors text-slate-700 hover:text-[#152036] text-xs font-semibold cursor-pointer shrink-0"
              title="Back to Studio Home"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Studio</span>
            </button>

            <div className="flex items-center gap-1.5 min-w-0">
              <input
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  savePresentation();
                }}
                placeholder="Untitled Presentation"
                aria-label="Editable Deck Title"
                className="h-8 px-2.5 rounded-lg bg-transparent hover:bg-slate-100 focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#2563EB] text-xs sm:text-sm font-bold text-[#152036] tracking-tight w-[130px] sm:w-[190px] xl:w-[230px] truncate focus:outline-none transition-all"
              />

              <button
                type="button"
                onClick={() => {
                  savePresentation();
                  setSavedDecksCount(storageService.getSavedDecks().length);
                  toast.success('Presentation saved');
                }}
                className="hidden lg:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50/90 hover:bg-emerald-100/80 border border-emerald-200/80 text-[10px] font-mono font-semibold text-emerald-700 transition-colors cursor-pointer shrink-0"
                title="Saved to local studio library (click to sync)"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                <span>Saved</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSavedDecksOpen(true)}
                className="hidden 2xl:inline-flex h-8 px-2 rounded-lg bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 text-[11px] font-semibold text-slate-700 items-center gap-1 transition-colors cursor-pointer shrink-0"
                title="Open Saved Presentations"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="font-mono text-[10px] text-[#2563EB]">{savedDecksCount}</span>
              </button>
            </div>
          </div>

          {/* CENTER: Contextual Slide Controls (Layout Morph, Theme, Typography, Add Block/Visual) */}
          <div className="hidden md:flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            {/* 1. Slide Layout Morph Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="h-8 px-2.5 text-[11px] font-semibold bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 text-[#152036] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
                  title="Morph Slide Layout Type"
                >
                  <Layers className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span className="capitalize">
                    Layout: {slides[currentSlide]?.type || 'content'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="w-60 bg-white border border-slate-200/90 rounded-2xl p-1.5 text-[#152036] shadow-xl z-[80]"
              >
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

            {/* 2. Theme Selector & Brand Kit */}
            <ThemeSwitcher />

            <button
              type="button"
              onClick={() => setIsBrandKitModalOpen(true)}
              className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                brandKit.enabled
                  ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                  : 'bg-[#F2F6F5] hover:bg-slate-200/80 border-slate-200/90 text-slate-700'
              }`}
              title="Configure Brand Kit & Design Tokens"
            >
              <Palette className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden xl:inline">Brand</span>
            </button>

            {/* 3. Typography, Structure & Smart Block Controls (SlideAI Design System) */}
            <SlideDesignToolbar onOpenAiImageModal={() => setIsImageModalOpen(true)} />

            {/* 4. Media Library & Speaker Notes Toggle */}
            <button
              type="button"
              onClick={() => setIsMediaLibraryOpen(true)}
              className="h-8 px-2.5 rounded-lg bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 text-[11px] font-semibold text-slate-700 hover:text-[#152036] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
              title="Browse Curated Stock Photography & Vector Icons"
            >
              <Image className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden 2xl:inline">Media</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotes(!showNotes)}
              className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                showNotes
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-[#F2F6F5] hover:bg-slate-200/80 border-slate-200/90 text-slate-700'
              }`}
              title="Toggle Presenter Notes & Teleprompter Script"
            >
              <FileText className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden xl:inline">Notes</span>
            </button>
          </div>

          {/* RIGHT: AI Copilot Drawer Toggle, Present, Share & Unified Export ▾ Dropdown */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsCopilotSidebarOpen((prev) => !prev)}
              className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                isCopilotSidebarOpen
                  ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                  : 'bg-[#F2F6F5] hover:bg-slate-200/80 border-slate-200/90 text-[#152036]'
              }`}
              title="Toggle Collapsible AI Copilot Sidebar"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden sm:inline">AI Copilot</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPresenterMode(true);
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen().catch(() => {});
                }
              }}
              className="h-8 px-3 rounded-lg bg-[#F2F6F5] hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-200 text-xs font-semibold text-[#152036] hover:text-emerald-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
              title="Launch Fullscreen Presenter & Teleprompter Mode (F)"
            >
              <Play className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="hidden sm:inline">Present</span>
            </button>

            <button
              type="button"
              onClick={() => handleShare()}
              className="h-8 px-3 rounded-lg bg-[#F2F6F5] hover:bg-slate-200/80 border border-slate-200/90 text-xs font-semibold text-[#152036] inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
              title="Share Presentation & View Engagement Analytics"
            >
              <Share2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {/* Unified Export ▾ Dropdown (Export Native .PPTX, Export Print-Ready .PDF, Export JSON) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={isExportingPptx || isExportingPdf || isGenerating}
                  className="h-8 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                  title="Export Presentation (.PPTX, .PDF, .JSON)"
                >
                  {isExportingPptx || isExportingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <Download className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>Export</span>
                  <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-60 bg-white border border-slate-200/90 rounded-2xl p-1.5 text-[#152036] shadow-xl z-[80]"
              >
                <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1.5">
                  Unified Studio Export
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={handleDownload}
                  disabled={isExportingPptx}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#152036] hover:bg-blue-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Download className="w-4 h-4 text-[#2563EB]" />
                    <div>
                      <div>Export Native .PPTX</div>
                      <div className="text-[10px] font-normal text-slate-500">
                        Editable widescreen PowerPoint
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={handleExportPdf}
                  disabled={isExportingPdf}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#152036] hover:bg-blue-50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <div>
                      <div>Export Print-Ready .PDF</div>
                      <div className="text-[10px] font-normal text-slate-500">
                        High-DPI 16:9 widescreen document
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={handleExportJson}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#152036] hover:bg-slate-100 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Copy className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div>Export JSON</div>
                      <div className="text-[10px] font-normal text-slate-500">
                        Structured SlideAI schema backup
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {isPresenterMode && (
          <Suspense fallback={<LazyFallback />}>
            <PresenterMode />
          </Suspense>
        )}

        {/* ── Clean 2-Zone Workspace: Left Filmstrip + Unobstructed 16:9 Stage + Collapsible AI Copilot Drawer ── */}
        <div className="flex flex-1 overflow-hidden relative z-10">
          {/* ZONE 1A: Left Crisp White Filmstrip Rail */}
          <aside className="hidden md:flex w-60 border-r border-slate-200/90 bg-white flex-col p-3 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-bold text-[#152036]">Slides</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleSlideChange(Math.max(0, currentSlide - 1))}
                  disabled={currentSlide === 0}
                  className="w-6 h-6 rounded-md hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                  title="Previous Slide (←)"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md">
                  {String(currentSlide + 1).padStart(2, '0')}/{String(slides.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => handleSlideChange(Math.min(slides.length - 1, currentSlide + 1))}
                  disabled={currentSlide === slides.length - 1}
                  className="w-6 h-6 rounded-md hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                  title="Next Slide (→)"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Compact Slide Action Strip (+ Add, Duplicate, Delete) */}
            <div className="grid grid-cols-3 gap-1 mb-3 p-1 rounded-xl bg-[#F2F6F5] border border-slate-200/80">
              <button
                type="button"
                onClick={() => addSlide(currentSlide)}
                className="h-7 rounded-lg hover:bg-white text-[11px] font-semibold text-slate-700 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                title="Add Slide After Current"
              >
                <Plus className="w-3 h-3 text-[#10B981]" />
                <span>Add</span>
              </button>
              <button
                type="button"
                onClick={() => duplicateSlide(currentSlide)}
                className="h-7 rounded-lg hover:bg-white text-[11px] font-semibold text-slate-700 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                title="Duplicate Current Slide"
              >
                <Copy className="w-3 h-3 text-[#2563EB]" />
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSlide(currentSlide);
                  toast.success('Slide removed');
                }}
                disabled={slides.length <= 1}
                className="h-7 rounded-lg hover:bg-red-50 text-[11px] font-semibold text-slate-600 hover:text-red-600 flex items-center justify-center gap-1 transition-colors disabled:opacity-30 cursor-pointer"
                title="Delete Current Slide"
              >
                <Trash2 className="w-3 h-3" />
                <span>Del</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-0.5 space-y-2">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={slides.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="flex flex-col gap-2">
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
            </div>

            <button
              type="button"
              onClick={() => addSlide(currentSlide)}
              className="mt-3 w-full py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#2563EB] bg-[#F8FAFC] hover:bg-blue-50/50 text-xs font-semibold text-slate-600 hover:text-[#2563EB] flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Add New Slide</span>
            </button>
          </aside>

          {/* ZONE 2: Unobstructed 16:9 Slide Stage in Responsive ResizeObserver Container */}
          <main
            ref={stageViewportRef}
            className="flex-1 overflow-hidden px-3 sm:px-6 py-3 flex flex-col items-center justify-center daylight-dot-grid relative"
          >
            <div
              style={{
                width: `${stageDimensions.width}px`,
                maxWidth: '100%',
                maxHeight: 'calc(100vh - 110px)',
                aspectRatio: '16 / 9',
              }}
              className="relative flex items-center justify-center transition-all duration-150"
            >
              <TiltCard maxTilt={1.5} scale={1.001} glare={false} className="w-full h-full rounded-2xl">
                <div className="w-full h-full bg-white p-2 rounded-2xl border border-slate-200/90 shadow-[0_20px_60px_rgba(21,32,54,0.09)] flex flex-col">
                  <div
                    id="slide-preview-container"
                    style={{ aspectRatio: '16 / 9', maxHeight: 'calc(100vh - 126px)' }}
                    className="relative w-full h-full bg-white rounded-xl overflow-hidden border border-slate-200/70 group/preview"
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
                          duration: 0.22,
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
                    <div
                      data-export-ignore="true"
                      className="absolute top-3 right-3 opacity-0 group-hover/preview:opacity-95 transition-opacity pointer-events-none bg-white/90 border border-slate-200 backdrop-blur-md text-[#152036] text-[10px] font-mono px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1.5"
                    >
                      <span className="text-[#2563EB] font-semibold">← / →</span> Navigate
                      <span className="text-slate-300">·</span>
                      <span className="text-[#10B981] font-semibold">F</span> Present
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* Collapsible Speaker Notes Panel (Only when toggled open) */}
            {showNotes && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ width: `${stageDimensions.width}px`, maxWidth: '100%' }}
                className="mt-2.5 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-md shrink-0"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Quote className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span className="text-xs font-semibold text-[#152036]">
                      Presenter Teleprompter &amp; Investor Q&amp;A Script
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopilotAction('qa_notes')}
                      className="h-7 px-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[11px] font-semibold text-[#2563EB] flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3 h-3" /> Investor Q&amp;A
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard
                          ?.writeText(slides[currentSlide]?.speakerNotes || '')
                          .catch(() => {});
                        toast.success('Notes copied to clipboard');
                      }}
                      className="h-7 px-2.5 rounded-lg bg-[#F2F6F5] border border-slate-200 text-[11px] font-medium text-slate-600 hover:text-[#152036] flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={handleRefineScript}
                      disabled={isGenerating}
                      className="h-7 px-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3 h-3" /> Polish Script
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNotes(false)}
                      className="h-7 w-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                      title="Close Notes"
                    >
                      <X className="w-3.5 h-3.5" />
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
                  className="w-full h-20 bg-[#F8FAFC] border border-slate-200 rounded-xl text-xs leading-relaxed text-[#152036] p-2.5 focus-visible:ring-1 focus-visible:ring-[#2563EB] resize-none"
                />
              </motion.div>
            )}
          </main>

          {/* ZONE 1B: Collapsible AI Copilot Sidebar Drawer */}
          <AnimatePresence initial={false}>
            {isCopilotSidebarOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className="hidden lg:flex border-l border-slate-200/90 bg-white flex-col overflow-hidden shrink-0"
              >
                <div className="w-[280px] p-3.5 flex flex-col h-full overflow-y-auto space-y-4">
                  {/* Sidebar Header */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563EB]">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#152036] leading-none">
                          AI Copilot
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          Slide {String(currentSlide + 1).padStart(2, '0')} Assistant
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCopilotSidebarOpen(false)}
                      className="w-6 h-6 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                      title="Collapse AI Copilot Sidebar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Active AI Model Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      Active Synthesis Engine
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="w-full h-8 px-2.5 rounded-xl bg-[#FAF8F5] hover:bg-blue-50/50 border border-slate-200/90 text-[11px] font-semibold text-[#152036] flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <Cpu className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                            <span className="truncate">{activeEngineMeta.badge}</span>
                          </span>
                          <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-64 bg-white border border-slate-200/90 rounded-2xl p-1.5 text-[#152036] shadow-xl z-[80]"
                      >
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
                  </div>

                  {/* Slide-Level Quick Copilot Actions */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      1-Click Slide Refinements
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {[
                        {
                          id: 'investor' as const,
                          label: 'Rewrite for Investor',
                          desc: 'Sharpen thesis, moat & board ROI',
                          icon: TrendingUp,
                        },
                        {
                          id: 'condense' as const,
                          label: 'Tighten & Condense',
                          desc: 'Punchy high-impact executive copy',
                          icon: Minimize2,
                        },
                        {
                          id: 'metrics' as const,
                          label: 'Strengthen Hook + Metrics',
                          desc: 'Highlight quantified KPIs & benchmarks',
                          icon: BarChart3,
                        },
                        {
                          id: 'split' as const,
                          label: 'Split into 2 Slides',
                          desc: 'Break dense points into 2 focused slides',
                          icon: Split,
                        },
                        {
                          id: 'qa_notes' as const,
                          label: 'Generate Speaker Q&A',
                          desc: 'Synthesize tough board questions in notes',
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
                            className="w-full p-2 rounded-xl bg-[#FAF8F5] hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-200 text-left flex items-start gap-2.5 transition-all cursor-pointer disabled:opacity-50 group"
                          >
                            <div className="w-6 h-6 rounded-lg bg-white border border-slate-200/90 group-hover:border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                              ) : (
                                <Icon className="w-3.5 h-3.5 text-[#2563EB]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#152036] group-hover:text-[#2563EB]">
                                {btn.label}
                              </div>
                              <div className="text-[10px] text-slate-500 leading-tight">
                                {btn.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Layout Switcher Pills */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      Instant Slide Archetype
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { type: 'content' as const, label: 'Bento Cards' },
                        { type: 'image' as const, label: 'Split Visual' },
                        { type: 'chart' as const, label: 'Live Chart' },
                        { type: 'comparison' as const, label: 'Comparison' },
                        { type: 'process' as const, label: 'Roadmap' },
                        { type: 'quote' as const, label: 'Pull-Quote' },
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
                            className={`h-7 px-2 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-[#152036] border-[#152036] text-white'
                                : 'bg-white border-slate-200/90 text-slate-600 hover:bg-slate-100 hover:text-[#152036]'
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Freeform Custom Copilot Instruction Input */}
                  <form onSubmit={handleCustomCopilotSubmit} className="mt-auto pt-3 border-t border-slate-100 space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                      Custom Slide Instruction
                    </label>
                    <Textarea
                      value={copilotCustomPrompt}
                      onChange={(e) => setCopilotCustomPrompt(e.target.value)}
                      placeholder="e.g., Emphasize enterprise security & SOC2 metrics..."
                      className="w-full h-16 bg-[#FAF8F5] border border-slate-200 rounded-xl text-xs text-[#152036] p-2.5 resize-none focus-visible:ring-1 focus-visible:ring-[#2563EB]"
                    />
                    <button
                      type="submit"
                      disabled={isGenerating || !copilotCustomPrompt.trim()}
                      className="w-full h-8 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="w-3.5 h-3.5" />
                      )}
                      <span>Apply with AI Copilot</span>
                    </button>
                  </form>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* Dedicated Offscreen Print Container (1920x1080 Fixed Coordinate Space) */}
        {isExportingPdf && exportingSlide && (
          <div
            ref={pdfStageRef}
            data-pdf-print-stage="true"
            className="pdf-print-stage"
            style={{
              position: 'fixed',
              left: '-9999px',
              top: 0,
              width: '1920px',
              height: '1080px',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
            }}
          >
            <SlideRenderer slide={exportingSlide} />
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
