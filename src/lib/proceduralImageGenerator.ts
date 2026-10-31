/**
 * Guaranteed Zero-Fail Client-Side Procedural 3D / Architectural Canvas Image Generator
 * Produces crisp 1280x720 (16:9 HD) PNG data URLs tailored to slide prompts, themes, and visual styles.
 */

export type VisualStylePreset =
  | '3D Isometric Render'
  | 'Editorial Photography'
  | 'System Architecture Diagram'
  | 'Abstract Data Art'
  | 'photorealistic'
  | '3d_render'
  | 'minimalist'
  | 'cyberpunk'
  | 'editorial'
  | 'watercolor'
  | string;

interface PaletteConfig {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  primary: string;
  secondary: string;
  tertiary: string;
  accent: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  isLight: boolean;
}

const THEME_PALETTES: Record<string, PaletteConfig> = {
  aurora: {
    bgStart: '#0B1021',
    bgMid: '#131C38',
    bgEnd: '#0D253F',
    primary: '#2563EB',
    secondary: '#00A3FF',
    tertiary: '#8B5CF6',
    accent: '#10B981',
    surface: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(0, 163, 255, 0.32)',
    text: '#F8FAFC',
    muted: '#94A3B8',
    isLight: false,
  },
  royale: {
    bgStart: '#0D0D11',
    bgMid: '#17151C',
    bgEnd: '#211C14',
    primary: '#D4A843',
    secondary: '#F59E0B',
    tertiary: '#9A7020',
    accent: '#E8D9B0',
    surface: 'rgba(212, 168, 67, 0.09)',
    border: 'rgba(212, 168, 67, 0.35)',
    text: '#F5ECD5',
    muted: '#C4B590',
    isLight: false,
  },
  editorial: {
    bgStart: '#F2F6F5',
    bgMid: '#E8F0FE',
    bgEnd: '#DBEAFE',
    primary: '#2563EB',
    secondary: '#00A3FF',
    tertiary: '#152036',
    accent: '#10B981',
    surface: 'rgba(255, 255, 255, 0.85)',
    border: 'rgba(37, 99, 235, 0.24)',
    text: '#152036',
    muted: '#475569',
    isLight: true,
  },
  arctic: {
    bgStart: '#F0F7FF',
    bgMid: '#E0F2FE',
    bgEnd: '#DBEAFE',
    primary: '#0055CC',
    secondary: '#00A3FF',
    tertiary: '#2563EB',
    accent: '#10B981',
    surface: 'rgba(255, 255, 255, 0.88)',
    border: 'rgba(0, 85, 204, 0.22)',
    text: '#0A1628',
    muted: '#475569',
    isLight: true,
  },
  paper: {
    bgStart: '#F5EFE6',
    bgMid: '#EDE4D5',
    bgEnd: '#E2D6C3',
    primary: '#8C4A27',
    secondary: '#2563EB',
    tertiary: '#3D2B1F',
    accent: '#10B981',
    surface: 'rgba(255, 252, 247, 0.84)',
    border: 'rgba(61, 43, 31, 0.22)',
    text: '#2C1E16',
    muted: '#6E5544',
    isLight: true,
  },
  ocean: {
    bgStart: '#031224',
    bgMid: '#062647',
    bgEnd: '#04385E',
    primary: '#00A3FF',
    secondary: '#00FFC8',
    tertiary: '#2563EB',
    accent: '#38BDF8',
    surface: 'rgba(0, 255, 200, 0.08)',
    border: 'rgba(0, 255, 200, 0.30)',
    text: '#F0FDFA',
    muted: '#99F6E4',
    isLight: false,
  },
  holo: {
    bgStart: '#09071A',
    bgMid: '#160F36',
    bgEnd: '#0D2238',
    primary: '#00A3FF',
    secondary: '#EC4899',
    tertiary: '#8B5CF6',
    accent: '#10B981',
    surface: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(236, 72, 153, 0.34)',
    text: '#FFFFFF',
    muted: '#CBD5E1',
    isLight: false,
  },
  cinema: {
    bgStart: '#120408',
    bgMid: '#240811',
    bgEnd: '#140B1C',
    primary: '#E11D48',
    secondary: '#FB7185',
    tertiary: '#2563EB',
    accent: '#F59E0B',
    surface: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(225, 29, 72, 0.35)',
    text: '#FFF1F2',
    muted: '#FDA4AF',
    isLight: false,
  },
  dusk: {
    bgStart: '#1C0F04',
    bgMid: '#2E1605',
    bgEnd: '#1E112A',
    primary: '#F59E0B',
    secondary: '#EA580C',
    tertiary: '#38BDF8',
    accent: '#10B981',
    surface: 'rgba(245, 158, 11, 0.09)',
    border: 'rgba(245, 158, 11, 0.34)',
    text: '#FFFBEB',
    muted: '#FDE68A',
    isLight: false,
  },
};

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function detectSceneMode(
  prompt: string,
  style?: string
): 'architecture' | 'isometric' | 'editorial' | 'data_art' | 'bento_telemetry' {
  const s = (style || '').toLowerCase();
  const p = (prompt || '').toLowerCase();

  // Check prompt semantics first so slides with default style still get bespoke visual topologies
  if (
    p.includes('use case') ||
    p.includes('application') ||
    p.includes('board') ||
    p.includes('enablement') ||
    p.includes('editorial') ||
    p.includes('workspace') ||
    p.includes('showcase')
  ) {
    return 'editorial';
  }

  if (
    p.includes('bento') ||
    p.includes('infographic') ||
    p.includes('kpi') ||
    p.includes('dashboard') ||
    p.includes('roadmap') ||
    p.includes('milestone') ||
    p.includes('scorecard')
  ) {
    return 'bento_telemetry';
  }

  if (
    p.includes('chart') ||
    p.includes('growth') ||
    p.includes('revenue') ||
    p.includes('metric') ||
    p.includes('analytics') ||
    p.includes('benchmark') ||
    p.includes('trajectory')
  ) {
    return 'data_art';
  }

  if (
    p.includes('under the hood') ||
    p.includes('ingestion') ||
    p.includes('pipeline') ||
    p.includes('network') ||
    p.includes('server') ||
    p.includes('microservice')
  ) {
    return 'architecture';
  }

  if (
    p.includes('cycle') ||
    p.includes('stage') ||
    p.includes('isometric') ||
    p.includes('pillar') ||
    p.includes('capability')
  ) {
    return 'isometric';
  }

  if (s.includes('bento') || s.includes('infographic') || s.includes('telemetry')) return 'bento_telemetry';
  if (s.includes('editorial') || s.includes('photo')) return 'editorial';
  if (s.includes('abstract') || s.includes('data')) return 'data_art';
  if (s.includes('isometric') || s.includes('3d')) return 'isometric';
  if (s.includes('architecture') || s.includes('diagram')) return 'architecture';

  const modes: ('architecture' | 'isometric' | 'editorial' | 'data_art' | 'bento_telemetry')[] = [
    'architecture',
    'isometric',
    'editorial',
    'data_art',
    'bento_telemetry',
  ];
  return modes[hashString(p || s) % modes.length];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawIsometricPlatform(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thickness: number,
  topColor: string,
  sideColor: string,
  strokeColor: string
) {
  // Extruded base
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx + rx, cy + thickness);
  ctx.lineTo(cx, cy + ry + thickness);
  ctx.lineTo(cx - rx, cy + thickness);
  ctx.closePath();
  ctx.fillStyle = sideColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top diamond plane
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function drawIsometricCube(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  height: number,
  primary: string,
  secondary: string,
  border: string
) {
  const rx = size;
  const ry = size * 0.55;

  // Top face
  ctx.beginPath();
  ctx.moveTo(cx, cy - height - ry);
  ctx.lineTo(cx + rx, cy - height);
  ctx.lineTo(cx, cy - height + ry);
  ctx.lineTo(cx - rx, cy - height);
  ctx.closePath();
  ctx.fillStyle = secondary;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Left face
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy - height);
  ctx.lineTo(cx, cy - height + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = primary;
  ctx.fill();
  ctx.stroke();

  // Right face
  ctx.beginPath();
  ctx.moveTo(cx + rx, cy - height);
  ctx.lineTo(cx, cy - height + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx + rx, cy);
  ctx.closePath();
  ctx.fillStyle = border;
  ctx.fill();
  ctx.stroke();
}

function extractKeywords(prompt: string): string[] {
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'over', 'under',
    'hyper', 'realistic', 'render', 'cinematic', 'lighting', 'wide', 'angle',
    'photograph', 'volumetric', 'background', 'moody', 'dark', 'studio', 'quality',
    'detail', 'representing', 'showing', 'glowing', 'interconnected', 'subtle',
    'unreal', 'engine', 'ultra', 'high', 'resolution', 'image', 'slide', 'visual'
  ]);

  const cleaned = prompt
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !stopWords.has(w.toLowerCase()));

  const unique: string[] = [];
  for (const w of cleaned) {
    const upper = w.toUpperCase();
    if (!unique.includes(upper)) {
      unique.push(upper);
    }
    if (unique.length >= 4) break;
  }

  while (unique.length < 3) {
    const defaults = ['CORE ENGINE', 'TELEMETRY', 'SYNTHESIS', 'NODE MESH'];
    const next = defaults[unique.length];
    if (!unique.includes(next)) unique.push(next);
  }

  return unique;
}

const imageCache = new Map<string, string>();

export function generateProceduralSlideImage(
  prompt: string = 'Autonomous Cloud Architecture & System Flow',
  themeId: string = 'editorial',
  style: VisualStylePreset = '3D Isometric Render'
): string {
  const safePrompt = (prompt || 'System Architecture & Visual Flow').trim();
  const cacheKey = `${safePrompt}__${themeId}__${style}`;
  const cached = imageCache.get(cacheKey);
  if (cached) return cached;

  const width = 1280;
  const height = 720;

  if (typeof document === 'undefined') {
    return createSvgDataUrlFallback(safePrompt, width, height);
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return createSvgDataUrlFallback(safePrompt, width, height);
    }

    const palette = THEME_PALETTES[themeId] || THEME_PALETTES.editorial;
    const mode = detectSceneMode(safePrompt, style);
    const seed = hashString(cacheKey);
    const rand = seededRandom(seed);
    const keywords = extractKeywords(safePrompt);

    // 1. Base Gradient Canvas
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, palette.bgStart);
    bgGrad.addColorStop(0.55, palette.bgMid);
    bgGrad.addColorStop(1, palette.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Luminous Light Bloom Orbs
    const bloom1 = ctx.createRadialGradient(
      width * 0.65,
      height * 0.32,
      20,
      width * 0.65,
      height * 0.32,
      460
    );
    bloom1.addColorStop(0, palette.isLight ? 'rgba(0, 163, 255, 0.22)' : 'rgba(0, 163, 255, 0.30)');
    bloom1.addColorStop(0.5, palette.isLight ? 'rgba(37, 99, 235, 0.10)' : 'rgba(37, 99, 235, 0.14)');
    bloom1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bloom1;
    ctx.fillRect(0, 0, width, height);

    const bloom2 = ctx.createRadialGradient(
      width * 0.28,
      height * 0.68,
      20,
      width * 0.28,
      height * 0.68,
      380
    );
    bloom2.addColorStop(0, palette.isLight ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.22)');
    bloom2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bloom2;
    ctx.fillRect(0, 0, width, height);

    // 3. Subtle Perspective Architectural Grid
    ctx.save();
    ctx.strokeStyle = palette.isLight ? 'rgba(21, 32, 54, 0.06)' : 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    const gridSize = 48;
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Render Scene Geometry by Mode (Centered in safe zone for both 16:9 and split-screen)
    if (mode === 'architecture') {
      // Multi-Tier Isometric System Architecture & Data Pipeline Diagram
      const centerX = width * 0.5;
      const centerY = height * 0.5;

      // Three stacked isometric architectural planes
      const layers = [
        { yOffset: 135, rx: 240, ry: 112, label: 'INGESTION & DATA LAKE' },
        { yOffset: 10, rx: 215, ry: 100, label: 'NEURAL ORCHESTRATION CORE' },
        { yOffset: -115, rx: 190, ry: 88, label: 'EDGE VERIFICATION & API GATEWAY' },
      ];

      layers.forEach((layer, idx) => {
        const topFill = palette.isLight
          ? idx === 1
            ? 'rgba(37, 99, 235, 0.16)'
            : 'rgba(255, 255, 255, 0.90)'
          : idx === 1
          ? 'rgba(37, 99, 235, 0.30)'
          : 'rgba(15, 23, 42, 0.84)';
        const sideFill = palette.isLight
          ? 'rgba(203, 213, 225, 0.88)'
          : 'rgba(30, 41, 59, 0.92)';
        const borderCol = idx === 1 ? palette.secondary : palette.border;

        drawIsometricPlatform(
          ctx,
          centerX,
          centerY + layer.yOffset,
          layer.rx,
          layer.ry,
          14,
          topFill,
          sideFill,
          borderCol
        );
      });

      // Vertical Glowing Data Conduits connecting the 3 layers
      const conduitOffsets = [
        { dx: -95, dy: 0, color: palette.primary },
        { dx: 0, dy: -44, color: palette.secondary },
        { dx: 95, dy: 0, color: palette.accent },
        { dx: 0, dy: 44, color: palette.secondary },
      ];

      conduitOffsets.forEach((c) => {
        const x = centerX + c.dx;
        const yTop = centerY - 115 + c.dy;
        const yBot = centerY + 135 + c.dy;

        ctx.save();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(x, yTop);
        ctx.lineTo(x, yBot);
        ctx.stroke();
        ctx.restore();

        // Glowing data nodes on each tier
        [-115, 10, 135].forEach((ly) => {
          ctx.beginPath();
          ctx.arc(x, centerY + ly + c.dy, 7, 0, Math.PI * 2);
          ctx.fillStyle = c.color;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = palette.isLight ? '#FFFFFF' : '#0F172A';
          ctx.stroke();
        });
      });

      // Isometric Microservice Cubes on the top & middle planes
      drawIsometricCube(
        ctx,
        centerX,
        centerY - 115,
        44,
        50,
        palette.primary,
        palette.secondary,
        palette.isLight ? '#FFFFFF' : '#38BDF8'
      );
      drawIsometricCube(
        ctx,
        centerX - 88,
        centerY + 10,
        32,
        36,
        palette.secondary,
        palette.accent,
        palette.isLight ? '#FFFFFF' : '#34D399'
      );
      drawIsometricCube(
        ctx,
        centerX + 88,
        centerY + 10,
        32,
        36,
        palette.primary,
        palette.secondary,
        palette.isLight ? '#FFFFFF' : '#60A5FA'
      );

      // Central Safe-Zone Node Callout Badges
      keywords.slice(0, 3).forEach((kw, i) => {
        const cardW = 176;
        const cardH = 54;
        const cardX =
          i === 0
            ? centerX - 255
            : i === 1
            ? centerX + 80
            : centerX - 88;
        const cardY =
          i === 0
            ? centerY - 220
            : i === 1
            ? centerY - 220
            : centerY + 195;

        // Connector line to center structure
        ctx.save();
        ctx.strokeStyle = palette.secondary;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cardX + cardW / 2, cardY + cardH / 2);
        ctx.lineTo(centerX + (i === 0 ? -60 : i === 1 ? 60 : 0), centerY + (i === 2 ? 135 : -115));
        ctx.stroke();
        ctx.restore();

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 12);
        ctx.fillStyle = palette.isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(15, 23, 42, 0.90)';
        ctx.fill();
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Status dot
        ctx.beginPath();
        ctx.arc(cardX + 18, cardY + 20, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i === 1 ? palette.accent : palette.primary;
        ctx.fill();

        ctx.fillStyle = palette.muted;
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(`NODE 0${i + 1}`, cardX + 28, cardY + 23);

        ctx.fillStyle = palette.text;
        ctx.font = '700 12px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
        ctx.fillText(kw.slice(0, 16), cardX + 16, cardY + 41);
      });
    } else if (mode === 'data_art') {
      // Abstract Data Art & Neural Telemetry Splines (Centered)
      const baseLineY = height * 0.72;
      const barCount = 5;
      const barSpacing = 88;
      const totalBarSpan = (barCount - 1) * barSpacing + 48;
      const startX = (width - totalBarSpan) / 2;

      // Curved Bezier Wavefront
      for (let w = 0; w < 4; w++) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, height * (0.62 - w * 0.05));
        ctx.bezierCurveTo(
          width * 0.35,
          height * (0.28 + w * 0.07),
          width * 0.65,
          height * (0.74 - w * 0.06),
          width,
          height * (0.32 + w * 0.05)
        );
        ctx.strokeStyle =
          w === 0
            ? palette.secondary
            : w === 1
            ? palette.primary
            : palette.isLight
            ? 'rgba(37, 99, 235, 0.22)'
            : 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = w === 0 ? 4 : 2;
        ctx.stroke();
        ctx.restore();
      }

      // 3D Glass Telemetry Pillars
      for (let i = 0; i < barCount; i++) {
        const bx = startX + i * barSpacing;
        const barH = 110 + ((i * 62 + (seed % 70)) % 220);
        const by = baseLineY - barH;
        const bw = 48;

        const barGrad = ctx.createLinearGradient(bx, by, bx, baseLineY);
        barGrad.addColorStop(0, i === barCount - 2 ? palette.accent : palette.secondary);
        barGrad.addColorStop(1, palette.isLight ? 'rgba(37, 99, 235, 0.20)' : 'rgba(37, 99, 235, 0.18)');

        drawRoundedRect(ctx, bx, by, bw, barH, 12);
        ctx.fillStyle = barGrad;
        ctx.fill();
        ctx.strokeStyle = palette.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Top glowing cap dot
        ctx.beginPath();
        ctx.arc(bx + bw / 2, by - 14, 5, 0, Math.PI * 2);
        ctx.fillStyle = i === barCount - 2 ? palette.accent : palette.primary;
        ctx.fill();
      }
    } else if (mode === 'editorial') {
      // High-Craft Architectural Glass Studio & Geometric Composition (Centered)
      const centerX = width * 0.5;
      const centerY = height * 0.48;

      // Golden Ratio Overlapping Frosted Frames
      const frames = [
        { x: centerX - 220, y: centerY - 175, w: 320, h: 240, r: 22 },
        { x: centerX - 75, y: centerY - 115, w: 330, h: 250, r: 24 },
      ];

      frames.forEach((f, idx) => {
        drawRoundedRect(ctx, f.x, f.y, f.w, f.h, f.r);
        ctx.fillStyle = palette.isLight
          ? idx === 1
            ? 'rgba(255, 255, 255, 0.94)'
            : 'rgba(241, 245, 249, 0.82)'
          : idx === 1
          ? 'rgba(30, 41, 59, 0.88)'
          : 'rgba(15, 23, 42, 0.76)';
        ctx.fill();
        ctx.strokeStyle = idx === 1 ? palette.primary : palette.border;
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Luminous Architectural Sphere inside Foreground Frame
      const sphereX = centerX + 95;
      const sphereY = centerY + 10;
      const sphereGrad = ctx.createRadialGradient(
        sphereX - 30,
        sphereY - 30,
        10,
        sphereX,
        sphereY,
        100
      );
      sphereGrad.addColorStop(0, '#FFFFFF');
      sphereGrad.addColorStop(0.35, palette.secondary);
      sphereGrad.addColorStop(0.8, palette.primary);
      sphereGrad.addColorStop(1, palette.bgEnd);

      ctx.beginPath();
      ctx.arc(sphereX, sphereY, 92, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Editorial Minimalist UI Lines on Left Frame
      for (let l = 0; l < 4; l++) {
        drawRoundedRect(
          ctx,
          centerX - 190,
          centerY - 135 + l * 36,
          l === 0 ? 140 : 190 - l * 28,
          14,
          7
        );
        ctx.fillStyle = l === 0 ? palette.primary : palette.border;
        ctx.fill();
      }
    } else if (mode === 'bento_telemetry') {
      // SlideAI Design System Bento Telemetry Infographic Grid
      const gridX = (width - 780) / 2;
      const gridY = (height - 460) / 2;

      const cards = [
        { x: gridX, y: gridY, w: 460, h: 220, metric: '3.8x', label: keywords[0] || 'VELOCITY LIFT' },
        { x: gridX + 480, y: gridY, w: 300, h: 220, metric: '99.98%', label: keywords[1] || 'SLA RELIABILITY' },
        { x: gridX, y: gridY + 240, w: 300, h: 220, metric: '-64%', label: 'OVERHEAD REDUCTION' },
        { x: gridX + 320, y: gridY + 240, w: 460, h: 220, metric: '+210%', label: keywords[2] || 'SCALE EXPANSION' },
      ];

      cards.forEach((c, idx) => {
        drawRoundedRect(ctx, c.x, c.y, c.w, c.h, 22);
        ctx.fillStyle = palette.isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(15, 23, 42, 0.88)';
        ctx.fill();
        ctx.strokeStyle = idx === 0 || idx === 3 ? palette.primary : palette.border;
        ctx.lineWidth = idx === 0 ? 2 : 1.5;
        ctx.stroke();

        // Top accent pill
        drawRoundedRect(ctx, c.x + 24, c.y + 24, 42, 8, 4);
        ctx.fillStyle = idx % 2 === 0 ? palette.primary : palette.accent;
        ctx.fill();

        // Label
        ctx.fillStyle = palette.muted;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(`0${idx + 1} · ${c.label.slice(0, 22)}`, c.x + 24, c.y + 56);

        // Big Metric
        ctx.fillStyle = palette.text;
        ctx.font = '800 46px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
        ctx.fillText(c.metric, c.x + 24, c.y + 118);

        // Mini sparkline or progress bar inside card
        if (c.w > 350) {
          ctx.save();
          ctx.beginPath();
          const sx = c.x + 210;
          const sy = c.y + 150;
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx + 60, sy - 40, sx + 130, sy + 20, sx + 215, sy - 55);
          ctx.strokeStyle = idx === 0 ? palette.secondary : palette.accent;
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.restore();
        } else {
          drawRoundedRect(ctx, c.x + 24, c.y + 154, c.w - 48, 12, 6);
          ctx.fillStyle = palette.isLight ? 'rgba(203, 213, 225, 0.5)' : 'rgba(51, 65, 85, 0.6)';
          ctx.fill();
          drawRoundedRect(ctx, c.x + 24, c.y + 154, (c.w - 48) * 0.82, 12, 6);
          ctx.fillStyle = palette.accent;
          ctx.fill();
        }
      });
    } else {
      // 3D Isometric Render: Crystal Node Lattice & Volumetric Clusters (Centered)
      const centerX = width * 0.5;
      const centerY = height * 0.52;

      drawIsometricPlatform(
        ctx,
        centerX,
        centerY + 105,
        245,
        115,
        16,
        palette.isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 23, 42, 0.86)',
        palette.isLight ? 'rgba(203, 213, 225, 0.90)' : 'rgba(30, 41, 59, 0.92)',
        palette.border
      );

      const cubePositions = [
        { dx: -105, dy: 55, size: 36, h: 60, c1: palette.primary, c2: palette.secondary },
        { dx: -35, dy: 15, size: 42, h: 100, c1: palette.primary, c2: palette.secondary },
        { dx: 42, dy: -20, size: 48, h: 145, c1: palette.secondary, c2: palette.accent },
        { dx: 112, dy: 40, size: 38, h: 82, c1: palette.primary, c2: palette.secondary },
        { dx: 8, dy: 82, size: 34, h: 50, c1: palette.tertiary, c2: palette.secondary },
      ];

      cubePositions.forEach((cp) => {
        drawIsometricCube(
          ctx,
          centerX + cp.dx,
          centerY + cp.dy,
          cp.size,
          cp.h,
          cp.c1,
          cp.c2,
          palette.isLight ? '#FFFFFF' : '#38BDF8'
        );
      });

      // Connecting Arcs Between Isometric Towers
      ctx.save();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 105, centerY + 55 - 75);
      ctx.quadraticCurveTo(centerX - 35, centerY - 175, centerX + 42, centerY - 20 - 165);
      ctx.quadraticCurveTo(centerX + 95, centerY - 140, centerX + 112, centerY + 40 - 95);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Ambient Floating Bokeh Nodes (Strictly circles)
    for (let i = 0; i < 12; i++) {
      const px = 380 + rand() * (width - 760);
      const py = 90 + rand() * (height - 180);
      const radius = 2 + rand() * 4;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? palette.accent : palette.secondary;
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    const dataUrl = canvas.toDataURL('image/png');
    imageCache.set(cacheKey, dataUrl);
    return dataUrl;
  } catch {
    return createSvgDataUrlFallback(safePrompt, width, height);
  }
}

function createSvgDataUrlFallback(prompt: string, width: number, height: number): string {
  const clean = prompt.replace(/[<>&"']/g, ' ').slice(0, 64);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0B1021"/>
        <stop offset="55%" stop-color="#131C38"/>
        <stop offset="100%" stop-color="#1E3A8A"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <circle cx="820" cy="260" r="240" fill="#00A3FF" opacity="0.22"/>
    <circle cx="420" cy="480" r="180" fill="#10B981" opacity="0.18"/>
    <polygon points="640,180 880,300 640,420 400,300" fill="rgba(37,99,235,0.28)" stroke="#00A3FF" stroke-width="2"/>
    <polygon points="640,260 880,380 640,500 400,380" fill="rgba(15,23,42,0.75)" stroke="#38BDF8" stroke-width="1.5"/>
    <text x="64" y="640" font-family="sans-serif" font-size="18" font-weight="bold" fill="#F8FAFC">${clean}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
