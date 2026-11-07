import type { Slide as StoreSlide } from '../store/slideStore';
import { themes } from '../components/slides/SlideTheme';

export interface PdfExportProgress {
  current: number;
  total: number;
}

export const PDF_EXPORT_WIDTH = 1920;
export const PDF_EXPORT_HEIGHT = 1080;
export const PDF_SLIDE_PADDING = '64px 80px';

/**
 * Predicate passed to html2canvas ignoreElements option to skip all editor-only controls
 */
export function shouldIgnoreExportElement(el: Element): boolean {
  if (!el) return false;
  const htmlEl = el as HTMLElement;
  return (
    htmlEl.dataset?.exportIgnore === 'true' ||
    htmlEl.getAttribute?.('data-export-ignore') === 'true'
  );
}

/**
 * Sanitizes a cloned slide DOM tree inside html2canvas onclone so:
 * 1. The stage & slide container strictly enforce 1920x1080 and padding: 64px 80px
 * 2. Any CSS gradient text (-webkit-background-clip: text; color: transparent) is replaced with solid theme accent color
 * 3. Chart containers enforce flex: 1; min-height: 0; margin-bottom: 24px; overflow: visible
 * 4. Chart <input> elements are converted to clean unclipped <span> elements so x-axis labels never slice in half
 * 5. Bottom callout banners wrap cleanly without right-side truncation
 */
export function sanitizeClonedSlideForPdf(
  clonedDoc: Document,
  clonedElement: HTMLElement,
  accentColor: string
): void {
  if (!clonedElement) return;

  // 1. Ensure cloned root container is positioned at (0, 0) in cloned viewport and strictly 1920x1080
  clonedElement.style.setProperty('position', 'fixed', 'important');
  clonedElement.style.setProperty('left', '0px', 'important');
  clonedElement.style.setProperty('top', '0px', 'important');
  clonedElement.style.setProperty('width', `${PDF_EXPORT_WIDTH}px`, 'important');
  clonedElement.style.setProperty('height', `${PDF_EXPORT_HEIGHT}px`, 'important');
  clonedElement.style.setProperty('overflow', 'hidden', 'important');
  clonedElement.style.setProperty('box-sizing', 'border-box', 'important');

  // Enforce strict internal padding grid (padding: 64px 80px) on the slide root container
  const slideRoot = clonedElement.firstElementChild as HTMLElement | null;
  if (slideRoot) {
    slideRoot.style.setProperty('width', `${PDF_EXPORT_WIDTH}px`, 'important');
    slideRoot.style.setProperty('height', `${PDF_EXPORT_HEIGHT}px`, 'important');
    slideRoot.style.setProperty('padding', PDF_SLIDE_PADDING, 'important');
    slideRoot.style.setProperty('box-sizing', 'border-box', 'important');
    slideRoot.style.setProperty('overflow', 'hidden', 'important');
  }

  // 2. Remove all editor-only controls marked with data-export-ignore="true"
  const ignoredNodes = clonedElement.querySelectorAll('[data-export-ignore="true"]');
  ignoredNodes.forEach((node) => {
    (node as HTMLElement).style.display = 'none';
    node.remove();
  });

  // 3. Replace any CSS gradient text (-webkit-background-clip: text; color: transparent) with solid theme accent color
  const allElements = clonedElement.querySelectorAll('*');
  allElements.forEach((node) => {
    const el = node as HTMLElement;
    if (!el.style) return;

    const classStr = typeof el.className === 'string' ? el.className : '';
    const hasGradientTextClass =
      classStr.includes('bg-clip-text') ||
      classStr.includes('text-transparent') ||
      el.dataset?.kpiMetric === 'true';

    const inlineBgClip =
      el.style.webkitBackgroundClip === 'text' || el.style.backgroundClip === 'text';

    if (hasGradientTextClass || inlineBgClip) {
      el.classList.remove('bg-clip-text', 'text-transparent');
      el.style.background = 'none';
      el.style.backgroundImage = 'none';
      el.style.backgroundColor = 'transparent';
      el.style.webkitBackgroundClip = 'initial';
      el.style.backgroundClip = 'initial';
      el.style.webkitTextFillColor = accentColor;
      el.style.color = accentColor;
    }

    // Prevent internal scroll containers from clipping callouts or cards in html2canvas
    if (classStr.includes('overflow-y-auto')) {
      el.style.overflow = 'visible';
      el.style.overflowY = 'visible';
      el.style.overflowX = 'visible';
    }
  });

  // 4. Enforce chart container layout: flex: 1; min-height: 0; margin-bottom: 24px; overflow: visible
  const chartContainers = clonedElement.querySelectorAll('[data-chart-container="true"]');
  chartContainers.forEach((node) => {
    const chartEl = node as HTMLElement;
    chartEl.style.flex = '1 1 0%';
    chartEl.style.minHeight = '0px';
    chartEl.style.marginBottom = '24px';
    chartEl.style.overflow = 'visible';
  });

  // 5. Convert <input> elements (e.g., chart x-axis labels & values) into unclipped <span> elements
  const inputs = clonedElement.querySelectorAll('input');
  inputs.forEach((input) => {
    if (input.type === 'file' || input.type === 'hidden') return;
    const span = clonedDoc.createElement('span');
    span.textContent = input.value || input.getAttribute('value') || '';
    span.className = input.className.replace(/\btruncate\b/g, '');
    span.style.display = 'inline-block';
    span.style.width = input.dataset?.chartLabelInput === 'true' ? '100%' : 'auto';
    span.style.minWidth = '0';
    span.style.lineHeight = '1.45';
    span.style.paddingTop = '4px';
    span.style.paddingBottom = '6px';
    span.style.overflow = 'visible';
    span.style.whiteSpace = 'normal';
    span.style.wordBreak = 'break-word';
    span.style.textAlign = input.dataset?.chartLabelInput === 'true' ? 'center' : 'inherit';
    input.replaceWith(span);
  });

  // 6. Ensure bottom Key Takeaway callout banners never truncate on the right
  const callouts = clonedElement.querySelectorAll('[data-slide-callout="true"]');
  callouts.forEach((node) => {
    const calloutEl = node as HTMLElement;
    calloutEl.style.width = '100%';
    calloutEl.style.maxWidth = '100%';
    calloutEl.style.boxSizing = 'border-box';
    calloutEl.style.overflow = 'visible';
    const textNodes = calloutEl.querySelectorAll('p, span, div');
    textNodes.forEach((t) => {
      const textEl = t as HTMLElement;
      textEl.classList.remove('truncate');
      textEl.style.whiteSpace = 'normal';
      textEl.style.overflow = 'visible';
      textEl.style.textOverflow = 'clip';
      textEl.style.wordBreak = 'break-word';
    });
  });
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
  const theme = themes[selectedTemplate] || themes.aesthetics;
  const isDark = theme.isDark ?? false;

  // Background (1920x1080) — Warm Cream #FAF6EF
  const bgColor = isDark ? [28, 25, 23] : [250, 246, 239];
  pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
  pdf.rect(0, 0, PDF_EXPORT_WIDTH, PDF_EXPORT_HEIGHT, 'F');

  // Poppy Orange Accent bar (#FA541C)
  pdf.setFillColor(250, 84, 28);
  pdf.rect(80, 64, 96, 8, 'F');

  // Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(48);
  pdf.setTextColor(isDark ? '#ffffff' : '#0f172a');
  const cleanTitle = stripHtml(slide.title || 'Untitled Slide');
  pdf.text(cleanTitle, 80, 140, { maxWidth: 1760 });

  // Content items
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(26);
  pdf.setTextColor(isDark ? '#c8cddc' : '#475569');

  let yOffset = 240;
  if (Array.isArray(slide.content)) {
    slide.content.forEach((line: any) => {
      const text = typeof line === 'string' ? line : line?.caption || line?.prompt || '[Image]';
      const cleanLine = stripHtml(text);
      if (cleanLine.trim() && yOffset < 940) {
        pdf.circle(92, yOffset - 8, 5, 'F');
        const lines = pdf.splitTextToSize(cleanLine, 1700);
        pdf.text(lines, 116, yOffset);
        yOffset += lines.length * 38 + 20;
      }
    });
  }

  // Footer / Slide Number
  pdf.setFontSize(16);
  pdf.setTextColor(isDark ? '#788296' : '#94a3b8');
  pdf.text(`Slide ${slideNumber} of ${totalSlides}`, 1840, 1016, { align: 'right' });
  pdf.text('SlideAI Presentation', 80, 1016);
}

/**
 * Exports the full presentation to a widescreen 1920x1080 PDF file using jsPDF and html2canvas.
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

  // Await webfont readiness before starting capture to prevent font race conditions
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const JsPdfClass = await getJsPdfConstructor();
  const html2canvas = await getHtml2Canvas().catch(() => null);
  const theme = themes[selectedTemplate] || themes.aesthetics;

  const pdf = new JsPdfClass({
    orientation: 'landscape',
    unit: 'px',
    format: [PDF_EXPORT_WIDTH, PDF_EXPORT_HEIGHT],
  });

  const total = slides.length;

  for (let i = 0; i < total; i++) {
    const slide = slides[i];
    if (onProgress) {
      onProgress({ current: i + 1, total });
    }

    if (i > 0) {
      pdf.addPage([PDF_EXPORT_WIDTH, PDF_EXPORT_HEIGHT], 'landscape');
    }

    let captured = false;

    if (renderSlideCallback && html2canvas) {
      try {
        const slideElement = await renderSlideCallback(slide, i);
        if (slideElement) {
          if (typeof document !== 'undefined' && document.fonts?.ready) {
            await document.fonts.ready;
          }
          // Allow offscreen 1920x1080 DOM and procedural images to settle
          await new Promise((r) => setTimeout(r, 200));

          const canvas = await html2canvas(slideElement, {
            width: PDF_EXPORT_WIDTH,
            height: PDF_EXPORT_HEIGHT,
            windowWidth: PDF_EXPORT_WIDTH,
            windowHeight: PDF_EXPORT_HEIGHT,
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
            scale: 1,
            useCORS: true,
            allowTaint: false,
            backgroundColor: slide.type === 'conclusion' ? '#FA541C' : '#FAF6EF',
            logging: false,
            ignoreElements: (el: Element) => (el as HTMLElement).dataset?.exportIgnore === 'true',
            onclone: (clonedDoc: Document, clonedElement: HTMLElement) => {
              sanitizeClonedSlideForPdf(clonedDoc, clonedElement, theme.accent);
            },
          });

          try {
            const imgData = canvas.toDataURL('image/jpeg', 0.94);
            if (imgData && imgData.length > 100) {
              pdf.addImage(imgData, 'JPEG', 0, 0, PDF_EXPORT_WIDTH, PDF_EXPORT_HEIGHT);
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
