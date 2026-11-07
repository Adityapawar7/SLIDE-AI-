export type FontPairId =
  | 'editorial-serif'
  | 'jakarta-modern'
  | 'outfit-geometric'
  | 'bricolage-exec'
  | 'mono-technical';

export type SlideDensity = 'compact' | 'balanced' | 'spacious';

export type SlideCardVariant = 'glass' | 'solid' | 'bordered' | 'minimal';

export type SlideLayoutStructure =
  | 'default'
  | 'split-right'
  | 'split-left'
  | 'bento-grid'
  | 'kpi-cards'
  | 'three-column'
  | 'cycle-loop'
  | 'layered-stack'
  | 'multi-pillar-pastel'
  | 'bento-metrics';

export interface FontPairConfig {
  id: FontPairId;
  name: string;
  badge: string;
  headingFontCss: string;
  bodyFontCss: string;
  pptxHeadingFont: string;
  pptxBodyFont: string;
  description: string;
}

export const SLIDEAI_FONT_PAIRS: FontPairConfig[] = [
  {
    id: 'editorial-serif',
    name: 'Editorial Serif',
    badge: 'Playfair + Jakarta',
    headingFontCss: "'Playfair Display', 'Newsreader', Georgia, serif",
    bodyFontCss: "'Plus Jakarta Sans', 'Inter', sans-serif",
    pptxHeadingFont: 'Georgia',
    pptxBodyFont: 'Calibri',
    description: 'High-contrast magazine serif titles paired with crisp geometric body copy',
  },
  {
    id: 'jakarta-modern',
    name: 'Aesthetics Poster Sans',
    badge: 'Plus Jakarta Sans 800/400',
    headingFontCss: 'Plus Jakarta Sans, sans-serif',
    bodyFontCss: 'Plus Jakarta Sans, sans-serif',
    pptxHeadingFont: 'Trebuchet MS',
    pptxBodyFont: 'Arial',
    description: 'Rounded editorial poster typography (800 display headings + 400 body copy)',
  },
  {
    id: 'outfit-geometric',
    name: 'Geometric Display',
    badge: 'Outfit + DM Sans',
    headingFontCss: "'Outfit', 'Plus Jakarta Sans', sans-serif",
    bodyFontCss: "'DM Sans', 'Inter', sans-serif",
    pptxHeadingFont: 'Century Gothic',
    pptxBodyFont: 'Calibri',
    description: 'Bold architectural headlines engineered for high-impact keynote stages',
  },
  {
    id: 'bricolage-exec',
    name: 'Executive Grotesque',
    badge: 'Bricolage + Manrope',
    headingFontCss: "'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif",
    bodyFontCss: "'Manrope', 'Inter', sans-serif",
    pptxHeadingFont: 'Franklin Gothic Medium',
    pptxBodyFont: 'Segoe UI',
    description: 'Authoritative board-level typography with tight tracking and high legibility',
  },
  {
    id: 'mono-technical',
    name: 'Technical Telemetry',
    badge: 'Space + JetBrains Mono',
    headingFontCss: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
    bodyFontCss: "'JetBrains Mono', 'Courier New', monospace",
    pptxHeadingFont: 'Consolas',
    pptxBodyFont: 'Courier New',
    description: 'Precision engineering and quantitative system architecture styling',
  },
];

export const SLIDEAI_LAYOUT_STRUCTURES: {
  id: SlideLayoutStructure;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'default',
    label: 'Standard Adaptive',
    shortLabel: 'Standard',
    description: 'Balanced layout tailored to the active slide type',
  },
  {
    id: 'cycle-loop',
    label: 'Cycle Loop Diagram',
    shortLabel: 'Cycle Loop',
    description: 'Circular 4-to-5 step workflow loop with custom icons & callout descriptions',
  },
  {
    id: 'layered-stack',
    label: 'Layered Architecture Stack',
    shortLabel: 'Layered Stack',
    description: '4-tier horizontal architecture stack from foundational layers to end-user apps',
  },
  {
    id: 'multi-pillar-pastel',
    label: 'Multi-Pillar Pastel Cards',
    shortLabel: 'Multi-Pillar',
    description: '4-to-5 column numbered vertical cards (01–05) with pastel/glass fills & top dividers',
  },
  {
    id: 'bento-metrics',
    label: 'Bento Metrics & Sparklines',
    shortLabel: 'Bento Metrics',
    description: 'Asymmetric 4-card Bento grid mixing big KPI numbers, sparkline trends & annotations',
  },
  {
    id: 'split-right',
    label: 'Split Visual Right',
    shortLabel: 'Split Right',
    description: 'Structured cards on left + generated 3D/editorial visual on right',
  },
  {
    id: 'split-left',
    label: 'Split Visual Left',
    shortLabel: 'Split Left',
    description: 'Generated 3D/editorial visual on left + structured cards on right',
  },
  {
    id: 'bento-grid',
    label: 'Bento Card Grid',
    shortLabel: 'Bento Grid',
    description: 'SlideAI Design System numbered multi-card Bento grid with highlighted lead card',
  },
  {
    id: 'kpi-cards',
    label: 'KPI Metric Cards',
    shortLabel: 'KPI Cards',
    description: 'Oversized quantitative stat counters paired with executive insights',
  },
  {
    id: 'three-column',
    label: '3-Column Pillars',
    shortLabel: '3 Columns',
    description: 'Three equal architectural columns for pillars, phases, or comparisons',
  },
];

export const SLIDEAI_VISUAL_STYLES: {
  id: string;
  label: string;
  shortLabel: string;
}[] = [
  {
    id: '3D Isometric Render',
    label: '3D Isometric Render',
    shortLabel: '3D Isometric',
  },
  {
    id: 'Editorial Photography',
    label: 'Editorial Photography',
    shortLabel: 'Editorial Photo',
  },
  {
    id: 'System Architecture Diagram',
    label: 'System Architecture Diagram',
    shortLabel: 'System Diagram',
  },
  {
    id: 'Abstract Glass Art',
    label: 'Abstract Glass Art',
    shortLabel: 'Abstract Glass',
  },
];

export function getFontPairConfig(fontPairId?: string, _template?: string): FontPairConfig {
  if (fontPairId) {
    const found = SLIDEAI_FONT_PAIRS.find((f) => f.id === fontPairId);
    if (found) return found;
  }
  return SLIDEAI_FONT_PAIRS[1]; // jakarta-modern (Plus Jakarta Sans 800 / 400)
}

export interface ParsedKpiCard {
  metric: string | null;
  heading: string | null;
  body: string;
}

/**
 * Extracts a prominent KPI metric (e.g., "42%", "$4.2M", "+210%", "10x", "18ms")
 * and an optional bold heading from a slide bullet or card text.
 * Never treats bare list index numbers (like "01", "02") as quantitative metrics.
 */
export function parseCardKpiAndHeading(rawText: string): ParsedKpiCard {
  const cleaned = String(rawText || '')
    .replace(/<[^>]*>?/gm, '')
    .trim();

  if (!cleaned) {
    return { metric: null, heading: null, body: '' };
  }

  // Strip leading list index prefixes like "01 · " or "1. " before checking for metrics
  const withoutIndexPrefix = cleaned.replace(/^(?:0?\d+[\s.·:-]+)+/, '').trim();

  // Pattern 1: Explicit "METRIC · Heading — Body" or "METRIC: Heading — Body"
  // Require a unit symbol (%, x, $, €, £, K, M, B, ms, s, bps, yr, mo, +) so bare "01" is never matched
  const explicitMatch = cleaned.match(
    /^([+$€£]\d+(?:\.\d+)?(?:%|x|X|k|K|M|B|ms|s|\+|bps)?|\d+(?:\.\d+)?(?:%|x|X|k|K|M|B|ms|s|\+|bps))\s*(?:·|\||—|-|:)\s*([^—:—\-|]+?)\s*(?:—|--|:|-)\s*(.+)$/
  );
  if (explicitMatch) {
    return {
      metric: explicitMatch[1].trim(),
      heading: explicitMatch[2].trim(),
      body: explicitMatch[3].trim(),
    };
  }

  // Pattern 2: Look for a standalone quantitative metric token with a clear unit
  const metricRegex =
    /(?:^|\s)([+$€£]\d+(?:\.\d+)?(?:%|x|X|M|B|K|\+)?|\d+(?:\.\d+)?(?:%|x|X|M|B|K|ms|bps|\+))(?=\s|$|[.,:;])/i;
  const metricMatch = withoutIndexPrefix.match(metricRegex);
  const extractedMetric = metricMatch ? metricMatch[1].trim() : null;

  // Check if there is a "Heading: Body" or "Heading — Body" structure
  const splitMatch = withoutIndexPrefix.match(/^([^:—–]{3,48})\s*(?::|—|–)\s*(.+)$/);
  if (splitMatch) {
    const rawHeading = splitMatch[1].trim();
    const restBody = splitMatch[2].trim();
    const heading =
      extractedMetric && rawHeading.toLowerCase() === extractedMetric.toLowerCase()
        ? null
        : rawHeading.replace(/^\d+\s*·\s*/, '').trim();
    return {
      metric: extractedMetric,
      heading: heading || null,
      body: restBody,
    };
  }

  return {
    metric: extractedMetric,
    heading: null,
    body: withoutIndexPrefix || cleaned,
  };
}

/**
 * Converts an array of slide bullets into structured KPI card strings
 * while preserving original domain content and never injecting static Mad-Libs numbers.
 */
export function convertContentToKpiCards(
  items: any[],
  slideTitle: string = 'Strategic Impact'
): string[] {
  if (!Array.isArray(items) || items.length === 0) {
    return [
      `Benchmark · ${slideTitle}: Quantified performance and operational telemetry`,
    ];
  }

  return items.map((item, idx) => {
    const text =
      typeof item === 'string'
        ? item
        : item && typeof item === 'object'
        ? item.caption || item.prompt || ''
        : '';
    const parsed = parseCardKpiAndHeading(text);
    const body = parsed.body || text || `Key benchmark for ${slideTitle}`;

    if (parsed.metric) {
      const heading = parsed.heading || `Benchmark 0${idx + 1}`;
      const cleanBody = body.replace(
        new RegExp(`^${parsed.metric.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:·—-]?\\s*`, 'i'),
        ''
      );
      return `${parsed.metric} · ${heading}: ${cleanBody}`;
    }

    const heading = parsed.heading || `Key Driver 0${idx + 1}`;
    return `${heading}: ${body}`;
  });
}

/**
 * Synthesizes a concise 1-sentence takeaway grounded in the slide's actual arguments.
 * Never interpolates list index numbers like "01" as metrics.
 */
export function synthesizeSlideCallout(
  slideTitle: string,
  firstContentItem?: string,
  topic?: string
): string {
  const cleanTitle = (slideTitle || topic || 'Core Initiative').replace(/<[^>]*>?/gm, '').trim();
  const rawFirst = String(firstContentItem || '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/^(?:0?\d+[\s.·:-]+)+/, '')
    .trim();

  if (rawFirst && rawFirst.length > 18) {
    return `Takeaway: ${rawFirst}`;
  }
  return `Takeaway: ${cleanTitle} aligns strategy, execution, and measurable outcomes.`;
}

/**
 * Computes Tailwind classes for card surface variants across dark and light slide themes.
 */
export function getCardVariantClasses(
  variant: SlideCardVariant | undefined,
  themeCardClass: string,
  _isDark: boolean
): string {
  switch (variant) {
    case 'solid':
      return 'bg-[#FFFFFF] border border-[#F0E6D8] shadow-sm rounded-2xl';
    case 'bordered':
      return 'bg-[#FFF9F2] border-2 border-[#FA541C]/35 shadow-none rounded-2xl';
    case 'minimal':
      return 'bg-[#FFFFFF] border border-[#F0E6D8] rounded-xl p-4 shadow-none';
    case 'glass':
    default:
      return `${themeCardClass} shadow-sm`;
  }
}

/**
 * Computes spacing & typography scale classes for slide density.
 */
export function getDensityClasses(density: SlideDensity | undefined): {
  slidePadding: string;
  titleSize: string;
  cardPadding: string;
  bodySize: string;
  gridGap: string;
} {
  switch (density) {
    case 'compact':
      return {
        slidePadding: 'p-7',
        titleSize: 'text-3xl md:text-4xl',
        cardPadding: 'p-4',
        bodySize: 'text-base md:text-lg',
        gridGap: 'gap-3.5',
      };
    case 'spacious':
      return {
        slidePadding: 'p-11',
        titleSize: 'text-4xl md:text-5xl',
        cardPadding: 'p-6',
        bodySize: 'text-xl md:text-2xl',
        gridGap: 'gap-6',
      };
    case 'balanced':
    default:
      return {
        slidePadding: 'p-9',
        titleSize: 'text-3xl md:text-4xl',
        cardPadding: 'p-5',
        bodySize: 'text-lg md:text-xl',
        gridGap: 'gap-4.5',
      };
  }
}
