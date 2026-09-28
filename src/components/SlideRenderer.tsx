import { type Slide } from '@/store/slideStore';
import {
  TitleSlide,
  BulletSlide,
  ContentSlide,
  ChartSlide,
  ImageSlide,
  ProcessSlide,
  TimelineSlide,
  ComparisonSlide,
  PerspectiveSlide,
  ConclusionSlide,
  SimpleSlide,
  QuizSlide
} from './slides';

interface SlideRendererProps {
  slide: Slide;
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  if (!slide || typeof slide !== 'object') {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-on-surface/40 font-mono text-sm">
        Slide unavailable
      </div>
    );
  }

  // Ensure content array is always safe for child slide components
  const safeSlide: Slide = {
    ...slide,
    content: Array.isArray(slide.content) ? slide.content : [],
    title: slide.title || '',
    chartData: Array.isArray(slide.chartData) ? slide.chartData : []
  };

  switch (safeSlide.type) {
    case 'title':
      return <TitleSlide slide={safeSlide} />;
    case 'bullet':
      return <BulletSlide slide={safeSlide} />;
    case 'content':
      return <ContentSlide slide={safeSlide} />;
    case 'chart':
      return <ChartSlide slide={safeSlide} />;
    case 'image':
      return <ImageSlide slide={safeSlide} />;
    case 'process':
      return <ProcessSlide slide={safeSlide} />;
    case 'timeline':
      return <TimelineSlide slide={safeSlide} />;
    case 'comparison':
      return <ComparisonSlide slide={safeSlide} />;
    case 'perspective':
      return <PerspectiveSlide slide={safeSlide} />;
    case 'conclusion':
      return <ConclusionSlide slide={safeSlide} />;
    case 'quiz':
      return <QuizSlide slide={safeSlide} />;
    default:
      return <SimpleSlide slide={safeSlide} />;
  }
}
