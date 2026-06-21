import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Slide {
  id: number;
  title: string;
  content: string[];
  type: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  originalType?: 'title' | 'content' | 'bullet' | 'quote' | 'image' | 'chart' | 'timeline' | 'comparison' | 'process' | 'conclusion' | 'quiz' | 'perspective';
  layout: string;
  imagePrompt?: string;
  stockKeywords?: string;
  image?: string; // For user uploaded images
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

interface User {
  name: string;
  email: string;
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
  
  // Dashboard Actions
  savePresentation: () => void;
  loadPresentation: (id: string) => void;
  deletePresentation: (id: string) => void;
  createNewPresentation: () => void;
  logout: () => void;
  
  updateSlideTitle: (id: number, title: string) => void;
  updateSlideContent: (id: number, content: string[]) => void;
  updateSlideContentItem: (id: number, index: number, item: string) => void;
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
      user: null,
      presentations: [],
      currentPresentationId: null,
      
      slides: [],
      currentSlide: 0,
      topic: '',
      description: '',
      selectedTemplate: 'modern',
      isPresenterMode: false,
      
      setView: (view) => set({ view }),
      setUser: (user) => set({ user }),
      setSlides: (slides) => set({ slides }),
      setCurrentSlide: (currentSlide) => set({ currentSlide }),
      setTopic: (topic) => set({ topic }),
      setDescription: (description) => set({ description }),
      setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
      setPresenterMode: (isPresenterMode) => set({ isPresenterMode }),
      
      savePresentation: () => {
        const { slides, topic, description, selectedTemplate, currentPresentationId, presentations } = get();
        if (slides.length === 0) return;

        const now = Date.now();
        const id = currentPresentationId || Math.random().toString(36).substring(7);
        
        const newPresentation: Presentation = {
          id,
          topic,
          description,
          slides,
          selectedTemplate,
          createdAt: presentations.find(p => p.id === id)?.createdAt || now,
          updatedAt: now
        };

        set((state) => ({
          presentations: [
            newPresentation,
            ...state.presentations.filter(p => p.id !== id)
          ],
          currentPresentationId: id
        }));
      },

      loadPresentation: (id: string) => {
        const presentation = get().presentations.find(p => p.id === id);
        if (presentation) {
          set({
            currentPresentationId: id,
            slides: presentation.slides,
            topic: presentation.topic,
            description: presentation.description,
            selectedTemplate: presentation.selectedTemplate,
            currentSlide: 0
          });
        }
      },

      deletePresentation: (id: string) => {
        set((state) => ({
          presentations: state.presentations.filter(p => p.id !== id),
          currentPresentationId: state.currentPresentationId === id ? null : state.currentPresentationId
        }));
      },

      createNewPresentation: () => {
        set({
          currentPresentationId: null,
          slides: [],
          topic: '',
          description: '',
          selectedTemplate: 'modern',
          currentSlide: 0
        });
      },

      logout: () => {
        set({
          user: null,
          presentations: [],
          currentPresentationId: null,
          slides: [],
          currentSlide: 0,
          topic: '',
          description: '',
          selectedTemplate: 'modern'
        });
      },
      
      updateSlideTitle: (id, title) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, title } : slide)
      })),
      
      updateSlideContent: (id, content) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, content } : slide)
      })),

      updateSlideContentItem: (id, index, item) => set((state) => ({
        slides: state.slides.map(slide => {
          if (slide.id === id) {
            const newContent = [...slide.content];
            newContent[index] = item;
            return { ...slide, content: newContent };
          }
          return slide;
        })
      })),
      
      updateSlideImage: (id, imageBase64) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, image: imageBase64, icon: undefined } : slide)
      })),

      updateSlideIcon: (id, icon) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, icon, image: undefined } : slide)
      })),

      updateSlideImagePrompt: (id, prompt) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, imagePrompt: prompt } : slide)
      })),
      
      updateChartData: (id, chartData) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, chartData } : slide)
      })),

      updateSlideType: (id, type) => set((state) => ({
        slides: state.slides.map(slide => slide.id === id ? { ...slide, type, originalType: undefined } : slide)
      })),

      addSlide: (afterIndex) => set((state) => {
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
      }),

      deleteSlide: (index) => set((state) => {
        if (state.slides.length <= 1) return state;
        const newSlides = state.slides.filter((_, i) => i !== index);
        const newCurrent = Math.min(state.currentSlide, newSlides.length - 1);
        return { slides: newSlides, currentSlide: newCurrent };
      }),

      duplicateSlide: (index) => set((state) => {
        const original = state.slides[index];
        if (!original) return state;
        const duplicate: Slide = { ...original, id: Date.now() };
        const newSlides = [...state.slides];
        newSlides.splice(index + 1, 0, duplicate);
        return { slides: newSlides, currentSlide: index + 1 };
      }),
      
      moveSlide: (oldIndex, newIndex) => set((state) => {
        const newSlides = [...state.slides];
        const [movedSlide] = newSlides.splice(oldIndex, 1);
        newSlides.splice(newIndex, 0, movedSlide);
        return { slides: newSlides };
      }),
      
      reset: () => set({ slides: [], currentSlide: 0, topic: '', description: '', selectedTemplate: 'modern' }),
    }),
    {
      name: 'slideai-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
