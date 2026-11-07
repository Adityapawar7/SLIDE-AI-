import { parseCardKpiAndHeading } from './slideFormatUtils';

export type SmartDiagramLayoutId =
  | 'CYCLE_LOOP'
  | 'LAYERED_STACK'
  | 'MULTI_PILLAR_PASTEL'
  | 'BENTO_METRICS';

export const SMART_DIAGRAM_LAYOUTS: {
  id: SmartDiagramLayoutId;
  slug: 'cycle-loop' | 'layered-stack' | 'multi-pillar-pastel' | 'bento-metrics';
  slideType: 'cycle_loop' | 'layered_stack' | 'multi_pillar_pastel' | 'bento_metrics';
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'CYCLE_LOOP',
    slug: 'cycle-loop',
    slideType: 'cycle_loop',
    label: 'Cycle Loop Diagram',
    shortLabel: 'Cycle Loop',
    description: 'Circular 4-to-5 step workflow loop with custom icons and callout descriptions',
  },
  {
    id: 'LAYERED_STACK',
    slug: 'layered-stack',
    slideType: 'layered_stack',
    label: 'Layered Architecture Stack',
    shortLabel: 'Layered Stack',
    description: '4-tier horizontal architecture stack from foundational layers to end-user apps',
  },
  {
    id: 'MULTI_PILLAR_PASTEL',
    slug: 'multi-pillar-pastel',
    slideType: 'multi_pillar_pastel',
    label: 'Multi-Pillar Pastel Cards',
    shortLabel: 'Multi-Pillar',
    description: '4-to-5 column numbered vertical cards (01–05) with pastel/glass fills & top dividers',
  },
  {
    id: 'BENTO_METRICS',
    slug: 'bento-metrics',
    slideType: 'bento_metrics',
    label: 'Bento Metrics & Sparklines',
    shortLabel: 'Bento Metrics',
    description: 'Asymmetric 4-card Bento grid mixing big KPI numbers, sparkline trends & annotations',
  },
];

export interface CycleLoopNode {
  stepNumber: string;
  title: string;
  description: string;
  iconName: 'Target' | 'Compass' | 'Wrench' | 'SearchCheck' | 'RefreshCw';
  accentHex: string;
  angleDeg: number;
  xPct: number;
  yPct: number;
}

export interface LayeredStackTier {
  tierNumber: string;
  tierLabel: string;
  title: string;
  description: string;
  chips: string[];
  accentHex: string;
  bgTintLight: string;
  bgTintDark: string;
}

export interface MultiPillarCard {
  number: string;
  title: string;
  description: string;
  tag: string;
  accentHex: string;
  pastelBgHex: string;
  darkBgHex: string;
}

export interface BentoMetricCard {
  id: string;
  colSpan: 7 | 5;
  metricValue: string;
  metricLabel: string;
  deltaBadge: string;
  annotation: string;
  sparklinePoints: number[];
  accentHex: string;
}

const THEME_COLOR_MODIFIERS: Record<
  string,
  { bgHex: string; accentHex: string; modifierText: string }
> = {
  editorial: {
    bgHex: '#F5F0E8',
    accentHex: '#2563EB',
    modifierText:
      'warm editorial alabaster background (#F5F0E8) with deep architectural slate (#152036) and royal cobalt (#2563EB) accents',
  },
  ocean: {
    bgHex: '#0A101D',
    accentHex: '#00A3FF',
    modifierText:
      'deep midnight navy background (#0A101D) with luminous electric cyan (#00A3FF) and sapphire (#2563EB) accents',
  },
  aurora: {
    bgHex: '#0D0221',
    accentHex: '#10B981',
    modifierText:
      'deep obsidian violet background (#0D0221) with bioluminescent emerald (#10B981) and cyan (#00A3FF) accents',
  },
  royale: {
    bgHex: '#08080A',
    accentHex: '#F59E0B',
    modifierText:
      'obsidian onyx background (#08080A) with brushed champagne gold (#F59E0B) and warm amber highlights',
  },
  arctic: {
    bgHex: '#F8FAFC',
    accentHex: '#0284C7',
    modifierText:
      'crisp glacier white background (#F8FAFC) with ice-blue (#0284C7) and cool slate (#0F172A) accents',
  },
  dusk: {
    bgHex: '#1A0D00',
    accentHex: '#F97316',
    modifierText:
      'warm espresso dusk background (#1A0D00) with sunset terracotta (#F97316) and copper gold accents',
  },
  paper: {
    bgHex: '#F4EDE4',
    accentHex: '#D97706',
    modifierText:
      'tactile warm parchment background (#F4EDE4) with charcoal ink (#1C1917) and warm amber (#D97706) accents',
  },
  cinema: {
    bgHex: '#050005',
    accentHex: '#E11D48',
    modifierText:
      'velvet noir background (#050005) with crimson rose (#E11D48) and dramatic studio rim-lighting accents',
  },
  holo: {
    bgHex: '#030308',
    accentHex: '#06B6D4',
    modifierText:
      'deep space indigo background (#030308) with holographic cyan (#06B6D4) and iridescent violet accents',
  },
};

const VISUAL_STYLE_DESCRIPTORS: Record<string, string> = {
  '3D Isometric Render':
    'bespoke 3D isometric architectural render, octane render, volumetric ambient occlusion, crystalline geometric precision',
  '3d_render':
    'bespoke 3D isometric architectural render, octane render, volumetric ambient occlusion, crystalline geometric precision',
  'Editorial Photography':
    'high-end editorial studio photography, medium format lens, natural architectural daylight, crisp depth of field, golden ratio framing',
  photorealistic:
    'high-end editorial studio photography, medium format lens, natural architectural daylight, crisp depth of field, golden ratio framing',
  'System Architecture Diagram':
    '3D spatial system architecture visualization, interconnected glassmorphic compute nodes, luminous telemetry conduits, structured modular hierarchy',
  'Abstract Glass Art':
    'bespoke 3D refractive glass art sculpture, frosted acrylic and dichromatic crystal prisms, smooth caustic light dispersion, minimalist gallery aesthetic',
  'Abstract Data Art':
    'bespoke 3D refractive glass art sculpture, luminous bezier data splines and translucent telemetry prisms, minimalist gallery aesthetic',
};

/**
 * Builds the enriched image generation prompt with active theme background/accent color modifiers
 * and the mandatory studio quality suffix.
 */
export function buildThemeAwareImagePrompt(
  rawPrompt: string,
  style: string = '3D Isometric Render',
  themeId: string = 'editorial',
  aspectRatio: string = '16:9'
): string {
  const cleanPrompt = String(rawPrompt || 'Modern enterprise system architecture')
    .replace(/\s+/g, ' ')
    .trim();
  const themeMeta = THEME_COLOR_MODIFIERS[themeId] || THEME_COLOR_MODIFIERS.editorial;
  const styleDesc =
    VISUAL_STYLE_DESCRIPTORS[style] || VISUAL_STYLE_DESCRIPTORS['3D Isometric Render'];
  const ratioLabel = aspectRatio || '16:9';

  return `${cleanPrompt}, ${styleDesc}, color palette matching ${themeMeta.modifierText}, clean composition, text-free, no watermarks, studio lighting, ${ratioLabel} aspect ratio`;
}

export function resolveSmartDiagramLayout(
  slide: { type?: string; layout?: string } | null | undefined
): SmartDiagramLayoutId | null {
  if (!slide) return null;
  const rawType = String(slide.type || '').toUpperCase().replace(/-/g, '_');
  const rawLayout = String(slide.layout || '').toUpperCase().replace(/-/g, '_');

  for (const candidate of [rawLayout, rawType]) {
    if (
      candidate === 'CYCLE_LOOP' ||
      candidate === 'LAYERED_STACK' ||
      candidate === 'MULTI_PILLAR_PASTEL' ||
      candidate === 'BENTO_METRICS'
    ) {
      return candidate as SmartDiagramLayoutId;
    }
  }
  return null;
}

function splitItemTitleAndBody(
  raw: unknown,
  fallbackTitle: string,
  fallbackBody: string
): { title: string; body: string } {
  const str =
    typeof raw === 'string'
      ? raw
      : raw && typeof raw === 'object'
      ? (raw as any).caption || (raw as any).prompt || ''
      : '';
  const cleaned = String(str || '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/^(?:0?\d+[\s.·:-]+)+/, '')
    .trim();

  if (!cleaned) {
    return { title: fallbackTitle, body: fallbackBody };
  }

  const sepMatch = cleaned.match(/^([^:—–]{3,52})\s*(?::|—|–|-)\s*(.+)$/);
  if (sepMatch) {
    return {
      title: sepMatch[1].trim(),
      body: sepMatch[2].trim(),
    };
  }

  const words = cleaned.split(/\s+/);
  if (words.length <= 5) {
    return { title: cleaned, body: fallbackBody };
  }
  return {
    title: words.slice(0, 4).join(' ').replace(/[.,;:]$/, ''),
    body: cleaned,
  };
}

/**
 * 1. CYCLE_LOOP: Circular 4-to-5 step workflow diagram with custom icons and callout descriptions
 *    (SlideAI's "Set a goal -> Plan -> Use tools -> Inspect -> Continue" slide).
 */
export function parseCycleLoopSteps(
  slide: { title?: string; content?: unknown[] },
  topic: string = 'Autonomous Workflow'
): CycleLoopNode[] {
  const defaultSteps = [
    {
      title: 'Set a Goal',
      body: `Define clear target outcomes, constraints, and success metrics for ${slide.title || topic}.`,
    },
    {
      title: 'Plan Architecture',
      body: 'Decompose complex objectives into sequenced execution stages and dependency graphs.',
    },
    {
      title: 'Use Tools & Execute',
      body: 'Invoke domain APIs, synthesis engines, and automated workflows with guardrails.',
    },
    {
      title: 'Inspect Telemetry',
      body: 'Validate output quality, latency benchmarks, and accuracy against ground-truth criteria.',
    },
    {
      title: 'Continue & Refine',
      body: 'Feed verified telemetry back into the loop to compound performance across iterations.',
    },
  ];

  const rawItems = Array.isArray(slide.content) ? slide.content : [];
  const count = rawItems.length >= 5 ? 5 : rawItems.length === 4 ? 4 : 5;
  const icons: CycleLoopNode['iconName'][] = [
    'Target',
    'Compass',
    'Wrench',
    'SearchCheck',
    'RefreshCw',
  ];
  const accents = ['#2563EB', '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B'];

  const nodes: CycleLoopNode[] = [];
  for (let i = 0; i < count; i++) {
    const def = defaultSteps[i % defaultSteps.length];
    const parsed = splitItemTitleAndBody(rawItems[i], def.title, def.body);
    // Start at top (-90 deg) and distribute evenly clockwise
    const angleDeg = -90 + (360 / count) * i;
    const rad = (angleDeg * Math.PI) / 180;
    const radiusX = count === 4 ? 34 : 35;
    const radiusY = count === 4 ? 32 : 33;
    const xPct = Math.round((50 + radiusX * Math.cos(rad)) * 10) / 10;
    const yPct = Math.round((50 + radiusY * Math.sin(rad)) * 10) / 10;

    nodes.push({
      stepNumber: String(i + 1).padStart(2, '0'),
      title: parsed.title,
      description: parsed.body,
      iconName: icons[i % icons.length],
      accentHex: accents[i % accents.length],
      angleDeg,
      xPct,
      yPct,
    });
  }
  return nodes;
}

/**
 * 2. LAYERED_STACK: 4-tier horizontal architecture stack showing foundational layers to end-user applications.
 */
export function parseLayeredStackTiers(
  slide: { title?: string; content?: unknown[] },
  topic: string = 'Enterprise Architecture'
): LayeredStackTier[] {
  const defaultTiers = [
    {
      tierLabel: 'EXPERIENCE LAYER',
      title: 'End-User Applications & Collaborative Interfaces',
      body: `Interactive workspaces, real-time co-pilots, and widescreen presentation canvases for ${topic}.`,
      chips: ['Interactive UI', 'Live Co-Pilot', 'PPTX / PDF Export'],
      accentHex: '#2563EB',
      bgTintLight: '#EFF6FF',
      bgTintDark: '#111C35',
    },
    {
      tierLabel: 'ORCHESTRATION LAYER',
      title: 'Agentic Planning, Routing & Workflow Engine',
      body: 'Multi-stage prompt normalization, schema-constrained synthesis, and stateful undo history.',
      chips: ['Intent Scoping', 'Schema Validation', 'State Engine'],
      accentHex: '#0EA5E9',
      bgTintLight: '#F0F9FF',
      bgTintDark: '#0F2336',
    },
    {
      tierLabel: 'INTELLIGENCE LAYER',
      title: 'Multi-Model AI Inference & Visual Synthesis',
      body: 'Low-latency reasoning models paired with bespoke 16:9 isometric & vector diagram generators.',
      chips: ['Gemini 2.5', 'Imagen 3 Studio', 'Vector Topology'],
      accentHex: '#8B5CF6',
      bgTintLight: '#F5F3FF',
      bgTintDark: '#1A1636',
    },
    {
      tierLabel: 'FOUNDATION LAYER',
      title: 'Security, Telemetry & Cloud Infrastructure',
      body: 'Enterprise rate-limiting, zero-trust API proxies, and resilient cross-session storage.',
      chips: ['Zero-Trust Proxy', 'Quota Guard', 'Audit Telemetry'],
      accentHex: '#10B981',
      bgTintLight: '#ECFDF5',
      bgTintDark: '#0D2624',
    },
  ];

  const rawItems = Array.isArray(slide.content) ? slide.content : [];
  return defaultTiers.map((def, i) => {
    const parsed = splitItemTitleAndBody(rawItems[i], def.title, def.body);
    return {
      tierNumber: String(i + 1).padStart(2, '0'),
      tierLabel: def.tierLabel,
      title: parsed.title,
      description: parsed.body,
      chips: def.chips,
      accentHex: def.accentHex,
      bgTintLight: def.bgTintLight,
      bgTintDark: def.bgTintDark,
    };
  });
}

/**
 * 3. MULTI_PILLAR_PASTEL: 4-to-5 column numbered vertical cards (01 to 05)
 *    with high-contrast pastel or glass fills and top accent dividers.
 */
export function parseMultiPillarCards(
  slide: { title?: string; content?: unknown[] },
  topic: string = 'Strategic Pillars'
): MultiPillarCard[] {
  const defaultPillars = [
    {
      title: 'Intent-Aware Scoping',
      body: `Normalizes raw prompts into audience-calibrated angles before generating ${topic} assets.`,
      tag: 'PILLAR 01',
      accentHex: '#2563EB',
      pastelBgHex: '#EFF6FF',
      darkBgHex: '#111C33',
    },
    {
      title: 'Spatial Visual Craft',
      body: 'Combines bespoke 16:9 studio artwork with native editable vector diagrams and typography.',
      tag: 'PILLAR 02',
      accentHex: '#10B981',
      pastelBgHex: '#ECFDF5',
      darkBgHex: '#0E2622',
    },
    {
      title: 'Quantitative Grounding',
      body: 'Replaces generic filler with domain-specific KPIs, live charts, and verifiable benchmarks.',
      tag: 'PILLAR 03',
      accentHex: '#8B5CF6',
      pastelBgHex: '#F5F3FF',
      darkBgHex: '#1B1633',
    },
    {
      title: 'Interactive Refinement',
      body: 'Supports 1-click layout morphing, AI Copilot rewrites, and a 10-step global Undo stack.',
      tag: 'PILLAR 04',
      accentHex: '#F59E0B',
      pastelBgHex: '#FFFBEB',
      darkBgHex: '#261E12',
    },
    {
      title: 'Boardroom Portability',
      body: 'Exports pixel-accurate 1920×1080 PDFs and native PowerPoint decks with full speaker scripts.',
      tag: 'PILLAR 05',
      accentHex: '#EC4899',
      pastelBgHex: '#FFF1F2',
      darkBgHex: '#281421',
    },
  ];

  const rawItems = Array.isArray(slide.content) ? slide.content : [];
  const count = rawItems.length >= 5 ? 5 : 4;

  const cards: MultiPillarCard[] = [];
  for (let i = 0; i < count; i++) {
    const def = defaultPillars[i % defaultPillars.length];
    const parsed = splitItemTitleAndBody(rawItems[i], def.title, def.body);
    cards.push({
      number: String(i + 1).padStart(2, '0'),
      title: parsed.title,
      description: parsed.body,
      tag: def.tag,
      accentHex: def.accentHex,
      pastelBgHex: def.pastelBgHex,
      darkBgHex: def.darkBgHex,
    });
  }
  return cards;
}

/**
 * 4. BENTO_METRICS: Asymmetric 4-card Bento grid mixing big KPI numbers, sparkline trends, and concise annotations.
 */
export function parseBentoMetricsCards(
  slide: {
    title?: string;
    content?: unknown[];
    chartData?: { label: string; value: number }[];
  },
  topic: string = 'Performance Telemetry'
): BentoMetricCard[] {
  const defaults = [
    {
      colSpan: 7 as const,
      metricValue: '4.2x',
      metricLabel: 'Workflow Velocity Gain',
      deltaBadge: '+320% vs Baseline',
      annotation: `Teams standardizing on ${slide.title || topic} compress end-to-end delivery cycles from weeks to hours.`,
      sparklinePoints: [24, 38, 52, 68, 94, 128, 168],
      accentHex: '#2563EB',
    },
    {
      colSpan: 5 as const,
      metricValue: '68%',
      metricLabel: 'Manual Overhead Reduction',
      deltaBadge: '-68% Formatting Time',
      annotation: 'Automated schema synthesis and smart layout morphing eliminate repetitive slide rework.',
      sparklinePoints: [88, 76, 64, 51, 42, 34, 28],
      accentHex: '#10B981',
    },
    {
      colSpan: 5 as const,
      metricValue: '99.4%',
      metricLabel: 'Export Fidelity Score',
      deltaBadge: '16:9 Native Lock',
      annotation: 'Zero-clipping 1920×1080 PDF print stage and theme-aware native PowerPoint charts.',
      sparklinePoints: [72, 80, 86, 91, 95, 98, 99.4],
      accentHex: '#8B5CF6',
    },
    {
      colSpan: 7 as const,
      metricValue: '< 1.8s',
      metricLabel: 'Interactive Stage Latency',
      deltaBadge: 'Real-Time Telemetry',
      annotation: 'Instantaneous layout transitions backed by a 10-action undo stack and live AI Copilot.',
      sparklinePoints: [30, 48, 65, 82, 108, 142, 190],
      accentHex: '#0EA5E9',
    },
  ];

  const rawItems = Array.isArray(slide.content) ? slide.content : [];
  const chartData = Array.isArray(slide.chartData) ? slide.chartData : [];

  return defaults.map((def, idx) => {
    const raw = rawItems[idx];
    const rawStr =
      typeof raw === 'string'
        ? raw
        : raw && typeof raw === 'object'
        ? (raw as any).caption || ''
        : '';
    const parsedKpi = parseCardKpiAndHeading(rawStr);
    const chartPoint = chartData[idx];

    const metricValue =
      parsedKpi.metric ||
      (chartPoint ? `${chartPoint.value}` : def.metricValue);
    const metricLabel =
      parsedKpi.heading ||
      (chartPoint?.label ? chartPoint.label : def.metricLabel);
    const annotation =
      parsedKpi.body && parsedKpi.body.length > 12 ? parsedKpi.body : def.annotation;

    return {
      id: `bento-metric-${idx + 1}`,
      colSpan: def.colSpan,
      metricValue,
      metricLabel,
      deltaBadge: def.deltaBadge,
      annotation,
      sparklinePoints: def.sparklinePoints,
      accentHex: def.accentHex,
    };
  });
}
