import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { SlideContentItem, SlideImageBlock } from '../types';
import {
  storageService,
  compactSlidesForStorage,
  type AccountPlan,
  type BrandKit,
} from '../lib/storageService';
import { generateProceduralSlideImage } from '../lib/proceduralImageGenerator';
import {
  convertContentToKpiCards,
  synthesizeSlideCallout,
  type FontPairId,
  type SlideDensity,
  type SlideCardVariant,
  type SlideLayoutStructure,
} from '../lib/slideFormatUtils';

const memoryFallbackStorage = new Map<string, string>();

const safeStateStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      const val = localStorage.getItem(name);
      if (val && val.length > 80000) {
        storageService.reclaimStorageQuota();
        return localStorage.getItem(name) ?? val;
      }
      return val ?? memoryFallbackStorage.get(name) ?? null;
    } catch {
      return memoryFallbackStorage.get(name) ?? null;
    }
  },
  setItem: (name: string, value: string): void => {
    memoryFallbackStorage.set(name, value);
    try {
      localStorage.setItem(name, value);
    } catch {
      storageService.reclaimStorageQuota();
      try {
        localStorage.setItem(name, value);
      } catch {
        // Quota still full; kept safely in memoryFallbackStorage without throwing
      }
    }
  },
  removeItem: (name: string): void => {
    memoryFallbackStorage.delete(name);
    try {
      localStorage.removeItem(name);
    } catch {
      // Ignore storage removal errors
    }
  },
};

export type { SlideContentItem, SlideImageBlock };

export type AIModelEngine =
  | 'gemini-2.5-flash'
  | 'gemini-2.5-pro'
  | 'claude-3.7-sonnet'
  | 'deepseek-r1';

export type SlideChartType = 'bar' | 'line' | 'area' | 'pie';

export const AI_ENGINE_OPTIONS: {
  id: AIModelEngine;
  name: string;
  badge: string;
  provider: string;
  description: string;
}[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash (Ultra-Fast)',
    badge: 'Gemini 2.5 Flash',
    provider: 'Google DeepMind',
    description: 'Sub-second executive slide structuring & visual layout synthesis',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro (Deep Reasoning)',
    badge: 'Gemini 2.5 Pro',
    provider: 'Google DeepMind',
    description: 'Multi-layered strategic reasoning, board-level thesis & deep architecture',
  },
  {
    id: 'claude-3.7-sonnet',
    name: 'Claude 3.7 Sonnet (Executive Narrative)',
    badge: 'Claude 3.7 Sonnet',
    provider: 'Anthropic',
    description: 'High-conviction editorial prose, persuasive storytelling & crisp typography',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1 (Analytical & Telemetry)',
    badge: 'DeepSeek R1',
    provider: 'DeepSeek',
    description: 'Quantitative KPIs, financial modeling, and data-dense telemetry benchmarks',
  },
];

function ensureSlideVisuals(
  slides: Slide[],
  template: string = 'editorial',
  forceRefreshProcedural: boolean = false
): Slide[] {
  if (!Array.isArray(slides)) return [];
  return slides.map((slide) => {
    const prompt =
      slide.imagePrompt ||
      `${slide.title || 'System Architecture & Visual Flow'} — ${
        Array.isArray(slide.content) && typeof slide.content[0] === 'string'
          ? slide.content[0]
          : '3D Isometric Visual'
      }`;
    const stylePreset = slide.visualStyle || 'System Architecture Diagram';
    const needsVisual =
      slide.type === 'image' ||
      slide.layout === 'split-right' ||
      slide.layout === 'split-left';

    if (
      needsVisual &&
      !slide.icon &&
      !slide.isCustomImage &&
      (!slide.image ||
        slide.image.startsWith('data:image/svg+xml') ||
        slide.image.includes('pollinations.ai') ||
        (forceRefreshProcedural &&
          slide.image.startsWith('data:image/png') &&
          !slide.image.includes('unsplash.com')))
    ) {
      return {
        ...slide,
        imagePrompt: prompt,
        image: generateProceduralSlideImage(prompt, template, stylePreset),
      };
    }
    return slide;
  });
}

export interface Slide {
  id: number;
  title: string;
  content: SlideContentItem[];
  type:
    | 'title'
    | 'content'
    | 'bullet'
    | 'quote'
    | 'image'
    | 'chart'
    | 'timeline'
    | 'comparison'
    | 'process'
    | 'conclusion'
    | 'quiz'
    | 'perspective';
  originalType?:
    | 'title'
    | 'content'
    | 'bullet'
    | 'quote'
    | 'image'
    | 'chart'
    | 'timeline'
    | 'comparison'
    | 'process'
    | 'conclusion'
    | 'quiz'
    | 'perspective';
  layout: string;
  fontPair?: FontPairId;
  density?: SlideDensity;
  cardVariant?: SlideCardVariant;
  kicker?: string;
  callout?: string;
  visualStyle?: string;
  imagePrompt?: string;
  stockKeywords?: string;
  image?: string;
  isCustomImage?: boolean;
  icon?: string;
  speakerNotes?: string;
  chartData?: { label: string; value: number }[];
  chartType?: SlideChartType;
  correctAnswer?: number;
}

export interface Presentation {
  id: string;
  topic: string;
  description: string;
  slides: Slide[];
  selectedTemplate: string;
  aiEngine?: AIModelEngine;
  createdAt: number;
  updatedAt: number;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  organization?: string;
  plan?: AccountPlan;
  defaultTone?: string;
  defaultTheme?: string;
}

interface SlideState {
  view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing';
  user: User | null;
  presentations: Presentation[];
  currentPresentationId: string | null;

  slides: Slide[];
  currentSlide: number;
  topic: string;
  description: string;
  selectedTemplate: string;
  selectedModel: AIModelEngine;
  brandKit: BrandKit;
  isPresenterMode: boolean;

  setView: (view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
  setUser: (user: User | null) => void;
  setSlides: (slides: Slide[]) => void;
  setCurrentSlide: (index: number) => void;
  setTopic: (topic: string) => void;
  setDescription: (desc: string) => void;
  setSelectedTemplate: (template: string) => void;
  setSelectedModel: (model: AIModelEngine) => void;
  setBrandKit: (kit: Partial<BrandKit>) => void;
  applyBrandKitToAllSlides: () => void;
  setPresenterMode: (isPresenter: boolean) => void;

  // Dashboard & Persistence Actions
  savePresentation: () => void;
  loadPresentation: (id: string) => void;
  deletePresentation: (id: string) => void;
  createNewPresentation: () => void;
  logout: () => void;

  updateSlideTitle: (id: number, title: string) => void;
  updateSlideContent: (id: number, content: SlideContentItem[]) => void;
  updateSlideContentItem: (id: number, index: number, item: SlideContentItem) => void;
  updateSlideNotes: (id: number, speakerNotes: string) => void;
  insertSlideImageBlock: (id: number, imageBlock: SlideImageBlock, index?: number) => void;
  removeSlideContentItem: (id: number, index: number) => void;
  updateSlideImageBlockCaption: (id: number, index: number, caption: string) => void;
  updateSlideImage: (id: number, imageBase64: string) => void;
  updateSlideIcon: (id: number, icon: string) => void;
  updateSlideImagePrompt: (id: number, prompt: string) => void;
  updateChartData: (id: number, data: { label: string; value: number }[]) => void;
  updateChartType: (id: number, chartType: SlideChartType) => void;
  updateSlideType: (id: number, type: Slide['type']) => void;
  updateSlideLayout: (id: number, layout: SlideLayoutStructure | string) => void;
  updateSlideFormatting: (
    id: number,
    updates: Partial<
      Pick<
        Slide,
        'fontPair' | 'density' | 'cardVariant' | 'kicker' | 'callout' | 'visualStyle' | 'layout'
      >
    >
  ) => void;
  applyFormattingToAllSlides: (
    updates: Partial<Pick<Slide, 'fontPair' | 'density' | 'cardVariant'>>
  ) => void;
  generateSlideVisualByStyle: (
    id: number,
    style: string,
    placement?: 'split-right' | 'split-left' | 'image-slide'
  ) => void;
  polishDeckSmartStyle: () => void;
  morphSlideLayout: (id: number, targetType: Slide['type']) => void;
  splitSlideIntoTwo: (index: number) => void;
  addSlide: (afterIndex: number) => void;
  deleteSlide: (index: number) => void;
  duplicateSlide: (index: number) => void;
  moveSlide: (oldIndex: number, newIndex: number) => void;
  reset: () => void;
}

export const useSlideStore = create<SlideState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      user: storageService.getUserSession(),
      presentations: storageService.getSavedDecks(),
      currentPresentationId: null,

      slides: [],
      currentSlide: 0,
      topic: '',
      description: '',
      selectedTemplate: 'editorial',
      selectedModel: 'gemini-2.5-flash',
      brandKit: storageService.getBrandKit(),
      isPresenterMode: false,

      setView: (view) => set({ view }),
      setUser: (user) =>
        set((state) => ({
          user,
          presentations: storageService.getSavedDecks(),
          brandKit: storageService.getBrandKit(),
          selectedTemplate: user?.defaultTheme || state.selectedTemplate || 'editorial',
        })),
      setSlides: (slides) =>
        set((state) => ({
          slides: ensureSlideVisuals(slides, state.selectedTemplate),
        })),
      setCurrentSlide: (currentSlide) => set({ currentSlide }),
      setTopic: (topic) => set({ topic }),
      setDescription: (description) => set({ description }),
      setSelectedTemplate: (selectedTemplate) => {
        set((state) => ({
          selectedTemplate,
          slides: ensureSlideVisuals(state.slides, selectedTemplate, true),
        }));
        if (get().slides.length > 0) {
          get().savePresentation();
        }
      },
      setSelectedModel: (selectedModel) => set({ selectedModel }),
      setBrandKit: (kitUpdates) => {
        const updated = storageService.saveBrandKit(kitUpdates);
        set({ brandKit: updated });
      },
      applyBrandKitToAllSlides: () => {
        const currentKit = get().brandKit;
        const enabledKit = storageService.saveBrandKit({ ...currentKit, enabled: true });
        set((state) => ({
          brandKit: enabledKit,
          slides: state.slides.map((slide) => ({
            ...slide,
          })),
        }));
        if (get().slides.length > 0) {
          get().savePresentation();
        }
      },
      setPresenterMode: (isPresenterMode) => set({ isPresenterMode }),

      savePresentation: () => {
        const {
          slides,
          topic,
          description,
          selectedTemplate,
          selectedModel,
          currentPresentationId,
          presentations,
        } = get();
        if (slides.length === 0) return;

        const now = Date.now();
        const id =
          currentPresentationId ||
          `deck-${now}-${Math.random().toString(36).substring(2, 7)}`;

        const newPresentation: Presentation = {
          id,
          topic: topic || 'Untitled Presentation',
          description: description || '',
          slides: ensureSlideVisuals(slides, selectedTemplate || 'editorial'),
          selectedTemplate: selectedTemplate || 'editorial',
          aiEngine: selectedModel,
          createdAt: presentations.find((p) => p.id === id)?.createdAt || now,
          updatedAt: now,
        };

        storageService.saveDeck(newPresentation);
        const allDecks = storageService.getSavedDecks();

        set({
          presentations: allDecks,
          currentPresentationId: id,
        });
      },

      loadPresentation: (id: string) => {
        const allDecks = storageService.getSavedDecks();
        const presentation =
          allDecks.find((p) => p.id === id) ||
          get().presentations.find((p) => p.id === id);
        if (presentation) {
          set({
            currentPresentationId: id,
            slides: ensureSlideVisuals(presentation.slides, presentation.selectedTemplate),
            topic: presentation.topic,
            description: presentation.description,
            selectedTemplate: presentation.selectedTemplate,
            selectedModel: presentation.aiEngine || get().selectedModel || 'gemini-2.5-flash',
            currentSlide: 0,
            presentations: allDecks,
          });
        }
      },

      deletePresentation: (id: string) => {
        storageService.deleteDeck(id);
        const allDecks = storageService.getSavedDecks();
        set((state) => ({
          presentations: allDecks,
          currentPresentationId:
            state.currentPresentationId === id ? null : state.currentPresentationId,
        }));
      },

      createNewPresentation: () => {
        set({
          currentPresentationId: null,
          slides: [],
          topic: '',
          description: '',
          selectedTemplate: 'editorial',
          currentSlide: 0,
        });
      },

      logout: () => {
        storageService.clearUserSession();
        set({
          user: null,
          presentations: storageService.getSavedDecks(),
          view: 'landing',
        });
      },

      updateSlideTitle: (id, title) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, title } : slide
          ),
        }));
        get().savePresentation();
      },

      updateSlideContent: (id, content) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, content } : slide
          ),
        }));
        get().savePresentation();
      },

      updateSlideContentItem: (id, index, item) => {
        set((state) => ({
          slides: state.slides.map((slide) => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              newContent[index] = item;
              return { ...slide, content: newContent };
            }
            return slide;
          }),
        }));
        get().savePresentation();
      },

      updateSlideNotes: (id, speakerNotes) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, speakerNotes } : slide
          ),
        }));
        get().savePresentation();
      },

      insertSlideImageBlock: (id, imageBlock, index) => {
        set((state) => ({
          slides: state.slides.map((slide) => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              if (
                typeof index === 'number' &&
                index >= 0 &&
                index <= newContent.length
              ) {
                newContent.splice(index, 0, imageBlock);
              } else {
                newContent.push(imageBlock);
              }
              return { ...slide, content: newContent };
            }
            return slide;
          }),
        }));
        get().savePresentation();
      },

      removeSlideContentItem: (id, index) => {
        set((state) => ({
          slides: state.slides.map((slide) => {
            if (slide.id === id) {
              const newContent =
                state.slides
                  .find((s) => s.id === id)
                  ?.content.filter((_, i) => i !== index) || [];
              return { ...slide, content: newContent };
            }
            return slide;
          }),
        }));
        get().savePresentation();
      },

      updateSlideImageBlockCaption: (id, index, caption) => {
        set((state) => ({
          slides: state.slides.map((slide) => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              const target = newContent[index];
              if (target && typeof target === 'object' && target.type === 'image') {
                newContent[index] = { ...target, caption };
              }
              return { ...slide, content: newContent };
            }
            return slide;
          }),
        }));
        get().savePresentation();
      },

      updateSlideImage: (id, imageBase64) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id
              ? { ...slide, image: imageBase64, isCustomImage: true, icon: undefined }
              : slide
          ),
        }));
        get().savePresentation();
      },

      updateSlideIcon: (id, icon) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, icon } : slide
          ),
        }));
        get().savePresentation();
      },

      updateSlideImagePrompt: (id, prompt) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, imagePrompt: prompt } : slide
          ),
        }));
        get().savePresentation();
      },

      updateChartData: (id, chartData) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, chartData } : slide
          ),
        }));
        get().savePresentation();
      },

      updateChartType: (id, chartType) => {
        set((state) => ({
          slides: state.slides.map((slide) =>
            slide.id === id ? { ...slide, chartType } : slide
          ),
        }));
        get().savePresentation();
      },

      updateSlideType: (id, type) => {
        get().morphSlideLayout(id, type);
      },

      updateSlideLayout: (id, layout) => {
        set((state) => {
          const updated = state.slides.map((slide) => {
            if (slide.id !== id) return slide;
            let nextContent = slide.content;
            if (layout === 'kpi-cards') {
              nextContent = convertContentToKpiCards(slide.content, slide.title);
            }
            return {
              ...slide,
              layout,
              content: nextContent,
            };
          });
          return {
            slides: ensureSlideVisuals(updated, state.selectedTemplate),
          };
        });
        get().savePresentation();
      },

      updateSlideFormatting: (id, updates) => {
        set((state) => {
          const updated = state.slides.map((slide) =>
            slide.id === id ? { ...slide, ...updates } : slide
          );
          return {
            slides: ensureSlideVisuals(updated, state.selectedTemplate),
          };
        });
        get().savePresentation();
      },

      applyFormattingToAllSlides: (updates) => {
        set((state) => ({
          slides: state.slides.map((slide) => ({
            ...slide,
            ...updates,
          })),
        }));
        get().savePresentation();
      },

      generateSlideVisualByStyle: (id, style, placement = 'split-right') => {
        set((state) => {
          const updated = state.slides.map((slide) => {
            if (slide.id !== id) return slide;
            const prompt =
              slide.imagePrompt ||
              `${slide.title || state.topic || 'System Architecture'} — ${style}`;
            const imgDataUrl = generateProceduralSlideImage(
              prompt,
              state.selectedTemplate || 'editorial',
              style
            );
            return {
              ...slide,
              visualStyle: style,
              imagePrompt: prompt,
              image: imgDataUrl,
              icon: undefined,
              type: placement === 'image-slide' ? 'image' : slide.type,
              layout:
                placement === 'image-slide'
                  ? 'split-right'
                  : placement || slide.layout || 'split-right',
            };
          });
          return { slides: updated };
        });
        get().savePresentation();
      },

      polishDeckSmartStyle: () => {
        set((state) => {
          const styleCycle = [
            '3D Isometric Render',
            'System Architecture Diagram',
            'Bento Telemetry Infographic',
            'Editorial Photography',
            'Abstract Data Art',
          ];
          const polished = state.slides.map((slide, idx) => {
            const kickerText =
              slide.kicker ||
              `${String(idx + 1).padStart(2, '0')} · ${
                slide.type === 'title'
                  ? 'EXECUTIVE BRIEFING'
                  : slide.type === 'chart'
                  ? 'QUANTITATIVE TELEMETRY'
                  : slide.type === 'comparison'
                  ? 'ARCHITECTURAL CONTRAST'
                  : slide.type === 'process' || slide.type === 'timeline'
                  ? 'EXECUTION ROADMAP'
                  : slide.type === 'conclusion'
                  ? 'STRATEGIC SUMMARY'
                  : 'CORE ARCHITECTURE'
              }`;

            const firstItemStr =
              Array.isArray(slide.content) && typeof slide.content[0] === 'string'
                ? slide.content[0]
                : '';

            const calloutText =
              slide.callout ||
              (slide.type !== 'title' && slide.type !== 'quote'
                ? synthesizeSlideCallout(slide.title, firstItemStr, state.topic)
                : undefined);

            let nextLayout = slide.layout;
            let nextContent = slide.content;
            const stylePreset = slide.visualStyle || styleCycle[idx % styleCycle.length];

            if (slide.type === 'bullet' || slide.type === 'content') {
              if (idx % 3 === 1) {
                nextLayout = 'kpi-cards';
                nextContent = convertContentToKpiCards(slide.content, slide.title);
              } else if (idx % 3 === 2) {
                nextLayout = 'split-right';
              } else {
                nextLayout = 'bento-grid';
              }
            } else if (slide.type === 'image') {
              nextLayout = idx % 2 === 0 ? 'split-right' : 'split-left';
            }

            const needsImg =
              slide.type === 'image' ||
              nextLayout === 'split-right' ||
              nextLayout === 'split-left';
            const prompt =
              slide.imagePrompt ||
              `${slide.title || state.topic || 'System Architecture'} — ${stylePreset}`;

            return {
              ...slide,
              kicker: kickerText,
              callout: calloutText,
              layout: nextLayout,
              content: nextContent,
              visualStyle: stylePreset,
              imagePrompt: prompt,
              image: needsImg
                ? slide.image ||
                  generateProceduralSlideImage(
                    prompt,
                    state.selectedTemplate || 'editorial',
                    stylePreset
                  )
                : slide.image,
            };
          });

          return {
            slides: ensureSlideVisuals(polished, state.selectedTemplate),
          };
        });
        get().savePresentation();
      },

      // Feature 7: Instant Slide Layout Morphing without losing any headline, bullet, or metric content
      morphSlideLayout: (id, targetType) => {
        set((state) => {
          const updatedSlides = state.slides.map((slide) => {
            if (slide.id !== id) return slide;

            const existingStrings = (slide.content || [])
              .map((c) => (typeof c === 'string' ? c : c?.caption || c?.prompt || ''))
              .filter(Boolean);

            const paddedContent =
              existingStrings.length > 0
                ? [...existingStrings]
                : [
                    `Core architecture and strategic driver for ${slide.title || state.topic || 'this initiative'}`,
                    'Measurable velocity gains and automated governance across teams',
                    'Predictable execution milestones backed by real-time telemetry',
                  ];

            // Ensure Quiz has 1 question + 4 options
            if (targetType === 'quiz') {
              const question = paddedContent[0]?.endsWith('?')
                ? paddedContent[0]
                : `Which strategic lever drives the highest impact for ${slide.title || 'this initiative'}?`;
              const opts = [
                paddedContent[1] || 'Standardizing core architecture & real-time telemetry',
                paddedContent[2] || 'Accelerating cross-functional execution velocity',
                paddedContent[3] || 'Deferring governance reviews to post-rollout',
                paddedContent[4] || 'Maintaining fragmented legacy workflows',
              ];
              return {
                ...slide,
                type: targetType,
                content: [question, ...opts],
                correctAnswer: slide.correctAnswer || 1,
              };
            }

            // Ensure Comparison has at least 2 strong contrasting items
            if (targetType === 'comparison' && paddedContent.length < 2) {
              paddedContent.push(
                'Modern Architecture: Unified real-time orchestration, automated telemetry, and accelerated delivery.'
              );
            }

            // Ensure Perspective / Process has at least 3 items
            if (
              (targetType === 'perspective' ||
                targetType === 'process' ||
                targetType === 'timeline') &&
              paddedContent.length < 3
            ) {
              while (paddedContent.length < 3) {
                paddedContent.push(
                  `Phase 0${paddedContent.length + 1}: Scale execution & validate telemetry benchmarks across production cohorts.`
                );
              }
            }

            // Ensure Quote has quote + attribution
            if (targetType === 'quote') {
              const quoteLine = paddedContent[0]?.startsWith('"')
                ? paddedContent[0]
                : `"${paddedContent[0]}"`;
              const authorLine =
                paddedContent[1] || `${state.topic || 'Executive Briefing'} · Strategic Thesis`;
              return {
                ...slide,
                type: targetType,
                content: [quoteLine, authorLine, ...paddedContent.slice(2)],
              };
            }

            // Ensure Chart always preserves or synthesizes chartData from existing metrics
            const chartData =
              Array.isArray(slide.chartData) && slide.chartData.length >= 2
                ? slide.chartData
                : [
                    { label: 'Q1 Baseline', value: 42 },
                    { label: 'Q2 Automation', value: 78 },
                    { label: 'Q3 Expansion', value: 124 },
                    { label: 'Q4 Target', value: 186 },
                  ];

            return {
              ...slide,
              type: targetType,
              content: slide.content && slide.content.length > 0 ? slide.content : paddedContent,
              chartData,
              chartType: slide.chartType || 'bar',
            };
          });

          return {
            slides: ensureSlideVisuals(updatedSlides, state.selectedTemplate),
          };
        });
        get().savePresentation();
      },

      // Feature 5: Split active slide into 2 focused slides
      splitSlideIntoTwo: (index) => {
        set((state) => {
          const target = state.slides[index];
          if (!target) return state;

          const items = Array.isArray(target.content) ? target.content : [];
          const mid = Math.max(1, Math.ceil(items.length / 2));
          const firstHalf =
            items.slice(0, mid).length > 0
              ? items.slice(0, mid)
              : ['Core strategic driver & foundational architecture'];
          const secondHalf =
            items.slice(mid).length > 0
              ? items.slice(mid)
              : [
                  'Implementation roadmap & measurable operational telemetry',
                  'Cross-functional alignment and next-quarter execution targets',
                ];

          const updatedFirst: Slide = {
            ...target,
            title: `${target.title} (Part I: Strategy)`,
            content: firstHalf,
          };

          const newSecond: Slide = {
            ...target,
            id: Date.now(),
            title: `${target.title.replace(/\s*\(Part I.*\)$/i, '')} (Part II: Execution)`,
            type: target.type === 'title' ? 'content' : target.type,
            content: secondHalf,
            speakerNotes: `Continuation of ${target.title}, focusing on execution milestones and measurable impact.`,
          };

          const newSlides = [...state.slides];
          newSlides[index] = updatedFirst;
          newSlides.splice(index + 1, 0, newSecond);

          return {
            slides: ensureSlideVisuals(newSlides, state.selectedTemplate),
            currentSlide: index + 1,
          };
        });
        get().savePresentation();
      },

      addSlide: (afterIndex) => {
        set((state) => {
          const newId = Date.now();
          const newSlide: Slide = {
            id: newId,
            title: 'New Slide',
            content: ['Add your content here'],
            type: 'content',
            layout: 'left',
            speakerNotes: '',
          };
          const newSlides = [...state.slides];
          newSlides.splice(afterIndex + 1, 0, newSlide);
          return { slides: newSlides, currentSlide: afterIndex + 1 };
        });
        get().savePresentation();
      },

      deleteSlide: (index) => {
        set((state) => {
          if (state.slides.length <= 1) return state;
          const newSlides = state.slides.filter((_, i) => i !== index);
          const newCurrent = Math.min(state.currentSlide, newSlides.length - 1);
          return { slides: newSlides, currentSlide: newCurrent };
        });
        get().savePresentation();
      },

      duplicateSlide: (index) => {
        set((state) => {
          const original = state.slides[index];
          if (!original) return state;
          const duplicate: Slide = { ...original, id: Date.now() };
          const newSlides = [...state.slides];
          newSlides.splice(index + 1, 0, duplicate);
          return { slides: newSlides, currentSlide: index + 1 };
        });
        get().savePresentation();
      },

      moveSlide: (oldIndex, newIndex) => {
        set((state) => {
          const newSlides = [...state.slides];
          const [movedSlide] = newSlides.splice(oldIndex, 1);
          newSlides.splice(newIndex, 0, movedSlide);
          return { slides: newSlides };
        });
        get().savePresentation();
      },

      reset: () =>
        set({
          currentPresentationId: null,
          slides: [],
          currentSlide: 0,
          topic: '',
          description: '',
          selectedTemplate: 'editorial',
        }),
    }),
    {
      name: 'slideai-storage-v3',
      storage: createJSONStorage(() => safeStateStorage),
      partialize: (state) => ({
        view: state.view,
        currentPresentationId: state.currentPresentationId,
        slides: compactSlidesForStorage(state.slides),
        currentSlide: state.currentSlide,
        topic: state.topic,
        description: state.description,
        selectedTemplate: state.selectedTemplate,
        selectedModel: state.selectedModel,
      }),
      onRehydrateStorage: () => (state) => {
        storageService.reclaimStorageQuota();
        if (state) {
          const activeSession = storageService.getUserSession();
          state.user = activeSession;
          state.presentations = storageService.getSavedDecks();
          state.brandKit = storageService.getBrandKit();
          if (Array.isArray(state.slides) && state.slides.length > 0) {
            state.slides = ensureSlideVisuals(state.slides, state.selectedTemplate, true);
          }
        }
      },
    }
  )
);
