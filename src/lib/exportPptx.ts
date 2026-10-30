import pptxgen from "pptxgenjs";
import type { Slide as StoreSlide } from "../store/slideStore";
import { storageService } from "./storageService";

// Helper to parse HTML from EditableText to PPTX runs
export const parseHTMLToPptx = (html: any, baseOptions: any = {}) => {
  const safeStr = typeof html === 'string' ? html : (html?.caption || html?.prompt || '');
  if (!safeStr) return [{ text: "", options: baseOptions }];
  
  const div = document.createElement('div');
  div.innerHTML = safeStr;
  
  const runs: any[] = [];
  
  const walk = (node: Node, currentOptions: any) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) {
        runs.push({ text: node.textContent, options: { ...currentOptions } });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const nextOptions = { ...currentOptions };
      
      const tag = el.tagName.toLowerCase();
      if (tag === 'b' || tag === 'strong') nextOptions.bold = true;
      if (tag === 'i' || tag === 'em') nextOptions.italic = true;
      if (tag === 'u') nextOptions.underline = true;
      
      // Handle font size from execCommand (1-7)
      if (tag === 'font') {
        const sizeAttr = el.getAttribute('size');
        if (sizeAttr) {
          const sizes: Record<string, number> = {
            '1': 10, '2': 13, '3': 16, '4': 18, '5': 24, '6': 32, '7': 48
          };
          nextOptions.fontSize = sizes[sizeAttr] || currentOptions.fontSize;
        }
      }
      
      node.childNodes.forEach(child => walk(child, nextOptions));
    }
  };
  
  walk(div, baseOptions);
  return runs.length > 0 ? runs : [{ text: html.replace(/<[^>]*>?/gm, ''), options: baseOptions }];
};

export const getThemeBackgroundFill = (theme: string): { color: string } => {
  const darkThemes = ['dark', 'modern', 'business', 'aurora', 'royale', 'ocean', 'holo', 'cinema', 'dusk'];
  const isDark = darkThemes.includes(theme);

  switch (theme) {
    case 'aurora': return { color: '0D0221' };
    case 'royale': return { color: '08080A' };
    case 'cinema': return { color: '050005' };
    case 'holo': return { color: '030308' };
    case 'ocean': return { color: '0A1628' };
    case 'dusk': return { color: '1A0D00' };
    case 'paper': return { color: 'F4EDE4' };
    case 'editorial': return { color: 'F5F0E8' };
    case 'arctic': return { color: 'F8FAFC' };
    default:
      return { color: isDark ? '1A1A2E' : 'FFFFFF' };
  }
};

  export const exportPresentationToPptx = async (slides: StoreSlide[], topic: string, selectedTemplate: string) => {
  console.log("PPTX: exportPresentationToPptx triggered");
    console.log('PPTX: handleDownload triggered');
    if (slides.length === 0) {
      console.warn('PPTX: No slides to export');
      return;
    }

    

    // Helper: Convert an HTTP URL to a base64 data URI with a strict 2s timeout (avoids CORS or network hang inside pptxgenjs)
    const fetchImageAsBase64 = async (url: string): Promise<string | null> => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      try {
        const response = await fetch(url, { mode: 'cors', signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        });
      } catch {
        return null;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    try {
      const pres = new pptxgen();
      pres.title = topic;
      pres.author = "SlideAI Generator";
      pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 widescreen

      // Apply the theme background color logic depending on the template
      const darkThemes = ['dark', 'modern', 'business', 'aurora', 'royale', 'ocean', 'holo', 'cinema', 'dusk'];
      const isDark = darkThemes.includes(selectedTemplate);
      
      let textColor = isDark ? 'FFFFFF' : '1A1A2E';
      let subtextColor = isDark ? 'A1A1AA' : '555555';
      let accentColor = '8B5CF6'; // Default Violet-500
      let cardBg = isDark ? '2A2A3C' : 'FFFFFF';

      // Theme-specific overrides for export
      if (selectedTemplate === 'aurora') {
        accentColor = '7B2FF7';
      } else if (selectedTemplate === 'royale') {
        accentColor = 'D4A843';
        textColor = 'E8D9B0';
      } else if (selectedTemplate === 'cinema') {
        accentColor = 'DC143C';
      } else if (selectedTemplate === 'ocean') {
        accentColor = '00FFC8';
      } else if (selectedTemplate === 'paper') {
        textColor = '3D2B1F';
        subtextColor = '4A3728';
        accentColor = '3D2B1F';
      } else if (selectedTemplate === 'editorial') {
        textColor = '1A1A1A';
        subtextColor = '2D2D2D';
        accentColor = '1A1A1A';
      } else if (selectedTemplate === 'arctic') {
        textColor = '0A1628';
        subtextColor = '1E293B';
        accentColor = '0055CC';
      } else if (selectedTemplate === 'dusk') {
        accentColor = 'E8720C';
        cardBg = '2D1200';
      }

      const brandKit = storageService.getBrandKit();
      if (brandKit?.enabled && brandKit.accentColor) {
        accentColor = brandKit.accentColor.replace('#', '').toUpperCase();
      }
      const brandLabel =
        brandKit?.enabled && brandKit.companyName
          ? brandKit.companyName.toUpperCase()
          : 'SLIDE AI';

      const slideW = 13.33;

      for (let i = 0; i < slides.length; i++) {
        // Yield to main thread every slide so browser UI remains 60fps responsive
        await new Promise((resolve) => setTimeout(resolve, 0));
        const slide = slides[i];
        const pptSlide = pres.addSlide();
        // Use native pptxgenjs fill instead of SVG data URI
        pptSlide.background = getThemeBackgroundFill(selectedTemplate);

        if (selectedTemplate === 'aurora') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: -2, y: -2, w: 8, h: 8, fill: { color: '7B2FF7', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: 3, w: 7, h: 7, fill: { color: '0BDDDE', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 3, y: 5, w: 5, h: 5, fill: { color: 'FF50B4', transparency: 90 } });
        } else if (selectedTemplate === 'ocean') {
          for (let r = 0; r < 5; r++) {
            pptSlide.addShape(pres.ShapeType.rect, { x: 2 + r * 2, y: -1, w: 1, h: 10, fill: { color: '00FFC8', transparency: 90 }, rotate: -15 });
          }
          for (let b = 0; b < 15; b++) {
            const size = 0.1 + Math.random() * 0.2;
            const x = Math.random() * 13;
            const y = Math.random() * 7.5;
            pptSlide.addShape(pres.ShapeType.ellipse, { x, y, w: size, h: size, fill: { color: 'FFFFFF', transparency: 80 } });
          }
        } else if (selectedTemplate === 'arctic') {
          for (let g = 0; g < 14; g++) pptSlide.addShape(pres.ShapeType.rect, { x: g, y: 0, w: 0.01, h: 7.5, fill: { color: '0055CC', transparency: 92 } });
          for (let g = 0; g < 8; g++) pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: g, w: 13.33, h: 0.01, fill: { color: '0055CC', transparency: 92 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.5, y: 0.5, w: 0.1, h: 0.1, fill: { color: '0055CC' } });
        } else if (selectedTemplate === 'royale') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.05, fill: { color: 'D4A843' } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 7.45, w: 13.33, h: 0.05, fill: { color: 'D4A843' } });
          for (let p = 0; p < 20; p++) {
            const x = Math.random() * 13;
            const y = Math.random() * 7;
            pptSlide.addShape(pres.ShapeType.star5, { x, y, w: 0.1, h: 0.1, fill: { color: 'D4A843', transparency: 70 } });
          }
        } else if (selectedTemplate === 'holo') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: -1, y: -1, w: 6, h: 6, fill: { color: 'FF0080', transparency: 90 } });
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: 4, w: 6, h: 6, fill: { color: '00BFFF', transparency: 90 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 7.5, fill: { color: 'FFFFFF', transparency: 95 } });
        } else if (selectedTemplate === 'cinema') {
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 3, y: 1.5, w: 7, h: 4.5, fill: { color: 'DC143C', transparency: 92 } });
        } else if (selectedTemplate === 'dusk') {
          for (let s = 0; s < 30; s++) {
            pptSlide.addShape(pres.ShapeType.ellipse, { x: Math.random() * 13, y: Math.random() * 7, w: 0.05, h: 0.05, fill: { color: 'FFE080', transparency: 50 } });
          }
          pptSlide.addShape(pres.ShapeType.ellipse, { x: 8, y: -2, w: 8, h: 8, fill: { color: 'E8720C', transparency: 90 } });
        } else if (selectedTemplate === 'paper') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.2, y: 0.2, w: 12.9, h: 7.1, fill: { color: 'DDD6C4' }, rotate: 0.5 });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.3, y: 0.3, w: 12.7, h: 6.9, fill: { color: 'CFC7B5' }, rotate: -0.5 });
        } else if (selectedTemplate === 'editorial') {
          pptSlide.addShape(pres.ShapeType.rect, { x: 0.8, y: 0, w: 0.02, h: 7.5, fill: { color: '1A1A1A', transparency: 85 } });
          pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 1.2, w: 13.33, h: 0.01, fill: { color: '1A1A1A', transparency: 90 } });
          pptSlide.addText("EDITORIAL VOL. 24", { x: 0.1, y: 5.5, w: 2, h: 0.3, fontSize: 8, color: '1A1A1A', rotate: -90, fontFace: 'Georgia' });
          pptSlide.addText(`PAGE_REF: ${String(slide.id).substring(0, 8)}`, { x: 10, y: 0.5, w: 3, h: 0.3, fontSize: 8, color: '1A1A1A', transparency: 70, align: 'right', fontFace: 'Courier New' });
        }

        // Branding / Watermark
        pptSlide.addText(brandLabel, {
          x: 10.5, y: 7.1, w: 2.5, h: 0.3,
          fontSize: 8, fontFace: "Courier New", color: subtextColor,
          transparency: 50, align: 'right'
        });

        // For every slide except title/conclusion, add a header
        if (slide.type !== 'title' && slide.type !== 'conclusion') {
          const headerRuns = parseHTMLToPptx(slide.title || "", { 
            fontSize: 28, bold: true, color: textColor, fontFace: "Times New Roman" 
          });
          pptSlide.addText(headerRuns, {
            x: 0.8, y: 0.4, w: 11.5, h: 0.7, valign: 'middle',
            fit: 'shrink',
            charSpacing: selectedTemplate === 'royale' ? 4 : 0
          });
          
          // Theme-based accent line
          pptSlide.addShape(pres.ShapeType.rect, {
            x: 0.8, y: 1.1, w: 1.2, h: 0.06, fill: { color: accentColor },
            rectRadius: 0.03
          });
        }

        switch (slide.type) {
          case 'title': {
            const titleRuns = parseHTMLToPptx(slide.title || "", { 
              fontSize: 48, bold: true, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(titleRuns, {
              x: 1.5, y: 1.8, w: slideW - 3, h: 2.0,
              align: "center", valign: "middle",
              fit: 'shrink',
              charSpacing: selectedTemplate === 'royale' ? 8 : 0
            });

            // Center decorative line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: (slideW - 2) / 2, y: 3.9, w: 2.0, h: 0.08, 
              fill: { color: accentColor }, rectRadius: 0.04
            });

            const subtitleText = slide.content.map(c => typeof c === 'string' ? c : (c?.caption || '')).join("  •  ");
            const subtitleRuns = parseHTMLToPptx(subtitleText, {
              fontSize: 18, color: subtextColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(subtitleRuns, {
              x: 2.0, y: 4.2, w: slideW - 4, h: 1.2,
              align: "center", valign: "top",
              fit: 'shrink'
            });

            // Decorative bottom line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: 0.8, y: 7.5 - 0.6, w: 11.73, h: 0.03, 
              fill: { color: accentColor, transparency: 70 }
            });

            // Add a large decorative shape for title slide
            if (selectedTemplate === 'aurora') {
              pptSlide.addShape(pres.ShapeType.ellipse, { x: 10, y: 1, w: 4, h: 4, fill: { color: 'FF50B4', transparency: 90 } });
            } else if (selectedTemplate === 'royale') {
              pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.15, fill: { color: 'D4A843' } });
              pptSlide.addShape(pres.ShapeType.rect, { x: 0, y: 7.35, w: 13.33, h: 0.15, fill: { color: 'D4A843' } });
            }
            break;
          }

          case 'bullet': {
            const startY = 1.6;
            const itemHeight = 0.9;

            slide.content.slice(0, 6).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 17, color: textColor, fontFace: "Times New Roman"
              });
              
              // Custom bullet shape
              let bulletShape = pres.ShapeType.rect;
              let rotation = 45;
              if (selectedTemplate === 'aurora') {
                bulletShape = pres.ShapeType.hexagon;
                rotation = 0;
              } else if (selectedTemplate === 'royale') {
                bulletShape = pres.ShapeType.star5;
                rotation = 0;
              }

              pptSlide.addShape(bulletShape, {
                x: 0.8, y: startY + (i * itemHeight) + 0.25, w: 0.15, h: 0.15,
                fill: { color: accentColor }, rotate: rotation
              });

              pptSlide.addText(runs, {
                x: 1.2, y: startY + (i * itemHeight), w: 10.5, h: itemHeight,
                valign: 'middle',
                fit: 'shrink'
              });
            });
            break;
          }

          case 'content': {
            const cols = 2;
            const cardW = 5.6;
            const cardH = 2.2;
            const gapX = 0.6;
            const gapY = 0.5;
            const startX = (slideW - (cols * cardW + gapX)) / 2;
            const startY = 1.8;

            slide.content.forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              const column = i % cols;
              const row = Math.floor(i / cols);
              
              const xPos = startX + column * (cardW + gapX);
              const yPos = startY + row * (cardH + gapY);

              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos, y: yPos, w: cardW, h: cardH,
                fill: { color: isDark ? '2A2A3C' : 'FFFFFF', transparency: isDark ? 20 : 0 }, 
                rectRadius: 0.15,
                line: { color: isDark ? '3A3A4C' : 'CBD5E1', width: 1 }
              });
              
              // Left accent strip
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.08, y: yPos + 0.35, w: 0.06, h: cardH - 0.7,
                fill: { color: accentColor }
              });

              pptSlide.addText(runs, {
                x: xPos + 0.35, y: yPos + 0.2, w: cardW - 0.55, h: cardH - 0.4,
                valign: "middle", fit: 'shrink'
              });
            });
            break;
          }

          case 'image': {
            let imageData: string | null = slide.image || null;
            const imgX = 0.8, imgY = 1.5, imgW = 5.5, imgH = 4.8;

            // Pre-convert HTTP URLs to base64 to avoid CORS failures in pptxgenjs
            if (imageData && imageData.startsWith('http')) {
              imageData = await fetchImageAsBase64(imageData);
            }

            pptSlide.addShape(pres.ShapeType.rect, {
              x: imgX - 0.08, y: imgY - 0.08, w: imgW + 0.16, h: imgH + 0.16,
              fill: { color: accentColor, transparency: 85 }, rectRadius: 0.1
            });

            if (imageData && imageData.startsWith('data:')) {
              try {
                console.log(`PPTX: Embedding image for slide ${i + 1}`);
                pptSlide.addImage({ data: imageData, x: imgX, y: imgY, w: imgW, h: imgH, rounding: true });
                console.log(`PPTX: Image embedded successfully for slide ${i + 1}`);
              } catch (imgErr) {
                console.error(`PPTX: Image embed failed for slide ${i+1}:`, imgErr);
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: imgX, y: imgY, w: imgW, h: imgH,
                  fill: { color: isDark ? '1A1A2E' : 'F1F5F9' }, rectRadius: 0.1
                });
              }
            } else {
              console.log(`PPTX: No valid image data for slide ${i+1}, using placeholder`);
              pptSlide.addShape(pres.ShapeType.rect, {
                x: imgX, y: imgY, w: imgW, h: imgH,
                fill: { color: isDark ? '1A1A2E' : 'F1F5F9' }, rectRadius: 0.1
              });
            }

            const textStartX = 7.0;
            const textW = 5.5;
            const bulletH = 0.9;

            slide.content.slice(0, 5).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              pptSlide.addText(runs, {
                x: textStartX, y: 1.5 + (i * bulletH), w: textW, h: bulletH,
                bullet: { code: "25B6", color: accentColor } as any,
                valign: 'middle',
                fit: 'shrink'
              });
            });
            break;
          }

          case 'chart': {
            if (slide.chartData && slide.chartData.length > 0) {
              const chartLabels = slide.chartData.map(d => d.label);
              const chartValues = slide.chartData.map(d => Number(d.value) || 0);
              
              const hasInvalidData = chartValues.some(v => typeof v !== 'number' || isNaN(v));
              if (!hasInvalidData) {
                let nativeChartType = pres.ChartType.bar;
                if (slide.chartType === 'line') nativeChartType = pres.ChartType.line;
                else if (slide.chartType === 'area') nativeChartType = pres.ChartType.area;
                else if (slide.chartType === 'pie') nativeChartType = pres.ChartType.doughnut;

                const chartPalette =
                  slide.chartType === 'pie'
                    ? [accentColor, '10B981', '00A3FF', 'F59E0B', '8B5CF6', 'EC4899']
                    : [accentColor];

                pptSlide.addChart(nativeChartType, [
                  {
                    name: slide.title || "Telemetry",
                    labels: chartLabels,
                    values: chartValues
                  }
                ], {
                  x: 1.0, y: 1.4, w: slideW - 2.0, h: 3.5,
                  showValue: slide.chartType !== 'line' && slide.chartType !== 'area',
                  valueFontSize: 11,
                  valueFontColor: textColor,
                  catAxisLabelColor: textColor,
                  catAxisLabelFontSize: 11,
                  valAxisLabelColor: subtextColor,
                  valAxisLabelFontSize: 10,
                  chartColors: chartPalette,
                  barGapWidthPct: 60,
                  showLegend: slide.chartType === 'pie',
                  legendPos: 'r',
                  legendColor: textColor,
                  valGridLine: { color: isDark ? '334155' : 'E2E8F0', size: 1 },
                  plotArea: { fill: { color: isDark ? '0F172A' : 'F8FAFC', transparency: 50 } },
                } as any);

                // Modern insight bubbles
                const insightStartX = 1.0;
                const insightW = 3.6;
                const insightGap = 0.3;
                const insightY = 5.8;

                slide.content.slice(0, 3).forEach((text, i) => {
                  const runs = parseHTMLToPptx(text, { 
                    fontSize: 11, color: textColor, fontFace: "Times New Roman"
                  });
                  const x = insightStartX + (i * (insightW + insightGap));
                  
                  pptSlide.addShape(pres.ShapeType.rect, {
                    x: x, y: insightY, w: insightW, h: 1.0,
                    fill: { color: isDark ? '1E293B' : 'FFFFFF', transparency: 30 },
                    rectRadius: 0.1,
                    line: { color: accentColor, width: 1 }
                  });
                  
                  pptSlide.addText(runs, {
                    x: x + 0.1, y: insightY, w: insightW - 0.2, h: 1.0,
                    align: 'center', valign: 'middle',
                    fit: 'shrink'
                  });
                });
              }
            }
            break;
          }

          case 'process':
          case 'timeline': {
            console.log(`PPTX: Processing ${slide.type} slide ${i+1}`);
            const maxSteps = Math.min(slide.content.length, 5);
            const startY = 1.6;
            const stepH = 1.0;

            slide.content.slice(0, 5).forEach((text, i) => {
              const runs = parseHTMLToPptx(text, { 
                fontSize: 15, color: textColor, fontFace: "Times New Roman"
              });
              
              // Number badge
              pptSlide.addShape(pres.ShapeType.rect, {
                x: 0.8, y: startY + (i * stepH), w: 0.6, h: 0.6,
                fill: { color: accentColor }, rectRadius: 0.3
              });
              pptSlide.addText((i + 1).toString(), {
                x: 0.8, y: startY + (i * stepH), w: 0.6, h: 0.6,
                align: 'center', valign: 'middle',
                bold: true, fontSize: 18, color: 'FFFFFF'
              });

              // Connector line
              if (i < maxSteps - 1) {
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: 1.07, y: startY + (i * stepH) + 0.6, w: 0.05, h: stepH - 0.6,
                  fill: { color: accentColor, transparency: 60 }
                });
              }

              // Card
              pptSlide.addShape(pres.ShapeType.rect, {
                x: 1.6, y: startY + (i * stepH), w: 10.5, h: 0.8,
                fill: { color: isDark ? '2A2A3C' : 'FFFFFF', transparency: 40 }, 
                rectRadius: 0.1,
                line: { color: isDark ? '334155' : 'E2E8F0', width: 1 }
              });
              
              pptSlide.addText(runs, {
                x: 1.8, y: startY + (i * stepH), w: 10.1, h: 0.8,
                valign: 'middle', fit: 'shrink'
              });
            });
            break;
          }

          case 'comparison': {
            console.log(`PPTX: Processing comparison slide ${i+1}`);
            const colW = 5.2;
            const colH = 4.8;
            const gap = 1.0;
            const startX = (slideW - (2 * colW + gap)) / 2;
            const startY = 1.4;

            // VS badge
            pptSlide.addShape(pres.ShapeType.ellipse, {
              x: (slideW - 0.7) / 2, y: startY + colH / 2 - 0.35, w: 0.7, h: 0.7,
              fill: { color: isDark ? '1A1A2E' : 'FFFFFF' },
              line: { color: accentColor, width: 2 }
            });
            pptSlide.addText("VS", {
              x: (slideW - 0.7) / 2, y: startY + colH / 2 - 0.35, w: 0.7, h: 0.7,
              align: 'center', valign: 'middle',
              fontSize: 12, bold: true, color: accentColor
            });

            // Column A
            pptSlide.addShape(pres.ShapeType.rect, {
              x: startX, y: startY, w: colW, h: colH, 
              fill: { color: cardBg }, rectRadius: 0.15,
              line: { color: accentColor, width: 2 }
            });
            pptSlide.addText("APPROACH A", {
              x: startX, y: startY + 0.2, w: colW, h: 0.5, 
              fontSize: 15, bold: true, color: accentColor, align: 'center'
            });
            const compARuns = parseHTMLToPptx(slide.content[0] || "", {
              fontSize: 13, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(compARuns, {
              x: startX + 0.3, y: startY + 0.8, w: colW - 0.6, h: colH - 1.1,
              valign: 'top', fit: 'shrink'
            });

            // Column B
            pptSlide.addShape(pres.ShapeType.rect, {
              x: startX + colW + gap, y: startY, w: colW, h: colH, 
              fill: { color: cardBg }, rectRadius: 0.15,
              line: { color: 'AAAAAA', width: 2 }
            });
            pptSlide.addText("APPROACH B", {
              x: startX + colW + gap, y: startY + 0.2, w: colW, h: 0.5, 
              fontSize: 15, bold: true, color: 'AAAAAA', align: 'center'
            });
            const compBRuns = parseHTMLToPptx(slide.content[1] || "", {
              fontSize: 13, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(compBRuns, {
              x: startX + colW + gap + 0.3, y: startY + 0.8, w: colW - 0.6, h: colH - 1.1,
              valign: 'top', fit: 'shrink'
            });
            break;
          }

          case 'perspective': {
            console.log(`PPTX: Processing perspective slide ${i+1}`);
            const cardW = 3.3;
            const cardH = 4.5;
            const gap = 0.5;
            const totalWidth = 3 * cardW + 2 * gap;
            const startX = (slideW - totalWidth) / 2;
            const startY = 1.6;

            slide.content.slice(0, 3).forEach((item, i) => {
              const xPos = startX + (i * (cardW + gap));
              // Stagger Y to simulate 3D perspective in static PPT
              const yOffset = Math.abs(i - 1) * 0.2;
              
              // Shadow/Glow effect (simulated with a slightly larger rectangle)
              if (i === 1) {
                pptSlide.addShape(pres.ShapeType.rect, {
                  x: xPos - 0.05, y: startY + yOffset - 0.05, w: cardW + 0.1, h: cardH + 0.1,
                  fill: { color: accentColor, transparency: 80 }, rectRadius: 0.2
                });
              }

              // Card background
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos, y: startY + yOffset, w: cardW, h: cardH,
                fill: { color: cardBg }, rectRadius: 0.2,
                line: { color: i === 1 ? accentColor : isDark ? '3A3A4C' : 'E0E0E8', width: i === 1 ? 2 : 1 }
              });

              // Number indicator
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.3, y: startY + yOffset + 0.3, w: 0.6, h: 0.6,
                fill: { color: accentColor }, rectRadius: 0.15
              });
              pptSlide.addText(`0${i + 1}`, {
                x: xPos + 0.3, y: startY + yOffset + 0.3, w: 0.6, h: 0.6,
                align: 'center', valign: 'middle',
                bold: true, fontSize: 18, color: 'FFFFFF'
              });

              // Content text
              const contentRuns = parseHTMLToPptx(item, {
                fontSize: 14, color: textColor, fontFace: "Times New Roman", bold: true
              });
              pptSlide.addText(contentRuns, {
                x: xPos + 0.3, y: startY + yOffset + 1.2, w: cardW - 0.6, h: cardH - 1.8,
                valign: 'top', fit: 'shrink'
              });

              // Bottom accent bar
              pptSlide.addShape(pres.ShapeType.rect, {
                x: xPos + 0.3, y: startY + yOffset + cardH - 0.5, w: 1, h: 0.08,
                fill: { color: accentColor }
              });
            });
            break;
          }

          case 'conclusion': {
            console.log(`PPTX: Processing conclusion slide ${i+1}`);
            pptSlide.addShape(pres.ShapeType.ellipse, {
              x: (slideW - 1.3) / 2, y: 1.0, w: 1.3, h: 1.3,
              fill: { color: accentColor }
            });
            pptSlide.addText("✓", {
              x: (slideW - 1.3) / 2, y: 1.0, w: 1.3, h: 1.3,
              align: 'center', valign: 'middle',
              fontSize: 42, color: 'FFFFFF', bold: true
            });
            
            const concTitleRuns = parseHTMLToPptx(slide.title || "", {
              fontSize: 42, bold: true, color: textColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(concTitleRuns, {
              x: 1.5, y: 2.6, w: slideW - 3, h: 1.0, 
              align: 'center', valign: 'middle',
              fit: 'shrink',
              charSpacing: selectedTemplate === 'royale' ? 6 : 0
            });

            const concRuns = parseHTMLToPptx(slide.content.map(c => typeof c === 'string' ? c : (c?.caption || '')).join("  |  "), {
              fontSize: 16, color: subtextColor, fontFace: "Times New Roman"
            });
            pptSlide.addText(concRuns, {
              x: 2.0, y: 4.8, w: slideW - 4, h: 0.8, align: 'center', fit: 'shrink'
            });

            // Decorative bottom line
            pptSlide.addShape(pres.ShapeType.rect, {
              x: 0.8, y: 7.5 - 0.6, w: 11.73, h: 0.03, 
              fill: { color: accentColor, transparency: 70 }
            });

            // Conclusion slide extra flair
            pptSlide.addShape(pres.ShapeType.star5, {
              x: 1.0, y: 1.0, w: 0.5, h: 0.5, fill: { color: accentColor, transparency: 50 }
            });
            pptSlide.addShape(pres.ShapeType.star5, {
              x: 11.8, y: 6.0, w: 0.5, h: 0.5, fill: { color: accentColor, transparency: 50 }
            });
            break;
          }

          case 'quote': {
            const quoteText =
              typeof slide.content[0] === 'string'
                ? slide.content[0]
                : slide.content[0]?.caption || '';
            const authorText =
              typeof slide.content[1] === 'string'
                ? slide.content[1]
                : slide.content[1]?.caption || '';

            const quoteRuns = parseHTMLToPptx(quoteText, {
              fontSize: 28,
              italic: true,
              bold: true,
              color: textColor,
              fontFace: 'Times New Roman',
            });
            pptSlide.addText(quoteRuns, {
              x: 1.5,
              y: 2.2,
              w: slideW - 3.0,
              h: 2.4,
              align: 'center',
              valign: 'middle',
              fit: 'shrink',
            });

            if (authorText) {
              const authorRuns = parseHTMLToPptx(`— ${authorText}`, {
                fontSize: 16,
                color: accentColor,
                fontFace: 'Times New Roman',
                bold: true,
              });
              pptSlide.addText(authorRuns, {
                x: 2.0,
                y: 4.8,
                w: slideW - 4.0,
                h: 0.6,
                align: 'center',
                valign: 'middle',
              });
            }
            break;
          }

          case 'quiz': {
            const questionText =
              typeof slide.content[0] === 'string'
                ? slide.content[0]
                : slide.content[0]?.caption || '';
            const qRuns = parseHTMLToPptx(questionText, {
              fontSize: 20,
              bold: true,
              color: textColor,
              fontFace: 'Times New Roman',
            });
            pptSlide.addText(qRuns, {
              x: 0.8,
              y: 1.5,
              w: slideW - 1.6,
              h: 1.0,
              valign: 'middle',
              fit: 'shrink',
            });

            const options = slide.content.slice(1, 5);
            options.forEach((opt, optIdx) => {
              const isCorrect = slide.correctAnswer === optIdx + 1;
              const yPos = 2.7 + optIdx * 1.0;
              pptSlide.addShape(pres.ShapeType.rect, {
                x: 0.8,
                y: yPos,
                w: slideW - 1.6,
                h: 0.8,
                fill: { color: cardBg, transparency: 20 },
                rectRadius: 0.12,
                line: {
                  color: isCorrect ? accentColor : isDark ? '334155' : 'CBD5E1',
                  width: isCorrect ? 2 : 1,
                },
              });
              const optRuns = parseHTMLToPptx(opt, {
                fontSize: 15,
                bold: isCorrect,
                color: textColor,
                fontFace: 'Times New Roman',
              });
              pptSlide.addText(optRuns, {
                x: 1.1,
                y: yPos,
                w: slideW - 2.2,
                h: 0.8,
                valign: 'middle',
                fit: 'shrink',
              });
            });
            break;
          }

          default: {
            const defaultRuns = parseHTMLToPptx(
              slide.content
                .map((c) => (typeof c === 'string' ? c : c?.caption || ''))
                .join('\n'),
              {
                fontSize: 18,
                color: textColor,
                fontFace: 'Times New Roman',
              }
            );
            pptSlide.addText(defaultRuns, {
              x: 1.0,
              y: 2.0,
              w: slideW - 2.0,
              h: 4.5,
              align: 'center',
            });
          }
        }
      }

      // Use blob output + manual download for reliable cross-browser support
      console.log('Generating PPTX blob...');
      const blob = await pres.write({ outputType: 'blob' }) as Blob;
      console.log('Blob generated successfully, size:', blob.size);
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${topic.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'presentation'}.pptx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      
    } catch (e) {
      console.error('CRITICAL PPTX Export Error:', e);
      if (e instanceof Error) {
        console.error('Error Message:', e.message);
        console.error('Error Stack:', e.stack);
      }
      
    } finally {
      
    }
  };
