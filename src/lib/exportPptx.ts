import pptxgen from 'pptxgenjs';
import type { Slide as StoreSlide } from '../store/slideStore';
import { storageService } from './storageService';
import { generateProceduralSlideImage } from './proceduralImageGenerator';
import { getFontPairConfig, parseCardKpiAndHeading } from './slideFormatUtils';
import {
  resolveSmartDiagramLayout,
  parseCycleLoopSteps,
  parseLayeredStackTiers,
  parseMultiPillarCards,
  parseBentoMetricsCards,
} from './smartDiagramUtils';
import { themes } from '../components/slides/SlideTheme';

export const PPTX_VISUAL_CANVAS_WIDTH = 1600;
export const PPTX_VISUAL_CANVAS_HEIGHT = 1200;

export function normalizeHexColor(color: string | undefined, fallback: string = 'FA541C'): string {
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
 * Returns the active theme's background hex color (defaults to '#FAF6EF' for Aesthetics).
 */
export function getThemeBgHex(themeOrHex: string): string {
  if (!themeOrHex) return '#FAF6EF';
  const trimmed = themeOrHex.trim();
  if (/^#?[0-9A-Fa-f]{6}$/.test(trimmed) || /^#?[0-9A-Fa-f]{3}$/.test(trimmed)) {
    return `#${normalizeHexColor(trimmed, 'FAF6EF')}`;
  }
  const themeObj = themes[trimmed] || themes.aesthetics;
  if (themeObj?.bgHex) {
    return themeObj.bgHex;
  }
  return '#FAF6EF';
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
  template: string = 'aesthetics',
  slideIndex: number = 0
): string {
  const width = PPTX_VISUAL_CANVAS_WIDTH;
  const height = PPTX_VISUAL_CANVAS_HEIGHT;
  const bgHex = `#${normalizeHexColor(getThemeBgHex(template), 'FAF6EF')}`;
  const isDark = isDarkThemeByLuminance(bgHex);

  const primaryHex = '#FA541C';
  const secondaryHex = '#FFA940';

  const bgStart = isDark ? bgHex : '#FAF6EF';
  const bgEnd = isDark ? '#1C1917' : '#FFF0E6';
  const cardFill = isDark ? '#292524' : '#FFFFFF';
  const cardStroke = isDark ? '#44403C' : '#F0E6D8';
  const textPrimary = isDark ? '#FAF6EF' : '#1C1917';
  const textMuted = isDark ? '#A8A29E' : '#78716C';
  const gridStroke = isDark ? 'rgba(250,246,239,0.08)' : 'rgba(28,25,23,0.05)';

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

  let textColor = '1C1917';
  const subtextColor = '78716C';
  let accentColor = 'FA541C';
  const accentYellow = 'FFA940';
  const surfaceTinted = 'FFF0E6';
  const borderHex = 'F0E6D8';
  const cardBg = 'FFFFFF';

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
      : 'SLIDE AI · AESTHETICS';

  const slideW = 13.33;

  for (let i = 0; i < slides.length; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const slide = slides[i];
    if (!slide) continue;

    const safeContent = Array.isArray(slide.content) ? slide.content : [];
    const safeTitle = slide.title || topic || `Slide ${i + 1}`;
    const pptSlide = pres.addSlide();
    pptSlide.background =
      slide.type === 'conclusion'
        ? { color: accentColor }
        : getThemeBackgroundFill(selectedTemplate);

    // Populate Speaker Notes on every slide in the deck for PowerPoint Presenter View
    const speakerNotesText = resolveSlideSpeakerNotes(slide);
    if (typeof pptSlide.addNotes === 'function') {
      pptSlide.addNotes(speakerNotesText);
    }

    // Aesthetics Warm Cream & Poppy Editorial Corner Petal & Bottom Strip Accents
    pptSlide.addShape(ShapeType.ellipse, {
      x: 11.4,
      y: -1.1,
      w: 3.2,
      h: 3.2,
      fill: { color: slide.type === 'conclusion' ? accentYellow : accentColor, transparency: 15 },
    });
    pptSlide.addShape(ShapeType.ellipse, {
      x: -1.0,
      y: 5.8,
      w: 2.6,
      h: 2.6,
      fill: { color: slide.type === 'conclusion' ? 'FAF6EF' : surfaceTinted, transparency: 10 },
    });
    pptSlide.addShape(ShapeType.rect, {
      x: 0,
      y: 7.42,
      w: 13.33,
      h: 0.08,
      fill: { color: slide.type === 'conclusion' ? accentYellow : accentColor },
    });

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
          rectRadius: 0.14,
          line: {
            color: idx === 0 && isBordered ? accentColor : borderHex,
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

    const smartDiagramKind = resolveSmartDiagramLayout(slide);

    if (smartDiagramKind === 'CYCLE_LOOP') {
      const steps = parseCycleLoopSteps({ title: safeTitle, content: safeContent }, topic);
      const availH = contentBottomY - 1.38;
      // Left: Native orbital vector ring + step badges
      const ringCenterX = 2.85;
      const ringCenterY = 1.38 + availH / 2;
      const ringR = 1.65;

      pptSlide.addShape(ShapeType.ellipse, {
        x: ringCenterX - ringR,
        y: ringCenterY - ringR,
        w: ringR * 2,
        h: ringR * 2,
        fill: { color: cardBg, transparency: 40 },
        line: { color: accentColor, width: 2.2, dashType: 'dash' },
      });

      pptSlide.addShape(ShapeType.ellipse, {
        x: ringCenterX - 0.88,
        y: ringCenterY - 0.88,
        w: 1.76,
        h: 1.76,
        fill: { color: cardBg },
        line: { color: accentColor, width: 2 },
      });

      pptSlide.addText(`CONTINUOUS\n${steps.length}-STAGE LOOP`, {
        x: ringCenterX - 0.82,
        y: ringCenterY - 0.45,
        w: 1.64,
        h: 0.9,
        align: 'center',
        valign: 'middle',
        fontSize: 9.5,
        bold: true,
        color: textColor,
        fontFace: headFont,
      });

      steps.forEach((step, sIdx) => {
        const angleRad = ((-90 + (sIdx * 360) / steps.length) * Math.PI) / 180;
        const nodeX = ringCenterX + ringR * Math.cos(angleRad);
        const nodeY = ringCenterY + ringR * Math.sin(angleRad);
        const stepColor = normalizeHexColor(step.accentHex, accentColor);

        pptSlide.addShape(ShapeType.ellipse, {
          x: nodeX - 0.28,
          y: nodeY - 0.28,
          w: 0.56,
          h: 0.56,
          fill: { color: cardBg },
          line: { color: stepColor, width: 2.2 },
        });
        pptSlide.addText(step.stepNumber, {
          x: nodeX - 0.28,
          y: nodeY - 0.28,
          w: 0.56,
          h: 0.56,
          align: 'center',
          valign: 'middle',
          fontSize: 9,
          bold: true,
          color: stepColor,
          fontFace: 'Courier New',
        });
      });

      // Right: Callout description cards
      const cardsX = 5.15;
      const cardsW = slideW - 0.8 - cardsX;
      const gapY = 0.14;
      const cardH = (availH - (steps.length - 1) * gapY) / steps.length;

      steps.forEach((step, sIdx) => {
        const yPos = 1.38 + sIdx * (cardH + gapY);
        const stepColor = normalizeHexColor(step.accentHex, accentColor);

        pptSlide.addShape(ShapeType.rect, {
          x: cardsX,
          y: yPos,
          w: cardsW,
          h: cardH,
          fill: { color: cardBg },
          rectRadius: 0.1,
          line: { color: isDark ? '334155' : 'CBD5E1', width: 1 },
        });
        pptSlide.addShape(ShapeType.rect, {
          x: cardsX + 0.08,
          y: yPos + 0.12,
          w: 0.06,
          h: Math.max(0.24, cardH - 0.24),
          fill: { color: stepColor },
        });
        pptSlide.addShape(ShapeType.rect, {
          x: cardsX + 0.24,
          y: yPos + (cardH - 0.36) / 2,
          w: 0.42,
          h: 0.36,
          fill: { color: stepColor },
          rectRadius: 0.06,
        });
        pptSlide.addText(step.stepNumber, {
          x: cardsX + 0.24,
          y: yPos + (cardH - 0.36) / 2,
          w: 0.42,
          h: 0.36,
          align: 'center',
          valign: 'middle',
          fontSize: 9,
          bold: true,
          color: 'FFFFFF',
          fontFace: 'Courier New',
        });
        pptSlide.addText(step.title, {
          x: cardsX + 0.78,
          y: yPos + 0.08,
          w: cardsW - 0.96,
          h: 0.28,
          fontSize: 12.5,
          bold: true,
          color: textColor,
          fontFace: headFont,
          valign: 'middle',
          fit: 'shrink',
        });
        pptSlide.addText(step.description, {
          x: cardsX + 0.78,
          y: yPos + 0.36,
          w: cardsW - 0.96,
          h: Math.max(0.28, cardH - 0.44),
          fontSize: 10.5,
          color: subtextColor,
          fontFace: bodyFont,
          valign: 'top',
          fit: 'shrink',
        });
      });
    } else if (smartDiagramKind === 'LAYERED_STACK') {
      const tiers = parseLayeredStackTiers({ title: safeTitle, content: safeContent }, topic);
      const availH = contentBottomY - 1.38;
      const gapY = 0.16;
      const tierH = (availH - (tiers.length - 1) * gapY) / tiers.length;

      tiers.forEach((tier, tIdx) => {
        const yPos = 1.38 + tIdx * (tierH + gapY);
        const tierColor = normalizeHexColor(tier.accentHex, accentColor);
        const tierBg = normalizeHexColor(
          isDark ? tier.bgTintDark : tier.bgTintLight,
          cardBg
        );

        pptSlide.addShape(ShapeType.rect, {
          x: 0.8,
          y: yPos,
          w: slideW - 1.6,
          h: tierH,
          fill: { color: tierBg },
          rectRadius: 0.1,
          line: { color: tierColor, width: 1.4 },
        });
        pptSlide.addShape(ShapeType.rect, {
          x: 0.8,
          y: yPos,
          w: 0.12,
          h: tierH,
          fill: { color: tierColor },
        });

        // Left tier badge
        pptSlide.addShape(ShapeType.rect, {
          x: 1.06,
          y: yPos + (tierH - 0.46) / 2,
          w: 1.85,
          h: 0.46,
          fill: { color: tierColor },
          rectRadius: 0.08,
        });
        pptSlide.addText(`${tier.tierNumber} · ${tier.tierLabel}`, {
          x: 1.06,
          y: yPos + (tierH - 0.46) / 2,
          w: 1.85,
          h: 0.46,
          align: 'center',
          valign: 'middle',
          fontSize: 8.5,
          bold: true,
          color: 'FFFFFF',
          fontFace: 'Courier New',
          fit: 'shrink',
        });

        // Center title & summary
        pptSlide.addText(tier.title, {
          x: 3.1,
          y: yPos + 0.1,
          w: 5.5,
          h: 0.34,
          fontSize: 13.5,
          bold: true,
          color: textColor,
          fontFace: headFont,
          valign: 'middle',
          fit: 'shrink',
        });
        pptSlide.addText(tier.description, {
          x: 3.1,
          y: yPos + 0.44,
          w: 5.5,
          h: Math.max(0.32, tierH - 0.52),
          fontSize: 10.5,
          color: subtextColor,
          fontFace: bodyFont,
          valign: 'top',
          fit: 'shrink',
        });

        // Right architecture component chips
        const chips = tier.chips.slice(0, 3);
        const chipW = 1.15;
        chips.forEach((chip, cIdx) => {
          const chipX = slideW - 0.95 - (chips.length - cIdx) * (chipW + 0.1);
          pptSlide.addShape(ShapeType.rect, {
            x: chipX,
            y: yPos + (tierH - 0.38) / 2,
            w: chipW,
            h: 0.38,
            fill: { color: isDark ? '1E293B' : 'F1F5F9' },
            rectRadius: 0.06,
            line: { color: tierColor, width: 1 },
          });
          pptSlide.addText(chip, {
            x: chipX + 0.04,
            y: yPos + (tierH - 0.38) / 2,
            w: chipW - 0.08,
            h: 0.38,
            align: 'center',
            valign: 'middle',
            fontSize: 8,
            bold: true,
            color: textColor,
            fontFace: 'Courier New',
            fit: 'shrink',
          });
        });
      });
    } else if (smartDiagramKind === 'MULTI_PILLAR_PASTEL') {
      const pillars = parseMultiPillarCards({ title: safeTitle, content: safeContent }, topic);
      const availH = contentBottomY - 1.38;
      const cols = pillars.length;
      const gapX = 0.24;
      const cardW = (slideW - 1.6 - (cols - 1) * gapX) / cols;

      pillars.forEach((pillar, pIdx) => {
        const xPos = 0.8 + pIdx * (cardW + gapX);
        const yPos = 1.38;
        const fillHex = normalizeHexColor(
          isDark ? pillar.darkBgHex : pillar.pastelBgHex,
          cardBg
        );
        const topAccent = normalizeHexColor(pillar.accentHex, accentColor);

        pptSlide.addShape(ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: cardW,
          h: availH,
          fill: { color: fillHex },
          rectRadius: 0.12,
          line: { color: topAccent, width: 1.2 },
        });

        // Top accent divider bar
        pptSlide.addShape(ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: cardW,
          h: 0.12,
          fill: { color: topAccent },
        });

        // Numbered badge (01 to 05)
        pptSlide.addText(pillar.number, {
          x: xPos + 0.2,
          y: yPos + 0.24,
          w: 1.0,
          h: 0.45,
          fontSize: 22,
          bold: true,
          color: topAccent,
          fontFace: headFont,
        });

        pptSlide.addText(pillar.tag, {
          x: xPos + 0.2,
          y: yPos + 0.72,
          w: cardW - 0.4,
          h: 0.26,
          fontSize: 8.5,
          bold: true,
          color: topAccent,
          fontFace: 'Courier New',
          fit: 'shrink',
        });

        pptSlide.addShape(ShapeType.rect, {
          x: xPos + 0.2,
          y: yPos + 1.04,
          w: cardW - 0.4,
          h: 0.03,
          fill: { color: topAccent, transparency: 55 },
        });

        pptSlide.addText(pillar.title, {
          x: xPos + 0.2,
          y: yPos + 1.16,
          w: cardW - 0.4,
          h: 0.65,
          fontSize: 13.5,
          bold: true,
          color: textColor,
          fontFace: headFont,
          valign: 'top',
          fit: 'shrink',
        });

        pptSlide.addText(pillar.description, {
          x: xPos + 0.2,
          y: yPos + 1.88,
          w: cardW - 0.4,
          h: Math.max(0.8, availH - 2.05),
          fontSize: 11,
          color: subtextColor,
          fontFace: bodyFont,
          valign: 'top',
          fit: 'shrink',
        });
      });
    } else if (smartDiagramKind === 'BENTO_METRICS') {
      const cards = parseBentoMetricsCards(
        { title: safeTitle, content: safeContent, chartData: slide.chartData },
        topic
      );
      const availH = contentBottomY - 1.38;
      const gapX = 0.28;
      const gapY = 0.24;
      const rowH = (availH - gapY) / 2;
      const totalW = slideW - 1.6;
      const wideW = (totalW - gapX) * 0.58;
      const narrowW = (totalW - gapX) * 0.42;

      cards.forEach((card, cIdx) => {
        const isRow0 = cIdx < 2;
        const yPos = 1.38 + (isRow0 ? 0 : rowH + gapY);
        let xPos = 0.8;
        let cardW = wideW;
        if (cIdx === 0) {
          xPos = 0.8;
          cardW = wideW;
        } else if (cIdx === 1) {
          xPos = 0.8 + wideW + gapX;
          cardW = narrowW;
        } else if (cIdx === 2) {
          xPos = 0.8;
          cardW = narrowW;
        } else {
          xPos = 0.8 + narrowW + gapX;
          cardW = wideW;
        }

        const cardAccent = normalizeHexColor(card.accentHex, accentColor);

        pptSlide.addShape(ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: cardW,
          h: rowH,
          fill: { color: cardBg },
          rectRadius: 0.12,
          line: { color: isDark ? '334155' : 'CBD5E1', width: 1.2 },
        });

        pptSlide.addShape(ShapeType.rect, {
          x: xPos,
          y: yPos,
          w: cardW,
          h: 0.08,
          fill: { color: cardAccent },
        });

        pptSlide.addText(card.metricLabel.toUpperCase(), {
          x: xPos + 0.24,
          y: yPos + 0.16,
          w: cardW * 0.58,
          h: 0.28,
          fontSize: 9,
          bold: true,
          color: subtextColor,
          fontFace: 'Courier New',
          fit: 'shrink',
        });

        pptSlide.addText(card.metricValue, {
          x: xPos + 0.24,
          y: yPos + 0.44,
          w: cardW * 0.52,
          h: 0.62,
          fontSize: 28,
          bold: true,
          color: cardAccent,
          fontFace: headFont,
          valign: 'middle',
          fit: 'shrink',
        });

        pptSlide.addShape(ShapeType.rect, {
          x: xPos + cardW - 1.45,
          y: yPos + 0.18,
          w: 1.2,
          h: 0.28,
          fill: { color: cardAccent, transparency: 82 },
          rectRadius: 0.06,
        });
        pptSlide.addText(card.deltaBadge, {
          x: xPos + cardW - 1.45,
          y: yPos + 0.18,
          w: 1.2,
          h: 0.28,
          align: 'center',
          valign: 'middle',
          fontSize: 8.5,
          bold: true,
          color: cardAccent,
          fontFace: 'Courier New',
        });

        // Mini sparkline bars on right side of card
        const sparkBaseX = xPos + cardW - 1.45;
        const sparkBaseY = yPos + 0.98;
        const maxVal = Math.max(...card.sparklinePoints, 1);
        card.sparklinePoints.forEach((pt: number, pIdx: number) => {
          const barH = Math.max(0.12, (pt / maxVal) * 0.42);
          pptSlide.addShape(ShapeType.rect, {
            x: sparkBaseX + pIdx * 0.17,
            y: sparkBaseY - barH,
            w: 0.12,
            h: barH,
            fill: {
              color: cardAccent,
              transparency: pIdx === card.sparklinePoints.length - 1 ? 0 : 40,
            },
            rectRadius: 0.02,
          });
        });

        pptSlide.addText(card.annotation, {
          x: xPos + 0.24,
          y: yPos + 1.12,
          w: cardW - 0.48,
          h: Math.max(0.45, rowH - 1.24),
          fontSize: 10.5,
          color: textColor,
          fontFace: bodyFont,
          valign: 'top',
          fit: 'shrink',
        });
      });
    } else switch (slide.type) {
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
      pptSlide.addText('◆', {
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
