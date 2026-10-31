import pptxgen from 'pptxgenjs';
import type { Slide as StoreSlide } from '../store/slideStore';
import { storageService } from './storageService';
import { generateProceduralSlideImage } from './proceduralImageGenerator';
import { getFontPairConfig, parseCardKpiAndHeading } from './slideFormatUtils';
import { themes } from '../components/slides/SlideTheme';

export const PPTX_VISUAL_CANVAS_WIDTH = 1600;
export const PPTX_VISUAL_CANVAS_HEIGHT = 1200;

export function normalizeHexColor(color: string | undefined, fallback: string = '2563EB'): string {
  if (!color || typeof color !== 'string') return fallback;
  const cleaned = color.trim().replace(/^#/, '');
  if (/^[0-9A-Fa-f]{3}$/.test(cleaned)) {
    return cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase();
  }
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  if (/^[0-9A-Fa-f]{8}$/.test(cleaned)) {
    return cleaned.slice(0, 6).toUpperCase();
  }
  return fallback;
}

/**
 * Returns the active theme's background hex color (e.g. '#0A101D' for Deep Ocean).
 */
export function getThemeBgHex(themeOrHex: string): string {
  if (!themeOrHex) return '#FFFFFF';
  const trimmed = themeOrHex.trim();
  if (/^#?[0-9A-Fa-f]{6}$/.test(trimmed) || /^#?[0-9A-Fa-f]{3}$/.test(trimmed)) {
    return `#${normalizeHexColor(trimmed, 'FFFFFF')}`;
  }
  const themeObj = themes[trimmed];
  if (themeObj?.bgHex) {
    return themeObj.bgHex;
  }
  switch (trimmed) {
    case 'aurora':
      return '#0D0221';
    case 'royale':
      return '#08080A';
    case 'cinema':
      return '#050005';
    case 'holo':
      return '#030308';
    case 'ocean':
      return '#0A101D';
    case 'dusk':
      return '#1A0D00';
    case 'paper':
      return '#F4EDE4';
    case 'editorial':
      return '#F5F0E8';
    case 'arctic':
      return '#F8FAFC';
    case 'dark':
    case 'modern':
    case 'business':
      return '#0A101D';
    default:
      return '#FFFFFF';
  }
}

/**
 * Computes WCAG 2.1 relative luminance in [0, 1] from a hex color string.
 */
export function getRelativeLuminance(hexColor: string): number {
  const hex = normalizeHexColor(hexColor, 'FFFFFF');
  const r8 = parseInt(hex.slice(0, 2), 16) / 255;
  const g8 = parseInt(hex.slice(2, 4), 16) / 255;
  const b8 = parseInt(hex.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const R = toLinear(r8);
  const G = toLinear(g8);
  const B = toLinear(b8);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Determines whether a theme or background hex color is dark via relative luminance.
 */
export function isDarkThemeByLuminance(themeOrBgHex: string): boolean {
  const bgHex = getThemeBgHex(themeOrBgHex);
  return getRelativeLuminance(bgHex) < 0.35;
}

/**
 * Builds PptxGenJS chart options with explicit theme-aware contrast colors,
 * gridlines, and bold outside-end data value labels.
 */
export function buildThemeAwareChartOptions(
  themeOrBgHex: string,
  extraOptions: Record<string, any> = {}
) {
  const isDarkTheme = isDarkThemeByLuminance(themeOrBgHex);
  return {
    ...extraOptions,
    showValue: extraOptions.showValue ?? true,
    dataLabelColor: isDarkTheme ? 'F8FAFC' : '0F172A',
    valAxisLabelColor: isDarkTheme ? '94A3B8' : '475569',
    catAxisLabelColor: isDarkTheme ? 'E2E8F0' : '1E293B',
    valGridLine: { color: isDarkTheme ? '1E293B' : 'E2E8F0', size: 0.5 },
    dataLabelPosition: 'outEnd',
    dataLabelFontBold: true,
    dataLabelFontSize: extraOptions.dataLabelFontSize ?? 11,
  };
}

/**
 * Resolves speaker notes for a slide so PowerPoint Presenter View always receives the full script.
 */
export function resolveSlideSpeakerNotes(
  slideData: Partial<StoreSlide> & { notes?: string } | null | undefined
): string {
  if (!slideData) return '';
  return String(slideData.speakerNotes || slideData.notes || '');
}

// Helper to parse HTML from EditableText to PPTX runs
export const parseHTMLToPptx = (html: any, baseOptions: any = {}) => {
  const safeStr =
    typeof html === 'string'
      ? html
      : html && typeof html === 'object'
      ? html.caption || html.prompt || ''
      : '';
  if (!safeStr || !safeStr.trim()) {
    return [{ text: ' ', options: baseOptions }];
  }

  if (typeof document === 'undefined') {
    const plain = safeStr.replace(/<[^>]*>?/gm, '').trim() || ' ';
    return [{ text: plain, options: baseOptions }];
  }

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
      if (tag === 'u') nextOptions.underline = { style: 'sng' };

      if (tag === 'font') {
        const sizeAttr = el.getAttribute('size');
        if (sizeAttr) {
          const sizes: Record<string, number> = {
            '1': 10,
            '2': 13,
            '3': 16,
            '4': 18,
            '5': 24,
            '6': 32,
            '7': 48,
          };
          nextOptions.fontSize = sizes[sizeAttr] || currentOptions.fontSize;
        }
      }

      node.childNodes.forEach((child) => walk(child, nextOptions));
    }
  };

  walk(div, baseOptions);
  const plainFallback = safeStr.replace(/<[^>]*>?/gm, '').trim() || ' ';
  return runs.length > 0 ? runs : [{ text: plainFallback, options: baseOptions }];
};

export const getThemeBackgroundFill = (theme: string): { color: string } => {
  const bgHex = getThemeBgHex(theme);
  return { color: normalizeHexColor(bgHex, 'FFFFFF') };
};

function escapeSvgXml(raw: string): string {
  return String(raw || '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .trim();
}

function hashSlideSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export type DynamicSvgTopology =
  | 'isometric_topology'
  | 'process_cycle'
  | 'executive_matrix'
  | 'neural_pipeline';

export function selectSlideSvgTopology(
  slide: Partial<StoreSlide>,
  slideIndex: number = 0
): DynamicSvgTopology {
  const combined = `${slide.title || ''} ${slide.imagePrompt || ''} ${slide.visualStyle || ''} ${slide.kicker || ''}`.toLowerCase();

  if (
    slide.type === 'process' ||
    slide.type === 'timeline' ||
    combined.includes('cycle') ||
    combined.includes('workflow') ||
    combined.includes('stage') ||
    combined.includes('step') ||
    combined.includes('loop')
  ) {
    return 'process_cycle';
  }

  if (
    combined.includes('use case') ||
    combined.includes('application') ||
    combined.includes('enablement') ||
    combined.includes('proposal') ||
    combined.includes('roadmap') ||
    combined.includes('bento') ||
    combined.includes('workspace') ||
    combined.includes('showcase')
  ) {
    return 'executive_matrix';
  }

  if (
    combined.includes('under the hood') ||
    combined.includes('ingestion') ||
    combined.includes('topology') ||
    combined.includes('isometric') ||
    combined.includes('architecture')
  ) {
    // Vary if slideIndex is late in the deck so Slide 3 and Slide 8 never match even if both mention architecture
    return slideIndex >= 5 ? 'executive_matrix' : 'isometric_topology';
  }

  const topologies: DynamicSvgTopology[] = [
    'isometric_topology',
    'process_cycle',
    'executive_matrix',
    'neural_pipeline',
  ];
  const idx = (slideIndex + hashSlideSeed(combined || String(slide.id || 0))) % topologies.length;
  return topologies[idx];
}

/**
 * Generates a unique, data-driven 1600x1200 SVG diagram tailored to the slide's title, content, and theme.
 */
export function buildDynamicSlideSvgMarkup(
  slide: Partial<StoreSlide>,
  template: string = 'editorial',
  slideIndex: number = 0
): string {
  const width = PPTX_VISUAL_CANVAS_WIDTH;
  const height = PPTX_VISUAL_CANVAS_HEIGHT;
  const bgHex = `#${normalizeHexColor(getThemeBgHex(template), '0A101D')}`;
  const isDark = isDarkThemeByLuminance(bgHex);

  const primaryHex =
    template === 'royale'
      ? '#D4A843'
      : template === 'ocean'
      ? '#00B4D8'
      : template === 'aurora'
      ? '#7B2FF7'
      : template === 'cinema'
      ? '#E11D48'
      : template === 'dusk'
      ? '#F59E0B'
      : template === 'paper'
      ? '#8C4A27'
      : '#2563EB';

  const secondaryHex =
    template === 'royale'
      ? '#F59E0B'
      : template === 'ocean'
      ? '#00FFC8'
      : template === 'aurora'
      ? '#00A3FF'
      : '#10B981';

  const bgStart = isDark ? bgHex : '#F8FAFC';
  const bgEnd = isDark ? '#111C35' : '#E2E8F0';
  const cardFill = isDark ? '#16223B' : '#FFFFFF';
  const cardStroke = isDark ? '#334155' : '#CBD5E1';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';
  const gridStroke = isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.06)';

  const safeTitle = escapeSvgXml(slide.title || `Slide ${slideIndex + 1} Architecture`).slice(0, 64);
  const safeKicker = escapeSvgXml(
    slide.kicker || `0${slide.id || slideIndex + 1} · SYSTEM TOPOLOGY`
  )
    .toUpperCase()
    .slice(0, 48);

  const rawItems = Array.isArray(slide.content) ? slide.content : [];
  const extractedNodes = rawItems.slice(0, 4).map((item, idx) => {
    const str = typeof item === 'string' ? item : item?.caption || item?.prompt || `Node 0${idx + 1}`;
    const parsed = parseCardKpiAndHeading(str);
    const label = escapeSvgXml(
      parsed.heading || str.split(/[:—–-]/)[0] || `Component 0${idx + 1}`
    ).slice(0, 34);
    const detail = escapeSvgXml(parsed.body || str).slice(0, 58);
    const metric = escapeSvgXml(parsed.metric || `0${idx + 1}`);
    return { label, detail, metric };
  });

  while (extractedNodes.length < 4) {
    const n = extractedNodes.length + 1;
    extractedNodes.push({
      label: `Architecture Layer 0${n}`,
      detail: `Verified telemetry & execution stage 0${n}`,
      metric: `0${n}`,
    });
  }

  const topology = selectSlideSvgTopology(slide, slideIndex);

  let diagramBody = '';

  if (topology === 'isometric_topology') {
    // 3-Tier Isometric System Topology Diagram
    const tiers = [
      { cy: 360, rx: 390, ry: 135, node: extractedNodes[0], color: primaryHex },
      { cy: 610, rx: 430, ry: 148, node: extractedNodes[1], color: secondaryHex },
      { cy: 860, rx: 470, ry: 160, node: extractedNodes[2], color: primaryHex },
    ];

    const planesMarkup = tiers
      .map((t, idx) => {
        const topPoints = `800,${t.cy - t.ry} ${800 + t.rx},${t.cy} 800,${t.cy + t.ry} ${800 - t.rx},${t.cy}`;
        const sidePoints = `${800 - t.rx},${t.cy} 800,${t.cy + t.ry} ${800 + t.rx},${t.cy} ${800 + t.rx},${t.cy + 26} 800,${t.cy + t.ry + 26} ${800 - t.rx},${t.cy + 26}`;
        const badgeX = idx % 2 === 0 ? 110 : 1030;
        const badgeY = t.cy - 52;
        const anchorX = idx % 2 === 0 ? 800 - t.rx * 0.55 : 800 + t.rx * 0.55;

        return `
          <polygon points="${sidePoints}" fill="${isDark ? '#0F172A' : '#CBD5E1'}" stroke="${t.color}" stroke-width="2" opacity="0.92"/>
          <polygon points="${topPoints}" fill="${cardFill}" fill-opacity="${isDark ? '0.88' : '0.94'}" stroke="${t.color}" stroke-width="3"/>
          <circle cx="800" cy="${t.cy}" r="14" fill="${t.color}"/>
          <line x1="${anchorX}" y1="${t.cy}" x2="${idx % 2 === 0 ? badgeX + 460 : badgeX}" y2="${badgeY + 52}" stroke="${t.color}" stroke-width="3" stroke-dasharray="8 6"/>
          <rect x="${badgeX}" y="${badgeY}" width="460" height="108" rx="18" fill="${cardFill}" stroke="${t.color}" stroke-width="2.5"/>
          <text x="${badgeX + 24}" y="${badgeY + 38}" font-family="monospace" font-size="18" font-weight="700" fill="${t.color}">TIER 0${idx + 1} · ${t.node.metric}</text>
          <text x="${badgeX + 24}" y="${badgeY + 68}" font-family="sans-serif" font-size="22" font-weight="800" fill="${textPrimary}">${t.node.label}</text>
          <text x="${badgeX + 24}" y="${badgeY + 94}" font-family="sans-serif" font-size="16" font-weight="500" fill="${textMuted}">${t.node.detail.slice(0, 44)}</text>
        `;
      })
      .join('\n');

    diagramBody = `
      <line x1="800" y1="220" x2="800" y2="1020" stroke="${secondaryHex}" stroke-width="4" stroke-dasharray="10 8"/>
      <line x1="620" y1="310" x2="620" y2="910" stroke="${primaryHex}" stroke-width="2.5" stroke-dasharray="6 6" opacity="0.75"/>
      <line x1="980" y1="310" x2="980" y2="910" stroke="${primaryHex}" stroke-width="2.5" stroke-dasharray="6 6" opacity="0.75"/>
      ${planesMarkup}
    `;
  } else if (topology === 'process_cycle') {
    // 4-Node Orbital Process Cycle & Workflow Diagram
    const cx = 800;
    const cy = 630;
    const rx = 430;
    const ry = 290;
    const positions = [
      { x: cx - rx, y: cy - 150, node: extractedNodes[0], color: primaryHex },
      { x: cx + 90, y: cy - ry - 60, node: extractedNodes[1], color: secondaryHex },
      { x: cx + 110, y: cy + 120, node: extractedNodes[2], color: primaryHex },
      { x: cx - rx, y: cy + 140, node: extractedNodes[3], color: secondaryHex },
    ];

    const cardsMarkup = positions
      .map(
        (pos, idx) => `
        <line x1="${cx}" y1="${cy}" x2="${pos.x + 190}" y2="${pos.y + 64}" stroke="${pos.color}" stroke-width="3" stroke-dasharray="8 6"/>
        <rect x="${pos.x}" y="${pos.y}" width="380" height="128" rx="22" fill="${cardFill}" stroke="${pos.color}" stroke-width="3"/>
        <rect x="${pos.x + 20}" y="${pos.y + 22}" width="54" height="36" rx="10" fill="${pos.color}"/>
        <text x="${pos.x + 47}" y="${pos.y + 46}" text-anchor="middle" font-family="monospace" font-size="18" font-weight="800" fill="#FFFFFF">0${idx + 1}</text>
        <text x="${pos.x + 88}" y="${pos.y + 46}" font-family="sans-serif" font-size="21" font-weight="800" fill="${textPrimary}">${pos.node.label.slice(0, 24)}</text>
        <text x="${pos.x + 22}" y="${pos.y + 92}" font-family="sans-serif" font-size="16" font-weight="500" fill="${textMuted}">${pos.node.detail.slice(0, 40)}</text>
      `
      )
      .join('\n');

    diagramBody = `
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${primaryHex}" stroke-width="4" stroke-dasharray="14 10" opacity="0.65"/>
      <ellipse cx="${cx}" cy="${cy}" rx="165" ry="165" fill="${cardFill}" stroke="${secondaryHex}" stroke-width="4"/>
      <text x="${cx}" y="${cy - 12}" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="${secondaryHex}">ORCHESTRATION</text>
      <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="800" fill="${textPrimary}">CORE CYCLE</text>
      ${cardsMarkup}
    `;
  } else if (topology === 'executive_matrix') {
    // 2x2 Executive Use-Case & Telemetry Bento Matrix
    const boxes = [
      { x: 120, y: 240, w: 650, h: 390, node: extractedNodes[0], color: primaryHex },
      { x: 830, y: 240, w: 650, h: 390, node: extractedNodes[1], color: secondaryHex },
      { x: 120, y: 680, w: 650, h: 390, node: extractedNodes[2], color: secondaryHex },
      { x: 830, y: 680, w: 650, h: 390, node: extractedNodes[3], color: primaryHex },
    ];

    diagramBody = boxes
      .map(
        (b, idx) => `
        <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="28" fill="${cardFill}" stroke="${b.color}" stroke-width="3"/>
        <rect x="${b.x + 36}" y="${b.y + 36}" width="92" height="44" rx="12" fill="${b.color}"/>
        <text x="${b.x + 82}" y="${b.y + 65}" text-anchor="middle" font-family="monospace" font-size="20" font-weight="800" fill="#FFFFFF">0${idx + 1}</text>
        <text x="${b.x + 148}" y="${b.y + 65}" font-family="monospace" font-size="18" font-weight="700" fill="${b.color}">DOMAIN PILLAR 0${idx + 1}</text>
        <text x="${b.x + 36}" y="${b.y + 140}" font-family="sans-serif" font-size="30" font-weight="800" fill="${textPrimary}">${b.node.label}</text>
        <text x="${b.x + 36}" y="${b.y + 195}" font-family="sans-serif" font-size="20" font-weight="500" fill="${textMuted}">${b.node.detail.slice(0, 48)}</text>
        <rect x="${b.x + 36}" y="${b.y + 275}" width="${b.w - 72}" height="18" rx="9" fill="${cardStroke}" opacity="0.45"/>
        <rect x="${b.x + 36}" y="${b.y + 275}" width="${Math.round((b.w - 72) * (0.68 + (idx % 3) * 0.1))}" height="18" rx="9" fill="${b.color}"/>
        <circle cx="${b.x + b.w - 64}" cy="${b.y + 60}" r="18" fill="${b.color}" opacity="0.22"/>
      `
      )
      .join('\n');
  } else {
    // Neural Data & Telemetry Pipeline Mesh
    const columns = [0, 1, 2, 3].map((i) => {
      const x = 140 + i * 340;
      const barH = 260 + ((i * 95 + slideIndex * 45) % 320);
      const y = 940 - barH;
      const node = extractedNodes[i];
      const colColor = i % 2 === 0 ? primaryHex : secondaryHex;
      return `
        <rect x="${x}" y="${y}" width="260" height="${barH}" rx="24" fill="${cardFill}" stroke="${colColor}" stroke-width="3"/>
        <rect x="${x}" y="${y}" width="260" height="16" rx="8" fill="${colColor}"/>
        <text x="${x + 24}" y="${y + 62}" font-family="monospace" font-size="22" font-weight="800" fill="${colColor}">STAGE 0${i + 1}</text>
        <text x="${x + 24}" y="${y + 106}" font-family="sans-serif" font-size="22" font-weight="800" fill="${textPrimary}">${node.label.slice(0, 18)}</text>
        <text x="${x + 24}" y="${y + 148}" font-family="sans-serif" font-size="16" font-weight="500" fill="${textMuted}">${node.detail.slice(0, 26)}</text>
      `;
    });

    diagramBody = `
      <path d="M 120 760 C 480 420, 960 840, 1480 380" fill="none" stroke="${secondaryHex}" stroke-width="6"/>
      <path d="M 120 840 C 520 560, 1020 900, 1480 490" fill="none" stroke="${primaryHex}" stroke-width="4" stroke-dasharray="12 8"/>
      ${columns.join('\n')}
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" data-slide-svg="${slide.id || slideIndex + 1}" data-topology="${topology}">
    <defs>
      <linearGradient id="bgGrad_${slide.id || slideIndex}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bgGrad_${slide.id || slideIndex})"/>
    <g stroke="${gridStroke}" stroke-width="1.5">
      <line x1="0" y1="200" x2="${width}" y2="200"/>
      <line x1="0" y1="400" x2="${width}" y2="400"/>
      <line x1="0" y1="600" x2="${width}" y2="600"/>
      <line x1="0" y1="800" x2="${width}" y2="800"/>
      <line x1="0" y1="1000" x2="${width}" y2="1000"/>
      <line x1="320" y1="0" x2="320" y2="${height}"/>
      <line x1="640" y1="0" x2="640" y2="${height}"/>
      <line x1="960" y1="0" x2="960" y2="${height}"/>
      <line x1="1280" y1="0" x2="1280" y2="${height}"/>
    </g>
    <!-- Header Banner inside 1600x1200 Visual Canvas -->
    <rect x="80" y="56" width="1440" height="128" rx="22" fill="${cardFill}" stroke="${cardStroke}" stroke-width="2"/>
    <rect x="108" y="86" width="16" height="68" rx="8" fill="${primaryHex}"/>
    <text x="144" y="108" font-family="monospace" font-size="19" font-weight="700" fill="${primaryHex}">${safeKicker} · ${topology.replace(/_/g, ' ').toUpperCase()}</text>
    <text x="144" y="152" font-family="sans-serif" font-size="32" font-weight="800" fill="${textPrimary}">${safeTitle}</text>
    ${diagramBody}
  </svg>`;
}

/**
 * Creates a DOM `<svg>` element (`SVGSVGElement`) for a slide's dynamic visual diagram.
 */
export function createSlideDynamicSvgElement(
  slide: Partial<StoreSlide>,
  template: string = 'editorial',
  slideIndex: number = 0
): SVGSVGElement | null {
  if (typeof document === 'undefined') return null;
  const markup = buildDynamicSlideSvgMarkup(slide, template, slideIndex);
  const wrapper = document.createElement('div');
  wrapper.innerHTML = markup.trim();
  return wrapper.querySelector('svg');
}

/**
 * Serializes a `<svg>` DOM element via `new XMLSerializer().serializeToString(svgEl)`,
 * draws it onto an offscreen 2x high-DPI `<canvas>` (`1600x1200`), and returns a base64 `image/png` data URL.
 */
export async function serializeSvgElementToPngDataUrl(
  svgEl: SVGSVGElement | Element,
  width: number = PPTX_VISUAL_CANVAS_WIDTH,
  height: number = PPTX_VISUAL_CANVAS_HEIGHT,
  fallbackBgHex: string = '#0A101D'
): Promise<string> {
  const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
  if (!clonedSvg.getAttribute('xmlns')) {
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  clonedSvg.setAttribute('width', String(width));
  clonedSvg.setAttribute('height', String(height));
  if (!clonedSvg.getAttribute('viewBox')) {
    clonedSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  const serializedSvg = new XMLSerializer().serializeToString(clonedSvg);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serializedSvg)}`;

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return svgDataUrl;
  }

  const pngFromSvg = await new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, 2500);

    img.onload = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = fallbackBgHex;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const pngUrl = canvas.toDataURL('image/png');
        resolve(pngUrl.startsWith('data:image/png;base64,') ? pngUrl : null);
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    };

    img.src = svgDataUrl;
  });

  if (pngFromSvg) {
    return pngFromSvg;
  }

  return generateProceduralSlideImage(
    clonedSvg.textContent?.slice(0, 120) || 'System Topology',
    'editorial',
    '3D Isometric Render'
  );
}

/**
 * Resolves the unique base64 PNG image for a visual slide (`IMAGE` or `SPLIT_VISUAL`):
 * 1. If the user uploaded or generated a custom image for that slide, embeds that exact slide's image URL/base64.
 * 2. Otherwise, serializes the slide's dynamic `<svg>` diagram via `new XMLSerializer().serializeToString(svgEl)`
 *    onto an offscreen 2x high-DPI `<canvas>` (`1600x1200`) and converts it to a unique `image/png` base64 data URL.
 */
export async function resolveSlideVisualPngData(
  slide: StoreSlide,
  template: string,
  slideIndex: number
): Promise<string> {
  const bgHex = getThemeBgHex(template);

  // 1. Check if the user explicitly uploaded or generated a custom image for this slide
  const hasUserCustomImage =
    Boolean(slide.isCustomImage && slide.image) ||
    (typeof slide.image === 'string' &&
      (slide.image.startsWith('data:image/jpeg;base64,') ||
        slide.image.startsWith('data:image/jpg;base64,') ||
        slide.image.startsWith('data:image/webp;base64,') ||
        slide.image.startsWith('http://') ||
        slide.image.startsWith('https://')));

  if (hasUserCustomImage && slide.image) {
    if (
      slide.image.startsWith('data:image/png;base64,') ||
      slide.image.startsWith('data:image/jpeg;base64,') ||
      slide.image.startsWith('data:image/jpg;base64,')
    ) {
      return slide.image;
    }

    if (typeof document !== 'undefined' && typeof Image !== 'undefined') {
      const rasterizedCustom = await new Promise<string | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            resolve(null);
          }
        }, 2500);

        img.onload = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try {
            const canvas = document.createElement('canvas');
            canvas.width = PPTX_VISUAL_CANVAS_WIDTH;
            canvas.height = PPTX_VISUAL_CANVAS_HEIGHT;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.fillStyle = bgHex;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const png = canvas.toDataURL('image/png');
            resolve(png.startsWith('data:image/png;base64,') ? png : null);
          } catch {
            resolve(null);
          }
        };

        img.onerror = () => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            resolve(null);
          }
        };

        img.src = slide.image!;
      });

      if (rasterizedCustom) {
        return rasterizedCustom;
      }
    }
  }

  // 2. Dynamic SVG-to-PNG Serialization (1600x1200 2x High-DPI Canvas)
  if (typeof document !== 'undefined') {
    const liveDomSvg = document.querySelector(
      `svg[data-slide-svg="${slide.id}"]`
    ) as SVGSVGElement | null;
    const svgElement =
      liveDomSvg || createSlideDynamicSvgElement(slide, template, slideIndex);

    if (svgElement) {
      return serializeSvgElementToPngDataUrl(
        svgElement,
        PPTX_VISUAL_CANVAS_WIDTH,
        PPTX_VISUAL_CANVAS_HEIGHT,
        bgHex
      );
    }
  }

  return generateProceduralSlideImage(
    `${slide.title || 'Slide Visual'} — ${slide.imagePrompt || ''} (#${slideIndex + 1})`,
    template || 'editorial',
    slide.visualStyle || '3D Isometric Render'
  );
}

export const exportPresentationToPptx = async (
  slides: StoreSlide[],
  topic: string,
  selectedTemplate: string
) => {
  if (!Array.isArray(slides) || slides.length === 0) {
    throw new Error('No slides available to export');
  }

  const PptxConstructor: any =
    typeof (pptxgen as any) === 'function'
      ? pptxgen
      : (pptxgen as any).default || pptxgen;
  const pres = new PptxConstructor();

  const ShapeType = pres.ShapeType ||
    (PptxConstructor as any).ShapeType || {
      rect: 'rect',
      ellipse: 'ellipse',
      star5: 'star5',
      hexagon: 'hexagon',
    };

  const ChartType = pres.ChartType ||
    (PptxConstructor as any).ChartType || {
      bar: 'bar',
      line: 'line',
      area: 'area',
      doughnut: 'doughnut',
      pie: 'pie',
    };

  pres.title = topic || 'SlideAI Presentation';
  pres.author = 'SlideAI Studio';
  pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 widescreen

  const themeBgHex = getThemeBgHex(selectedTemplate);
  const isDark = isDarkThemeByLuminance(themeBgHex);

  let textColor = isDark ? 'F8FAFC' : '152036';
  let subtextColor = isDark ? '94A3B8' : '475569';
  let accentColor = '2563EB';
  let cardBg = isDark ? '1E293B' : 'FFFFFF';

  if (selectedTemplate === 'aurora') {
    accentColor = '7B2FF7';
    cardBg = '1A103C';
  } else if (selectedTemplate === 'royale') {
    accentColor = 'D4A843';
    textColor = 'FAF3E0';
    cardBg = '16161D';
  } else if (selectedTemplate === 'cinema') {
    accentColor = 'DC143C';
    cardBg = '1F0910';
  } else if (selectedTemplate === 'ocean') {
    accentColor = '00B4D8';
    cardBg = '111C33';
  } else if (selectedTemplate === 'paper') {
    textColor = '3D2B1F';
    subtextColor = '4A3728';
    accentColor = '7C3F1D';
  } else if (selectedTemplate === 'editorial') {
    textColor = '152036';
    subtextColor = '334155';
    accentColor = '2563EB';
  } else if (selectedTemplate === 'arctic') {
    textColor = '0F172A';
    subtextColor = '475569';
    accentColor = '0055CC';
  } else if (selectedTemplate === 'dusk') {
    accentColor = 'E8720C';
    cardBg = '2D1200';
  }

  const brandKit = storageService.getBrandKit();
  if (brandKit?.enabled) {
    accentColor = normalizeHexColor(brandKit.accentColor, accentColor);
    if (!isDark && brandKit.primaryColor) {
      textColor = normalizeHexColor(brandKit.primaryColor, textColor);
    }
  }
  const brandLabel =
    brandKit?.enabled && brandKit.companyName
      ? brandKit.companyName.toUpperCase()
      : 'SLIDE AI STUDIO';

  const slideW = 13.33;

  for (let i = 0; i < slides.length; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const slide = slides[i];
    if (!slide) continue;

    const safeContent = Array.isArray(slide.content) ? slide.content : [];
    const safeTitle = slide.title || topic || `Slide ${i + 1}`;
    const pptSlide = pres.addSlide();
    pptSlide.background = getThemeBackgroundFill(selectedTemplate);

    // Populate Speaker Notes on every slide in the deck for PowerPoint Presenter View
    const speakerNotesText = resolveSlideSpeakerNotes(slide);
    if (typeof pptSlide.addNotes === 'function') {
      pptSlide.addNotes(speakerNotesText);
    }

    // Subtle Theme Background Accents
    if (selectedTemplate === 'aurora') {
      pptSlide.addShape(ShapeType.ellipse, {
        x: -2,
        y: -2,
        w: 8,
        h: 8,
        fill: { color: '7B2FF7', transparency: 85 },
      });
      pptSlide.addShape(ShapeType.ellipse, {
        x: 8,
        y: 3,
        w: 7,
        h: 7,
        fill: { color: '0BDDDE', transparency: 85 },
      });
    } else if (selectedTemplate === 'royale') {
      pptSlide.addShape(ShapeType.rect, {
        x: 0,
        y: 0,
        w: 13.33,
        h: 0.05,
        fill: { color: 'D4A843' },
      });
      pptSlide.addShape(ShapeType.rect, {
        x: 0,
        y: 7.45,
        w: 13.33,
        h: 0.05,
        fill: { color: 'D4A843' },
      });
    } else if (selectedTemplate === 'editorial') {
      pptSlide.addShape(ShapeType.rect, {
        x: 0,
        y: 7.42,
        w: 13.33,
        h: 0.08,
        fill: { color: accentColor },
      });
    }

    // Branding / Watermark
    pptSlide.addText(brandLabel, {
      x: 9.8,
      y: 7.05,
      w: 3.0,
      h: 0.3,
      fontSize: 8,
      fontFace: 'Courier New',
      color: subtextColor,
      transparency: 40,
      align: 'right',
    });

    const fontConfig = getFontPairConfig(slide.fontPair, selectedTemplate);
    const headFont = fontConfig.pptxHeadingFont || 'Georgia';
    const bodyFont = fontConfig.pptxBodyFont || 'Arial';
    const hasCallout = Boolean(slide.callout && slide.type !== 'title' && slide.type !== 'conclusion');
    const contentBottomY = hasCallout ? 6.28 : 6.75;

    // Header + Kicker for non-title / non-conclusion slides
    if (slide.type !== 'title' && slide.type !== 'conclusion') {
      const kickerStr = (
        slide.kicker || `${String(i + 1).padStart(2, '0')} · EXECUTIVE BRIEFING`
      ).toUpperCase();

      pptSlide.addShape(ShapeType.rect, {
        x: 0.8,
        y: 0.28,
        w: 0.12,
        h: 0.12,
        fill: { color: accentColor },
        rectRadius: 0.03,
      });

      pptSlide.addText(kickerStr, {
        x: 0.98,
        y: 0.22,
        w: 8.5,
        h: 0.25,
        fontSize: 8.5,
        bold: true,
        color: accentColor,
        fontFace: 'Courier New',
      });

      const headerRuns = parseHTMLToPptx(safeTitle, {
        fontSize: 25,
        bold: true,
        color: textColor,
        fontFace: headFont,
      });
      pptSlide.addText(headerRuns, {
        x: 0.8,
        y: 0.46,
        w: 11.5,
        h: 0.65,
        valign: 'middle',
        fit: 'shrink',
      });

      pptSlide.addShape(ShapeType.rect, {
        x: 0.8,
        y: 1.14,
        w: 1.3,
        h: 0.05,
        fill: { color: accentColor },
        rectRadius: 0.02,
      });
    }

    // Helper to render a SlideAI card with optional extracted KPI counter & numbered badge
    const renderSlideAIPptxCard = (
      textItem: any,
      idx: number,
      xPos: number,
      yPos: number,
      cardW: number,
      cardH: number
    ) => {
      const rawStr =
        typeof textItem === 'string'
          ? textItem
          : textItem?.caption || textItem?.prompt || '';
      const parsed = parseCardKpiAndHeading(rawStr);
      const isMinimal = slide.cardVariant === 'minimal';
      const isBordered = slide.cardVariant === 'bordered';

      if (!isMinimal) {
        pptSlide.addShape(ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: cardW,
          h: cardH,
          fill: { color: cardBg },
          rectRadius: 0.12,
          line: {
            color: idx === 0 && isBordered ? accentColor : isDark ? '334155' : 'CBD5E1',
            width: isBordered ? 1.5 : 1,
          },
        });
      }

      // Left accent bar
      pptSlide.addShape(ShapeType.rect, {
        x: xPos + (isMinimal ? 0 : 0.08),
        y: yPos + 0.2,
        w: 0.06,
        h: Math.max(0.3, cardH - 0.4),
        fill: { color: accentColor },
      });

      if (parsed.metric || slide.layout === 'kpi-cards') {
        const displayMetric = parsed.metric || `0${idx + 1}`;
        const displayHeading = (parsed.heading || `KEY DRIVER 0${idx + 1}`).toUpperCase();

        pptSlide.addText(displayMetric, {
          x: xPos + 0.26,
          y: yPos + 0.12,
          w: 1.65,
          h: 0.42,
          fontSize: 20,
          bold: true,
          color: accentColor,
          fontFace: headFont,
          valign: 'middle',
          fit: 'shrink',
        });

        pptSlide.addText(displayHeading, {
          x: xPos + 1.95,
          y: yPos + 0.16,
          w: Math.max(1.0, cardW - 2.15),
          h: 0.34,
          fontSize: 8.5,
          bold: true,
          color: subtextColor,
          fontFace: 'Courier New',
          valign: 'middle',
          fit: 'shrink',
        });

        const bodyRuns = parseHTMLToPptx(parsed.body || rawStr, {
          fontSize: slide.density === 'compact' ? 12 : 13.5,
          color: textColor,
          fontFace: bodyFont,
        });
        pptSlide.addText(bodyRuns, {
          x: xPos + 0.26,
          y: yPos + 0.56,
          w: cardW - 0.42,
          h: Math.max(0.45, cardH - 0.68),
          valign: 'top',
          fit: 'shrink',
        });
      } else {
        // Numbered badge + body
        pptSlide.addShape(ShapeType.rect, {
          x: xPos + 0.24,
          y: yPos + (cardH - 0.38) / 2,
          w: 0.38,
          h: 0.38,
          fill: { color: accentColor },
          rectRadius: 0.08,
        });
        pptSlide.addText(`0${idx + 1}`, {
          x: xPos + 0.24,
          y: yPos + (cardH - 0.38) / 2,
          w: 0.38,
          h: 0.38,
          align: 'center',
          valign: 'middle',
          fontSize: 10,
          bold: true,
          color: 'FFFFFF',
          fontFace: 'Courier New',
        });

        const runs = parseHTMLToPptx(rawStr, {
          fontSize: slide.density === 'compact' ? 13 : 14.5,
          color: textColor,
          fontFace: bodyFont,
        });
        pptSlide.addText(runs, {
          x: xPos + 0.74,
          y: yPos + 0.12,
          w: cardW - 0.92,
          h: cardH - 0.24,
          valign: 'middle',
          fit: 'shrink',
        });
      }
    };

    switch (slide.type) {
      case 'title': {
        const kickerTitle = (slide.kicker || '01 · EXECUTIVE KEYNOTE BRIEFING').toUpperCase();
        pptSlide.addText(kickerTitle, {
          x: 1.2,
          y: 1.25,
          w: slideW - 2.4,
          h: 0.35,
          align: 'center',
          fontSize: 10,
          bold: true,
          color: accentColor,
          fontFace: 'Courier New',
        });

        const titleRuns = parseHTMLToPptx(safeTitle, {
          fontSize: 44,
          bold: true,
          color: textColor,
          fontFace: headFont,
        });
        pptSlide.addText(titleRuns, {
          x: 1.2,
          y: 1.7,
          w: slideW - 2.4,
          h: 2.0,
          align: 'center',
          valign: 'middle',
          fit: 'shrink',
        });

        pptSlide.addShape(ShapeType.rect, {
          x: (slideW - 2.0) / 2,
          y: 3.85,
          w: 2.0,
          h: 0.07,
          fill: { color: accentColor },
          rectRadius: 0.03,
        });

        const subtitleText = safeContent
          .map((c) => (typeof c === 'string' ? c : c?.caption || ''))
          .filter(Boolean)
          .join('  •  ');
        const subtitleRuns = parseHTMLToPptx(subtitleText || topic, {
          fontSize: 17,
          color: subtextColor,
          fontFace: bodyFont,
        });
        pptSlide.addText(subtitleRuns, {
          x: 1.8,
          y: 4.15,
          w: slideW - 3.6,
          h: 1.4,
          align: 'center',
          valign: 'top',
          fit: 'shrink',
        });
        break;
      }

      case 'bullet':
      case 'content':
      case 'image': {
        const isSplitSlide =
          slide.type === 'image' ||
          slide.layout === 'split-right' ||
          slide.layout === 'split-left';
        const isImageLeft = slide.layout === 'split-left';
        const availH = contentBottomY - 1.38;

        if (isSplitSlide) {
          const imgW = 5.35;
          const imgH = availH;
          const imgX = isImageLeft ? 0.8 : slideW - 0.8 - imgW;
          const imgY = 1.38;

          const base64Png = await resolveSlideVisualPngData(slide, selectedTemplate, i);

          pptSlide.addShape(ShapeType.rect, {
            x: imgX - 0.05,
            y: imgY - 0.05,
            w: imgW + 0.1,
            h: imgH + 0.1,
            fill: { color: accentColor, transparency: 85 },
            rectRadius: 0.1,
          });

          try {
            pptSlide.addImage({
              data: base64Png,
              x: imgX,
              y: imgY,
              w: imgW,
              h: imgH,
              sizing: { type: 'contain', w: imgW, h: imgH },
            });
          } catch {
            pptSlide.addShape(ShapeType.rect, {
              x: imgX,
              y: imgY,
              w: imgW,
              h: imgH,
              fill: { color: isDark ? '1E293B' : 'F1F5F9' },
              rectRadius: 0.1,
            });
          }

          const cardsX = isImageLeft ? 0.8 + imgW + 0.45 : 0.8;
          const cardsW = slideW - 1.6 - imgW - 0.45;
          const items = safeContent.slice(0, 4);
          const count = Math.max(1, items.length);
          const gapY = 0.2;
          const cardH = (availH - (count - 1) * gapY) / count;

          items.forEach((item, idx) => {
            renderSlideAIPptxCard(
              item,
              idx,
              cardsX,
              1.38 + idx * (cardH + gapY),
              cardsW,
              cardH
            );
          });
        } else if (
          slide.layout === 'three-column' ||
          (slide.layout === 'kpi-cards' && safeContent.length === 3)
        ) {
          const items = safeContent.slice(0, 3);
          const cols = 3;
          const gapX = 0.35;
          const cardW = (slideW - 1.6 - 2 * gapX) / cols;
          const cardH = availH;

          items.forEach((item, idx) => {
            renderSlideAIPptxCard(
              item,
              idx,
              0.8 + idx * (cardW + gapX),
              1.38,
              cardW,
              cardH
            );
          });
        } else if (
          slide.type === 'content' ||
          slide.layout === 'bento-grid' ||
          slide.layout === 'kpi-cards'
        ) {
          const items = safeContent.slice(0, 4);
          const cols = 2;
          const rows = Math.max(1, Math.ceil(items.length / cols));
          const gapX = 0.4;
          const gapY = 0.3;
          const cardW = (slideW - 1.6 - gapX) / cols;
          const cardH = (availH - (rows - 1) * gapY) / rows;

          items.forEach((item, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            renderSlideAIPptxCard(
              item,
              idx,
              0.8 + col * (cardW + gapX),
              1.38 + row * (cardH + gapY),
              cardW,
              cardH
            );
          });
        } else {
          // Standard full-width SlideAI bullet cards
          const items = safeContent.slice(0, 5);
          const count = Math.max(1, items.length);
          const gapY = 0.18;
          const cardH = (availH - (count - 1) * gapY) / count;

          items.forEach((item, idx) => {
            renderSlideAIPptxCard(
              item,
              idx,
              0.8,
              1.38 + idx * (cardH + gapY),
              slideW - 1.6,
              cardH
            );
          });
        }
        break;
      }

      case 'chart': {
        const rawChartData =
          Array.isArray(slide.chartData) && slide.chartData.length >= 2
            ? slide.chartData
            : [
                { label: 'Q1 Baseline', value: 42 },
                { label: 'Q2 Automation', value: 78 },
                { label: 'Q3 Expansion', value: 124 },
                { label: 'Q4 Target', value: 186 },
              ];

        const chartLabels = rawChartData.map((d, idx) =>
          String(d?.label || `Metric ${idx + 1}`).slice(0, 32)
        );
        const chartValues = rawChartData.map((d) => {
          const num = Number(d?.value);
          return Number.isFinite(num) ? Math.max(0, num) : 50;
        });

        let chartAdded = false;
        try {
          let nativeChartType = ChartType.bar || 'bar';
          if (slide.chartType === 'line') nativeChartType = ChartType.line || 'line';
          else if (slide.chartType === 'area') nativeChartType = ChartType.area || 'area';
          else if (slide.chartType === 'pie') nativeChartType = ChartType.doughnut || 'doughnut';

          const chartPalette =
            slide.chartType === 'pie'
              ? [accentColor, '10B981', '00A3FF', 'F59E0B', '8B5CF6', 'EC4899']
              : [accentColor];

          const chartOptions = buildThemeAwareChartOptions(themeBgHex, {
            x: 0.9,
            y: 1.4,
            w: slideW - 1.8,
            h: 3.8,
            showValue: true,
            catAxisLabelFontSize: 10,
            valAxisLabelFontSize: 9,
            chartColors: chartPalette,
            barGapWidthPct: 60,
            showLegend: slide.chartType === 'pie',
            legendPos: 'r',
            legendColor: isDark ? 'F8FAFC' : '0F172A',
          });

          pptSlide.addChart(
            nativeChartType,
            [
              {
                name: safeTitle.slice(0, 40),
                labels: chartLabels,
                values: chartValues,
              },
            ],
            chartOptions as any
          );
          chartAdded = true;
        } catch {
          chartAdded = false;
        }

        // Vector Bar Chart Fallback if native addChart threw an error
        if (!chartAdded) {
          const maxVal = Math.max(1, ...chartValues);
          const barAreaX = 1.2;
          const barAreaY = 1.6;
          const barAreaW = slideW - 2.4;
          const barAreaH = 3.2;
          const barSlotW = barAreaW / chartValues.length;
          const themeChartTokens = buildThemeAwareChartOptions(themeBgHex);

          chartValues.forEach((val, idx) => {
            const barH = Math.max(0.25, (val / maxVal) * (barAreaH - 0.5));
            const barW = Math.min(1.3, barSlotW * 0.6);
            const x = barAreaX + idx * barSlotW + (barSlotW - barW) / 2;
            const y = barAreaY + barAreaH - barH;

            pptSlide.addShape(ShapeType.rect, {
              x,
              y,
              w: barW,
              h: barH,
              fill: { color: accentColor },
              rectRadius: 0.06,
            });
            pptSlide.addText(String(val), {
              x: barAreaX + idx * barSlotW,
              y: y - 0.35,
              w: barSlotW,
              h: 0.3,
              align: 'center',
              fontSize: 11,
              bold: true,
              color: themeChartTokens.dataLabelColor,
            });
            pptSlide.addText(chartLabels[idx], {
              x: barAreaX + idx * barSlotW,
              y: barAreaY + barAreaH + 0.08,
              w: barSlotW,
              h: 0.35,
              align: 'center',
              fontSize: 10,
              color: themeChartTokens.catAxisLabelColor,
            });
          });
        }

        // Bottom Takeaway Cards
        const insightStartX = 0.9;
        const insightW = 3.65;
        const insightGap = 0.28;
        const insightY = 5.55;

        safeContent.slice(0, 3).forEach((text, idx) => {
          const runs = parseHTMLToPptx(text, {
            fontSize: 11,
            color: textColor,
            fontFace: 'Arial',
          });
          const x = insightStartX + idx * (insightW + insightGap);

          pptSlide.addShape(ShapeType.rect, {
            x,
            y: insightY,
            w: insightW,
            h: 1.1,
            fill: { color: cardBg },
            rectRadius: 0.1,
            line: { color: accentColor, width: 1 },
          });

          pptSlide.addText(runs, {
            x: x + 0.12,
            y: insightY + 0.08,
            w: insightW - 0.24,
            h: 0.94,
            align: 'center',
            valign: 'middle',
            fit: 'shrink',
          });
        });
        break;
      }

      case 'process':
      case 'timeline': {
        const items = safeContent.slice(0, 5);
        const maxSteps = items.length;
        const startY = 1.55;
        const stepH = 1.0;

        items.forEach((text, idx) => {
          const runs = parseHTMLToPptx(text, {
            fontSize: 14,
            color: textColor,
            fontFace: 'Arial',
          });

          pptSlide.addShape(ShapeType.rect, {
            x: 0.8,
            y: startY + idx * stepH,
            w: 0.6,
            h: 0.6,
            fill: { color: accentColor },
            rectRadius: 0.15,
          });
          pptSlide.addText(String(idx + 1), {
            x: 0.8,
            y: startY + idx * stepH,
            w: 0.6,
            h: 0.6,
            align: 'center',
            valign: 'middle',
            bold: true,
            fontSize: 16,
            color: 'FFFFFF',
          });

          if (idx < maxSteps - 1) {
            pptSlide.addShape(ShapeType.rect, {
              x: 1.07,
              y: startY + idx * stepH + 0.6,
              w: 0.05,
              h: stepH - 0.6,
              fill: { color: accentColor, transparency: 55 },
            });
          }

          pptSlide.addShape(ShapeType.rect, {
            x: 1.6,
            y: startY + idx * stepH,
            w: 10.8,
            h: 0.82,
            fill: { color: cardBg },
            rectRadius: 0.1,
            line: { color: isDark ? '334155' : 'E2E8F0', width: 1 },
          });

          pptSlide.addText(runs, {
            x: 1.8,
            y: startY + idx * stepH,
            w: 10.4,
            h: 0.82,
            valign: 'middle',
            fit: 'shrink',
          });
        });
        break;
      }

      case 'comparison': {
        const colW = 5.3;
        const colH = 4.9;
        const gap = 0.9;
        const startX = (slideW - (2 * colW + gap)) / 2;
        const startY = 1.5;

        // Column A
        pptSlide.addShape(ShapeType.rect, {
          x: startX,
          y: startY,
          w: colW,
          h: colH,
          fill: { color: cardBg },
          rectRadius: 0.15,
          line: { color: '94A3B8', width: 1.5 },
        });
        pptSlide.addText('BASELINE / LEGACY', {
          x: startX,
          y: startY + 0.25,
          w: colW,
          h: 0.45,
          fontSize: 13,
          bold: true,
          color: subtextColor,
          align: 'center',
        });
        const compARuns = parseHTMLToPptx(safeContent[0] || '', {
          fontSize: 14,
          color: textColor,
          fontFace: 'Arial',
        });
        pptSlide.addText(compARuns, {
          x: startX + 0.35,
          y: startY + 0.85,
          w: colW - 0.7,
          h: colH - 1.15,
          valign: 'top',
          fit: 'shrink',
        });

        // Column B
        pptSlide.addShape(ShapeType.rect, {
          x: startX + colW + gap,
          y: startY,
          w: colW,
          h: colH,
          fill: { color: cardBg },
          rectRadius: 0.15,
          line: { color: accentColor, width: 2 },
        });
        pptSlide.addText('MODERN ARCHITECTURE', {
          x: startX + colW + gap,
          y: startY + 0.25,
          w: colW,
          h: 0.45,
          fontSize: 13,
          bold: true,
          color: accentColor,
          align: 'center',
        });
        const compBRuns = parseHTMLToPptx(safeContent[1] || safeContent[0] || '', {
          fontSize: 14,
          color: textColor,
          fontFace: 'Arial',
        });
        pptSlide.addText(compBRuns, {
          x: startX + colW + gap + 0.35,
          y: startY + 0.85,
          w: colW - 0.7,
          h: colH - 1.15,
          valign: 'top',
          fit: 'shrink',
        });
        break;
      }

      case 'perspective': {
        const cardW = 3.5;
        const cardH = 4.6;
        const gap = 0.45;
        const totalWidth = 3 * cardW + 2 * gap;
        const startX = (slideW - totalWidth) / 2;
        const startY = 1.6;

        safeContent.slice(0, 3).forEach((item, idx) => {
          const xPos = startX + idx * (cardW + gap);
          const yOffset = Math.abs(idx - 1) * 0.15;

          pptSlide.addShape(ShapeType.rect, {
            x: xPos,
            y: startY + yOffset,
            w: cardW,
            h: cardH,
            fill: { color: cardBg },
            rectRadius: 0.16,
            line: {
              color: idx === 1 ? accentColor : isDark ? '334155' : 'CBD5E1',
              width: idx === 1 ? 2 : 1,
            },
          });

          pptSlide.addShape(ShapeType.rect, {
            x: xPos + 0.3,
            y: startY + yOffset + 0.3,
            w: 0.55,
            h: 0.55,
            fill: { color: accentColor },
            rectRadius: 0.12,
          });
          pptSlide.addText(`0${idx + 1}`, {
            x: xPos + 0.3,
            y: startY + yOffset + 0.3,
            w: 0.55,
            h: 0.55,
            align: 'center',
            valign: 'middle',
            bold: true,
            fontSize: 15,
            color: 'FFFFFF',
          });

          const contentRuns = parseHTMLToPptx(item, {
            fontSize: 14,
            color: textColor,
            fontFace: 'Arial',
          });
          pptSlide.addText(contentRuns, {
            x: xPos + 0.3,
            y: startY + yOffset + 1.1,
            w: cardW - 0.6,
            h: cardH - 1.5,
            valign: 'top',
            fit: 'shrink',
          });
        });
        break;
      }

      case 'conclusion': {
        pptSlide.addShape(ShapeType.ellipse, {
          x: (slideW - 1.1) / 2,
          y: 1.1,
          w: 1.1,
          h: 1.1,
          fill: { color: accentColor },
        });
        pptSlide.addText('✓', {
          x: (slideW - 1.1) / 2,
          y: 1.1,
          w: 1.1,
          h: 1.1,
          align: 'center',
          valign: 'middle',
          fontSize: 34,
          color: 'FFFFFF',
          bold: true,
        });

        const concTitleRuns = parseHTMLToPptx(safeTitle, {
          fontSize: 38,
          bold: true,
          color: textColor,
          fontFace: 'Georgia',
        });
        pptSlide.addText(concTitleRuns, {
          x: 1.5,
          y: 2.45,
          w: slideW - 3,
          h: 1.1,
          align: 'center',
          valign: 'middle',
          fit: 'shrink',
        });

        const summaryJoined = safeContent
          .map((c) => (typeof c === 'string' ? c : c?.caption || ''))
          .filter(Boolean)
          .join('   •   ');
        const concRuns = parseHTMLToPptx(summaryJoined, {
          fontSize: 16,
          color: subtextColor,
          fontFace: 'Arial',
        });
        pptSlide.addText(concRuns, {
          x: 1.5,
          y: 3.9,
          w: slideW - 3,
          h: 2.0,
          align: 'center',
          valign: 'top',
          fit: 'shrink',
        });
        break;
      }

      case 'quote': {
        const quoteText =
          typeof safeContent[0] === 'string'
            ? safeContent[0]
            : safeContent[0]?.caption || safeTitle;
        const authorText =
          typeof safeContent[1] === 'string'
            ? safeContent[1]
            : safeContent[1]?.caption || '';

        const quoteRuns = parseHTMLToPptx(quoteText, {
          fontSize: 28,
          italic: true,
          bold: true,
          color: textColor,
          fontFace: 'Georgia',
        });
        pptSlide.addText(quoteRuns, {
          x: 1.5,
          y: 2.1,
          w: slideW - 3.0,
          h: 2.5,
          align: 'center',
          valign: 'middle',
          fit: 'shrink',
        });

        if (authorText) {
          const authorRuns = parseHTMLToPptx(`— ${authorText}`, {
            fontSize: 16,
            color: accentColor,
            fontFace: 'Arial',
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
          typeof safeContent[0] === 'string'
            ? safeContent[0]
            : safeContent[0]?.caption || safeTitle;
        const qRuns = parseHTMLToPptx(questionText, {
          fontSize: 19,
          bold: true,
          color: textColor,
          fontFace: 'Arial',
        });
        pptSlide.addText(qRuns, {
          x: 0.8,
          y: 1.5,
          w: slideW - 1.6,
          h: 1.0,
          valign: 'middle',
          fit: 'shrink',
        });

        const options = safeContent.slice(1, 5);
        options.forEach((opt, optIdx) => {
          const isCorrect = slide.correctAnswer === optIdx + 1;
          const yPos = 2.7 + optIdx * 0.95;
          pptSlide.addShape(ShapeType.rect, {
            x: 0.8,
            y: yPos,
            w: slideW - 1.6,
            h: 0.78,
            fill: { color: cardBg },
            rectRadius: 0.1,
            line: {
              color: isCorrect ? accentColor : isDark ? '334155' : 'CBD5E1',
              width: isCorrect ? 2 : 1,
            },
          });
          const optRuns = parseHTMLToPptx(opt, {
            fontSize: 14,
            bold: isCorrect,
            color: textColor,
            fontFace: 'Arial',
          });
          pptSlide.addText(optRuns, {
            x: 1.1,
            y: yPos,
            w: slideW - 2.2,
            h: 0.78,
            valign: 'middle',
            fit: 'shrink',
          });
        });
        break;
      }

      default: {
        const defaultRuns = parseHTMLToPptx(
          safeContent
            .map((c) => (typeof c === 'string' ? c : c?.caption || ''))
            .filter(Boolean)
            .join('\n'),
          {
            fontSize: 17,
            color: textColor,
            fontFace: 'Arial',
          }
        );
        pptSlide.addText(defaultRuns, {
          x: 1.0,
          y: 1.8,
          w: slideW - 2.0,
          h: 4.5,
          align: 'left',
          valign: 'top',
          fit: 'shrink',
        });
      }
    }

    // Bottom SlideAI Executive Callout Takeaway Banner
    if (hasCallout && slide.callout) {
      pptSlide.addShape(ShapeType.rect, {
        x: 0.8,
        y: 6.42,
        w: slideW - 1.6,
        h: 0.54,
        fill: { color: cardBg },
        rectRadius: 0.1,
        line: { color: accentColor, width: 1.2 },
      });

      pptSlide.addShape(ShapeType.rect, {
        x: 0.92,
        y: 6.53,
        w: 0.32,
        h: 0.32,
        fill: { color: accentColor },
        rectRadius: 0.06,
      });
      pptSlide.addText('★', {
        x: 0.92,
        y: 6.53,
        w: 0.32,
        h: 0.32,
        align: 'center',
        valign: 'middle',
        fontSize: 10,
        bold: true,
        color: 'FFFFFF',
      });

      const calloutRuns = parseHTMLToPptx(slide.callout, {
        fontSize: 11.5,
        bold: true,
        color: textColor,
        fontFace: bodyFont,
      });
      pptSlide.addText(calloutRuns, {
        x: 1.35,
        y: 6.44,
        w: slideW - 2.3,
        h: 0.5,
        valign: 'middle',
        fit: 'shrink',
      });
    }
  }

  const cleanFileName = `${
    (topic || 'presentation')
      .replace(/[^a-z0-9]/gi, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .toLowerCase()
      .slice(0, 60) || 'presentation'
  }.pptx`;

  try {
    const blob = (await pres.write({ outputType: 'blob' })) as Blob;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch {
    await pres.writeFile({ fileName: cleanFileName });
  }
};

export const exportToPptx = exportPresentationToPptx;
