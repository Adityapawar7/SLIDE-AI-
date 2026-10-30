import { type Slide, useSlideStore } from '@/store/slideStore';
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
  QuizSlide,
  BackgroundDecor,
  themes,
} from './slides';
import { EditableText } from './EditableText';
import { Quote } from 'lucide-react';

interface SlideRendererProps {
  slide: Slide;
}

function QuoteSlide({ slide }: { slide: Slide }) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.editorial;
  const quoteText =
    typeof slide.content[0] === 'string'
      ? slide.content[0]
      : slide.content[0]?.caption || slide.title;
  const attribution =
    typeof slide.content[1] === 'string'
      ? slide.content[1]
      : 'Executive Leadership Thesis';

  return (
    <div
      className="p-14 h-full flex flex-col justify-between relative overflow-hidden"
      style={{ fontFamily: theme.font }}
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      <div className="relative z-10 flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-white shadow-md`}
        >
          <Quote className="w-5 h-5" />
        </div>
        <EditableText
          as="span"
          initialValue={slide.title || 'Guiding Principle'}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className={`text-sm font-mono uppercase tracking-widest font-bold ${theme.mutedColor}`}
        />
      </div>

      <div className="relative z-10 my-auto max-w-4xl">
        <EditableText
          as="blockquote"
          initialValue={quoteText}
          onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
          className={`text-4xl md:text-5xl font-bold italic leading-[1.2] tracking-tight ${theme.titleColor}`}
        />
      </div>

      <div className="relative z-10 pt-6 border-t border-current/10 flex items-center justify-between">
        <EditableText
          as="p"
          initialValue={attribution}
          onSave={(val) => updateSlideContentItem(slide.id, 1, val)}
          className={`text-lg font-semibold ${theme.bodyColor}`}
        />
      </div>
    </div>
  );
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  if (!slide || typeof slide !== 'object') {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-on-surface/40 font-mono text-sm">
        Slide unavailable
      </div>
    );
  }

  const safeSlide: Slide = {
    ...slide,
    content: Array.isArray(slide.content) ? slide.content : [],
    title: slide.title || '',
    chartData: Array.isArray(slide.chartData) ? slide.chartData : [],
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
    case 'quote':
      return <QuoteSlide slide={safeSlide} />;
    default:
      return <SimpleSlide slide={safeSlide} />;
  }
}
