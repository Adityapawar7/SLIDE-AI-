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
  SmartDiagramSlide,
  BackgroundDecor,
  themes,
} from './slides';
import { EditableText } from './EditableText';
import { Quote } from 'lucide-react';
import { resolveSmartDiagramLayout } from '@/lib/smartDiagramUtils';

interface SlideRendererProps {
  slide: Slide;
}

function QuoteSlide({ slide }: { slide: Slide }) {
  const { selectedTemplate, updateSlideTitle, updateSlideContentItem } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aesthetics;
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
      className="p-14 h-full flex flex-col justify-between relative overflow-hidden bg-[#FA541C]"
      style={{ fontFamily: theme.font }}
    >
      {/* High-Contrast Section Divider / Editorial Quote Slide */}
      <BackgroundDecor
        selectedTemplate={selectedTemplate}
        slideId={slide.id}
        variant="contrast"
      />

      <div className="relative z-10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#FAF6EF] flex items-center justify-center text-[#FA541C] shadow-sm">
          <Quote className="w-5 h-5" />
        </div>
        <EditableText
          as="span"
          initialValue={slide.title || '04 · HIGH-CONTRAST SECTION DIVIDER'}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          className="text-xs font-mono uppercase tracking-widest font-extrabold px-3.5 py-1 rounded-full bg-white/20 text-white border border-white/30"
        />
      </div>

      <div className="relative z-10 my-auto max-w-4xl">
        <EditableText
          as="blockquote"
          initialValue={quoteText}
          onSave={(val) => updateSlideContentItem(slide.id, 0, val)}
          style={{ fontWeight: 800 }}
          className="text-4xl md:text-5xl font-extrabold leading-[1.14] tracking-tight text-white"
        />
      </div>

      <div className="relative z-10 pt-5 border-t border-white/25 flex items-center justify-between">
        <EditableText
          as="p"
          initialValue={attribution}
          onSave={(val) => updateSlideContentItem(slide.id, 1, val)}
          className="text-lg font-bold text-[#FAF6EF]"
        />
      </div>
    </div>
  );
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  if (!slide || typeof slide !== 'object') {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-[#78716C] font-mono text-sm bg-[#FAF6EF]">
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

  const smartLayout = resolveSmartDiagramLayout(safeSlide);
  if (smartLayout) {
    return <SmartDiagramSlide slide={safeSlide} layoutId={smartLayout} />;
  }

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
