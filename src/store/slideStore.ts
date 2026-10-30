import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SlideContentItem, SlideImageBlock } from '../types';
import { storageService, type AccountPlan } from '../lib/storageService';
import { generateProceduralSlideImage } from '../lib/proceduralImageGenerator';

export type { SlideContentItem, SlideImageBlock };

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

    if (
      slide.type === 'image' &&
      (!slide.image ||
        slide.image.startsWith('data:image/svg+xml') ||
        slide.image.includes('unsplash.com') ||
        slide.image.includes('pollinations.ai') ||
        (forceRefreshProcedural && slide.image.startsWith('data:image/png')))
    ) {
      return {
        ...slide,
        imagePrompt: prompt,
        image: generateProceduralSlideImage(prompt, template, 'System Architecture Diagram'),
      };
    }
    return slide;
  });
}

export interface Slide {
  id: number;
  title: string;
  content: SlideContentItem[];
  type: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  originalType?: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  layout: string;
  imagePrompt?: string;
  stockKeywords?: string;
  image?: string; // For user uploaded images or primary slide image
  icon?: string; // For Lucide icons
  speakerNotes?: string;
  chartData?: { label: string, value: number }[];
  correctAnswer?: number;
}

export interface Presentation {
  id: string;
  topic: string;
  description: string;
  slides: Slide[];
  selectedTemplate: string;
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
  isPresenterMode: boolean;
  
  setView: (view: 'landing' | 'editor' | 'dashboard' | 'profile' | 'pricing') => void;
  setUser: (user: User | null) => void;
  setSlides: (slides: Slide[]) => void;
  setCurrentSlide: (index: number) => void;
  setTopic: (topic: string) => void;
  setDescription: (desc: string) => void;
  setSelectedTemplate: (template: string) => void;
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
  insertSlideImageBlock: (id: number, imageBlock: SlideImageBlock, index?: number) => void;
  removeSlideContentItem: (id: number, index: number) => void;
  updateSlideImageBlockCaption: (id: number, index: number, caption: string) => void;
  updateSlideImage: (id: number, imageBase64: string) => void;
  updateSlideIcon: (id: number, icon: string) => void;
  updateSlideImagePrompt: (id: number, prompt: string) => void;
  updateChartData: (id: number, data: { label: string, value: number }[]) => void;
  updateSlideType: (id: number, type: Slide['type']) => void;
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
      isPresenterMode: false,
      
      setView: (view) => set({ view }),
      setUser: (user) =>
        set((state) => ({
          user,
          presentations: storageService.getSavedDecks(),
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
      setPresenterMode: (isPresenterMode) => set({ isPresenterMode }),
      
      savePresentation: () => {
        const { slides, topic, description, selectedTemplate, currentPresentationId, presentations } = get();
        if (slides.length === 0) return;

        const now = Date.now();
        const id = currentPresentationId || `deck-${now}-${Math.random().toString(36).substring(2, 7)}`;
        
        const newPresentation: Presentation = {
          id,
          topic: topic || 'Untitled Presentation',
          description: description || '',
          slides: ensureSlideVisuals(slides, selectedTemplate || 'editorial'),
          selectedTemplate: selectedTemplate || 'editorial',
          createdAt: presentations.find(p => p.id === id)?.createdAt || now,
          updatedAt: now
        };

        storageService.saveDeck(newPresentation);
        const allDecks = storageService.getSavedDecks();

        set({
          presentations: allDecks,
          currentPresentationId: id
        });
      },

      loadPresentation: (id: string) => {
        const allDecks = storageService.getSavedDecks();
        const presentation = allDecks.find(p => p.id === id) || get().presentations.find(p => p.id === id);
        if (presentation) {
          set({
            currentPresentationId: id,
            slides: ensureSlideVisuals(presentation.slides, presentation.selectedTemplate),
            topic: presentation.topic,
            description: presentation.description,
            selectedTemplate: presentation.selectedTemplate,
            currentSlide: 0,
            presentations: allDecks
          });
        }
      },

      deletePresentation: (id: string) => {
        storageService.deleteDeck(id);
        const allDecks = storageService.getSavedDecks();
        set((state) => ({
          presentations: allDecks,
          currentPresentationId: state.currentPresentationId === id ? null : state.currentPresentationId
        }));
      },

      createNewPresentation: () => {
        set({
          currentPresentationId: null,
          slides: [],
          topic: '',
          description: '',
          selectedTemplate: 'editorial',
          currentSlide: 0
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
          slides: state.slides.map(slide => slide.id === id ? { ...slide, title } : slide)
        }));
        get().savePresentation();
      },
      
      updateSlideContent: (id, content) => {
        set((state) => ({
          slides: state.slides.map(slide => slide.id === id ? { ...slide, content } : slide)
        }));
        get().savePresentation();
      },

      updateSlideContentItem: (id, index, item) => {
        set((state) => ({
          slides: state.slides.map(slide => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              newContent[index] = item;
              return { ...slide, content: newContent };
            }
            return slide;
          })
        }));
        get().savePresentation();
      },

      insertSlideImageBlock: (id, imageBlock, index) => {
        set((state) => ({
          slides: state.slides.map(slide => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              if (typeof index === 'number' && index >= 0 && index <= newContent.length) {
                newContent.splice(index, 0, imageBlock);
              } else {
                newContent.push(imageBlock);
              }
              return { ...slide, content: newContent };
            }
            return slide;
          })
        }));
        get().savePresentation();
      },

      removeSlideContentItem: (id, index) => {
        set((state) => ({
          slides: state.slides.map(slide => {
            if (slide.id === id) {
              const newContent = state.slides.find(s => s.id === id)?.content.filter((_, i) => i !== index) || [];
              return { ...slide, content: newContent };
            }
            return slide;
          })
        }));
        get().savePresentation();
      },

      updateSlideImageBlockCaption: (id, index, caption) => {
        set((state) => ({
          slides: state.slides.map(slide => {
            if (slide.id === id) {
              const newContent = [...slide.content];
              const target = newContent[index];
              if (target && typeof target === 'object' && target.type === 'image') {
                newContent[index] = { ...target, caption };
              }
              return { ...slide, content: newContent };
            }
            return slide;
          })
        }));
        get().savePresentation();
      },
      
      updateSlideImage: (id, imageBase64) => {
        set((state) => ({
          slides: state.slides.map(slide => slide.id === id ? { ...slide, image: imageBase64, icon: undefined } : slide)
        }));
        get().savePresentation();
      },

      updateSlideIcon: (id, icon) => {
        set((state) => ({
          slides: state.slides.map(slide => slide.id === id ? { ...slide, icon, image: undefined } : slide)
        }));
        get().savePresentation();
      },

      updateSlideImagePrompt: (id, prompt) => {
        set((state) => ({
          slides: state.slides.map(slide => slide.id === id ? { ...slide, imagePrompt: prompt } : slide)
        }));
        get().savePresentation();
      },
      
      updateChartData: (id, chartData) => {
        set((state) => ({
          slides: state.slides.map(slide => slide.id === id ? { ...slide, chartData } : slide)
        }));
        get().savePresentation();
      },

      updateSlideType: (id, type) => {
        set((state) => ({
          slides: ensureSlideVisuals(
            state.slides.map(slide => slide.id === id ? { ...slide, type, originalType: undefined } : slide),
            state.selectedTemplate
          )
        }));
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
      
      reset: () => set({ currentPresentationId: null, slides: [], currentSlide: 0, topic: '', description: '', selectedTemplate: 'editorial' }),
    }),
    {
      name: 'slideai-storage-v3',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Always sync active user session and user-scoped decks from storageService
          const activeSession = storageService.getUserSession();
          state.user = activeSession;
          state.presentations = storageService.getSavedDecks();
          if (Array.isArray(state.slides) && state.slides.length > 0) {
            state.slides = ensureSlideVisuals(state.slides, state.selectedTemplate, true);
          }
        }
      },
    }
  )
);
