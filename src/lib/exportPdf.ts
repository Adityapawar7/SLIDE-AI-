import type { Slide as StoreSlide } from '../store/slideStore';
import { themes } from '../components/slides/SlideTheme';

export interface PdfExportProgress {
  current: number;
  total: number;
}

/**
 * Robust, universal dynamic resolver for jsPDF constructor in Vite / ESM / CommonJS
 */
async function getJsPdfConstructor(): Promise<any> {
  try {
    const jspdfModule = await import('jspdf');
    if (typeof (jspdfModule as any).jsPDF === 'function') {
      return (jspdfModule as any).jsPDF;
    }
    if (typeof (jspdfModule as any).default === 'function') {
      return (jspdfModule as any).default;
    }
    if (typeof (jspdfModule as any).default?.jsPDF === 'function') {
      return (jspdfModule as any).default.jsPDF;
    }
    if (typeof jspdfModule === 'function') {
      return jspdfModule;
    }
  } catch (err) {
    console.warn('Direct jspdf import failed, checking window:', err);
  }

  const win = typeof window !== 'undefined' ? (window as any) : {};
  if (typeof win.jspdf?.jsPDF === 'function') return win.jspdf.jsPDF;
  if (typeof win.jsPDF === 'function') return win.jsPDF;

  throw new Error('Unable to resolve jsPDF constructor. Please verify jspdf package.');
}

/**
 * Robust, universal dynamic resolver for html2canvas function
 */
async function getHtml2Canvas(): Promise<any> {
  try {
    const html2canvasModule = await import('html2canvas');
    if (typeof (html2canvasModule as any).default === 'function') {
      return (html2canvasModule as any).default;
    }
    if (typeof html2canvasModule === 'function') {
      return html2canvasModule;
    }
  } catch (err) {
    console.warn('Direct html2canvas import failed, checking window:', err);
  }

  const win = typeof window !== 'undefined' ? (window as any) : {};
  if (typeof win.html2canvas === 'function') return win.html2canvas;

  throw new Error('Unable to resolve html2canvas function.');
}

/**
 * Clean text from HTML tags for fallback drawing
 */
function stripHtml(html: string): string {
  if (!html) return '';
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

/**
 * Draws a clean vector slide in case HTML capture fails for a particular slide
 */
function drawVectorFallbackSlide(
  pdf: any,
  slide: StoreSlide,
  selectedTemplate: string,
  slideNumber: number,
  totalSlides: number
) {
  const theme = themes[selectedTemplate] || themes.aurora;
  const isDark = theme.isDark ?? true;

  // Background
  const bgColor = isDark ? [15, 15, 26] : [248, 250, 252];
  pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
  pdf.rect(0, 0, 1200, 675, 'F');

  // Accent bar
  pdf.setFillColor(123, 47, 247); // Violet
  pdf.rect(80, 70, 80, 8, 'F');

  // Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(36);
  pdf.setTextColor(isDark ? '#ffffff' : '#0f172a');
  const cleanTitle = stripHtml(slide.title || 'Untitled Slide');
  pdf.text(cleanTitle, 80, 130, { maxWidth: 1040 });

  // Content items
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(20);
  pdf.setTextColor(isDark ? '#c8cddc' : '#475569');

  let yOffset = 210;
  if (Array.isArray(slide.content)) {
    slide.content.forEach((line: any) => {
      const text = typeof line === 'string' ? line : (line?.caption || line?.prompt || '[Image]');
      const cleanLine = stripHtml(text);
      if (cleanLine.trim() && yOffset < 580) {
        pdf.circle(90, yOffset - 6, 4, 'F');
        const lines = pdf.splitTextToSize(cleanLine, 1000);
        pdf.text(lines, 110, yOffset);
        yOffset += lines.length * 28 + 16;
      }
    });
  }

  // Footer / Slide Number
  pdf.setFontSize(12);
  pdf.setTextColor(isDark ? '#788296' : '#94a3b8');
  pdf.text(`Slide ${slideNumber} of ${totalSlides}`, 1120, 635, { align: 'right' });
  pdf.text('SlideAI Presentation', 80, 635);
}

/**
 * Exports the full presentation to a PDF file using jsPDF and html2canvas.
 */
export async function exportPresentationToPdf(
  slides: StoreSlide[],
  topic: string,
  selectedTemplate: string,
  onProgress?: (progress: PdfExportProgress) => void,
  renderSlideCallback?: (slide: StoreSlide, index: number) => Promise<HTMLElement | null>
): Promise<void> {
  if (!slides || slides.length === 0) {
    throw new Error('No slides to export');
  }

  const JsPdfClass = await getJsPdfConstructor();
  const html2canvas = await getHtml2Canvas().catch(() => null);

  const pdf = new JsPdfClass({
    orientation: 'landscape',
    unit: 'px',
    format: [1200, 675],
  });

  const total = slides.length;

  for (let i = 0; i < total; i++) {
    const slide = slides[i];
    if (onProgress) {
      onProgress({ current: i + 1, total });
    }

    if (i > 0) {
      pdf.addPage([1200, 675], 'landscape');
    }

    let captured = false;

    if (renderSlideCallback && html2canvas) {
      try {
        const slideElement = await renderSlideCallback(slide, i);
        if (slideElement) {
          // Allow DOM to settle and images to finish decoding
          await new Promise((r) => setTimeout(r, 200));

          const canvas = await html2canvas(slideElement, {
            width: 1200,
            height: 675,
            scale: 1.5,
            useCORS: true,
            allowTaint: false, // Prevents security errors when exporting canvas
            backgroundColor: null,
            logging: false,
          });

          try {
            const imgData = canvas.toDataURL('image/jpeg', 0.92);
            if (imgData && imgData.length > 50) {
              pdf.addImage(imgData, 'JPEG', 0, 0, 1200, 675);
              captured = true;
            }
          } catch (dataUrlErr) {
            console.warn('Canvas toDataURL security restriction, using vector fallback', dataUrlErr);
          }
        }
      } catch (err) {
        console.warn(`HTML capture failed for slide ${i + 1}, using vector fallback`, err);
      }
    }

    // Fallback if DOM capture was not used or failed
    if (!captured) {
      drawVectorFallbackSlide(pdf, slide, selectedTemplate, i + 1, total);
    }
  }

  const sanitizedTopic = (topic || 'presentation')
    .replace(/[^a-zA-Z0-9_\-\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');

  pdf.save(`${sanitizedTopic || 'presentation'}.pdf`);
}
