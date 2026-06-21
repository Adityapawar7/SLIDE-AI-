/* eslint-disable @typescript-eslint/no-explicit-any */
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
  switch (slide.type) {
    case 'title':
      return <TitleSlide slide={slide} />;
    case 'bullet':
      return <BulletSlide slide={slide} />;
    case 'content':
      return <ContentSlide slide={slide} />;
    case 'chart':
      return <ChartSlide slide={slide} />;
    case 'image':
      return <ImageSlide slide={slide} />;
    case 'process':
      return <ProcessSlide slide={slide} />;
    case 'timeline':
      return <TimelineSlide slide={slide} />;
    case 'comparison':
      return <ComparisonSlide slide={slide} />;
    case 'perspective':
      return <PerspectiveSlide slide={slide} />;
    case 'conclusion':
      return <ConclusionSlide slide={slide} />;
    case 'quiz':
      return <QuizSlide slide={slide} />;
    default:
      return <SimpleSlide slide={slide} />;
  }
}
