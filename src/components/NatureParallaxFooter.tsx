import React, { useEffect, useRef } from 'react';
import { Logo } from './Logo';

export interface NatureParallaxFooterProps {
  onFocusGenerator?: () => void;
  onScrollToSection?: (sectionId: string) => void;
  onOpenPricing?: () => void;
  onOpenModal?: (info: { title: string; category: string; body: string }) => void;
}

interface DaisyData {
  x: number;
  y: number;
  s: number;
  ty: number;
  r: number;
  sx: number;
  hero: boolean;
}

const DAISIES: DaisyData[] = [
  { x: 118, y: 192, s: 0.92, ty: 0.68, r: -12, sx: 132, hero: true },
  { x: 215, y: 238, s: 0.85, ty: 0.76, r: 8, sx: 222, hero: true },
  { x: 325, y: 132, s: 0.58, ty: 0.55, r: -6, sx: 338, hero: false },
  { x: 565, y: 198, s: 1.08, ty: 0.72, r: 5, sx: 580, hero: true },
  { x: 695, y: 95, s: 0.62, ty: 0.52, r: -15, sx: 712, hero: false },
  { x: 745, y: 162, s: 1.15, ty: 0.68, r: -6, sx: 758, hero: true },
  { x: 822, y: 195, s: 1.12, ty: 0.74, r: 9, sx: 812, hero: true },
  { x: 998, y: 218, s: 0.94, ty: 0.78, r: -4, sx: 990, hero: true },
  { x: 1055, y: 122, s: 0.75, ty: 0.58, r: 11, sx: 1045, hero: true },
  { x: 1315, y: 202, s: 1.02, ty: 0.72, r: -8, sx: 1328, hero: true },
  { x: 1415, y: 102, s: 0.58, ty: 0.54, r: -14, sx: 1430, hero: false },
  { x: 1495, y: 214, s: 0.92, ty: 0.74, r: 7, sx: 1485, hero: true },
];

const HERO_DAISIES = DAISIES.filter((d) => d.hero);

export const NatureParallaxFooter: React.FC<NatureParallaxFooterProps> = ({
  onFocusGenerator,
  onScrollToSection,
  onOpenPricing,
  onOpenModal,
}) => {
  const footerRef = useRef<HTMLElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const cloudsCanvasRef = useRef<HTMLCanvasElement>(null);
  const hillsCanvasRef = useRef<HTMLCanvasElement>(null);
  const meadowCanvasRef = useRef<HTMLCanvasElement>(null);
  const cloudsLayerRef = useRef<HTMLDivElement>(null);
  const hillsLayerRef = useRef<HTMLDivElement>(null);
  const meadowLayerRef = useRef<HTMLDivElement>(null);
  const bfStageRef = useRef<HTMLDivElement>(null);
  const flyToFunctionRef = useRef<((idx: number) => void) | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const lSky = skyRef.current;
    const lClouds = cloudsLayerRef.current;
    const lHills = hillsLayerRef.current;
    const lMeadow = meadowLayerRef.current;
    const cloudsCanvas = cloudsCanvasRef.current;
    const hillsCanvas = hillsCanvasRef.current;
    const meadowCanvas = meadowCanvasRef.current;
    const bfStage = bfStageRef.current;

    if (!footer || !lSky || !lClouds || !lHills || !lMeadow || !cloudsCanvas || !hillsCanvas || !meadowCanvas || !bfStage) {
      return;
    }

    const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
    const createRng = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

    // 1. Bake Volumetric Clouds Canvas
    const bakeClouds = () => {
      const W = 1600;
      const H = 350;
      cloudsCanvas.width = W * DPR;
      cloudsCanvas.height = H * DPR;
      const ctx = cloudsCanvas.getContext('2d');
      if (!ctx) return;

      const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 350" width="${W * DPR}" height="${H * DPR}">
        <defs>
          <filter id="vc" x="-15%" y="-20%" width="130%" height="140%" color-interpolation-filters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves="4" seed="11" result="n"/>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/>
            <feGaussianBlur in="d" stdDeviation="1.3" result="s"/>
            <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#3a8ee6" flood-opacity="0.25"/>
          </filter>
          <linearGradient id="ct" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff"/><stop offset="58%" stop-color="#f4faff"/><stop offset="85%" stop-color="#d5ecff"/><stop offset="100%" stop-color="#9ec9f5"/></linearGradient>
          <linearGradient id="cs" x1="0%" y1="15%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity=".95"/><stop offset="50%" stop-color="#cbe6ff" stop-opacity=".92"/><stop offset="85%" stop-color="#8bbef2" stop-opacity=".88"/><stop offset="100%" stop-color="#6fa9e8" stop-opacity=".7"/></linearGradient>
          <radialGradient id="pl" cx="42%" cy="28%" r="58%"><stop offset="0%" stop-color="#fff"/><stop offset="62%" stop-color="#eef8ff" stop-opacity=".95"/><stop offset="88%" stop-color="#c3e2ff" stop-opacity=".85"/><stop offset="100%" stop-color="#9bc8f7" stop-opacity="0"/></radialGradient>
        </defs>
        <g filter="url(#vc)">
          <path d="M120 285Q430 298 790 282Q825 268 780 245Q660 220 450 225Q230 225 120 285Z" fill="url(#cs)"/>
          <circle cx="480" cy="145" r="95" fill="url(#ct)"/><circle cx="385" cy="175" r="82" fill="url(#ct)"/><circle cx="575" cy="168" r="86" fill="url(#ct)"/><circle cx="305" cy="215" r="68" fill="url(#ct)"/><circle cx="655" cy="212" r="72" fill="url(#ct)"/><circle cx="225" cy="246" r="52" fill="url(#ct)"/><circle cx="735" cy="248" r="48" fill="url(#ct)"/>
          <ellipse cx="445" cy="215" rx="140" ry="62" fill="url(#cs)"/><ellipse cx="595" cy="228" rx="125" ry="54" fill="url(#cs)"/><ellipse cx="290" cy="248" rx="105" ry="42" fill="url(#cs)"/>
          <circle cx="475" cy="122" r="76" fill="url(#pl)"/><circle cx="555" cy="142" r="68" fill="url(#pl)"/><circle cx="390" cy="154" r="65" fill="url(#pl)"/><circle cx="315" cy="198" r="54" fill="url(#pl)"/><circle cx="635" cy="190" r="58" fill="url(#pl)"/>
          <path d="M1080 138Q1230 144 1375 135Q1390 122 1355 110Q1220 95 1080 138Z" fill="url(#cs)"/>
          <circle cx="1225" cy="88" r="54" fill="url(#ct)"/><circle cx="1165" cy="104" r="44" fill="url(#ct)"/><circle cx="1285" cy="102" r="46" fill="url(#ct)"/><circle cx="1118" cy="120" r="32" fill="url(#ct)"/><circle cx="1335" cy="118" r="34" fill="url(#ct)"/><circle cx="1220" cy="78" r="46" fill="url(#pl)"/>
          <circle cx="1395" cy="182" r="34" fill="url(#ct)"/><circle cx="1358" cy="194" r="26" fill="url(#ct)"/><circle cx="1432" cy="192" r="28" fill="url(#ct)"/><ellipse cx="1395" cy="202" rx="68" ry="16" fill="url(#cs)"/>
          <path d="M975 292Q1145 300 1310 290Q1330 278 1290 264Q1140 250 975 292Z" fill="url(#cs)"/>
          <circle cx="1135" cy="238" r="58" fill="url(#ct)"/><circle cx="1072" cy="256" r="46" fill="url(#ct)"/><circle cx="1198" cy="254" r="48" fill="url(#ct)"/><circle cx="1018" cy="274" r="34" fill="url(#ct)"/><circle cx="1255" cy="272" r="36" fill="url(#ct)"/><circle cx="1130" cy="226" r="48" fill="url(#pl)"/>
        </g>
      </svg>`;

      const img = new Image();
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        ctx.drawImage(img, 0, 0, W * DPR, H * DPR);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    };

    // 2. Bake Batched Micro-Turf Hills Canvas
    const bakeHills = () => {
      const W = 1600;
      const H = 350;
      hillsCanvas.width = W * DPR;
      hillsCanvas.height = H * DPR;
      const ctx = hillsCanvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(DPR, DPR);
      const rand = createRng(4021);

      const hillY = (r: number, x: number) => {
        const t = x / W;
        if (r === 0) return 125 - Math.sin(t * 6.91 + 0.4) * 28 - Math.cos(t * 15.7) * 10;
        if (r === 1) return 150 - Math.sin(t * 5.02 - 0.2) * 58 + Math.cos(t * 13.2) * 14;
        if (r === 2) {
          return (
            225 -
            Math.exp(-Math.pow((t - 0.11) / 0.28, 2)) * 125 -
            Math.exp(-Math.pow((t - 0.91) / 0.32, 2)) * 135 -
            Math.exp(-Math.pow((t - 0.52) / 0.18, 2)) * 42 +
            Math.sin(t * 18) * 3
          );
        }
        return 245 - Math.sin(t * 8.16 + 1.1) * 32 - Math.cos(t * 9) * 8;
      };

      const fillRidge = (r: number, stops: [number, string][]) => {
        const g = ctx.createLinearGradient(0, 75, 0, H);
        stops.forEach(([p, col]) => g.addColorStop(p, col));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 6) ctx.lineTo(x, hillY(r, x));
        ctx.lineTo(W, H);
        ctx.fill();
      };

      fillRidge(0, [[0, '#6dc693'], [0.5, '#4da66e'], [1, '#2b7a46']]);
      fillRidge(1, [[0, '#8ce04a'], [0.45, '#52b82a'], [1, '#1e6914']]);
      fillRidge(2, [[0, '#a6f23e'], [0.38, '#66cc26'], [0.75, '#338f18'], [1, '#16520b']]);
      fillRidge(3, [[0, '#98eb36'], [0.5, '#4cb51b'], [1, '#154d09']]);

      const buckets = [
        { col: 'hsla(92,82%,68%,0.52)', w: 0.9, p: new Path2D() },
        { col: 'hsla(88,85%,76%,0.55)', w: 1.0, p: new Path2D() },
        { col: 'hsla(96,78%,56%,0.50)', w: 0.9, p: new Path2D() },
        { col: 'hsla(104,74%,36%,0.48)', w: 0.9, p: new Path2D() },
        { col: 'hsla(108,72%,26%,0.45)', w: 1.0, p: new Path2D() },
        { col: 'hsla(84,88%,62%,0.58)', w: 1.1, p: new Path2D() },
      ];

      for (let i = 0; i < 18000; i++) {
        const x = rand() * W;
        const rPick = rand() < 0.25 ? 1 : rand() < 0.7 ? 2 : 3;
        const minY = hillY(rPick, x);
        const y = minY + rand() * (H - minY);
        if (y > H || y < minY - 2) continue;
        const df = (y - 80) / (H - 80);
        const bh = (3 + rand() * 7) * (0.45 + df * 0.85);
        const tilt = (rand() - 0.45) * 4.5;
        const b = buckets[i % 6].p;
        b.moveTo(x, y);
        b.quadraticCurveTo(x + tilt * 0.5, y - bh * 0.5, x + tilt, y - bh);
      }

      buckets.forEach((b) => {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = b.w;
        ctx.stroke(b.p);
      });
    };

    // 3. Bake Unified Microscopic Grass + Fibonacci Daisies Canvas
    const bakeMeadowAndDaisies = () => {
      const W = 1600;
      const H = 300;
      meadowCanvas.width = W * DPR;
      meadowCanvas.height = H * DPR;
      const ctx = meadowCanvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(DPR, DPR);
      const rand = createRng(9087);

      const stamp = document.createElement('canvas');
      const S = 140;
      stamp.width = S * DPR;
      stamp.height = S * DPR;
      const sCtx = stamp.getContext('2d');
      if (!sCtx) return;
      sCtx.scale(DPR, DPR);
      sCtx.translate(S / 2, S / 2);

      for (let whorl = 0; whorl < 2; whorl++) {
        for (let p = whorl; p < 30; p += 2) {
          sCtx.save();
          sCtx.rotate((p * Math.PI * 2) / 30 + (rand() - 0.5) * 0.06);
          const len = 25 + (rand() - 0.5) * 3.5;
          const wid = 3.8 + (rand() - 0.5) * 0.7;
          const pg = sCtx.createLinearGradient(0, -7, 0, -len);
          if (whorl === 0) {
            pg.addColorStop(0, '#94a3b8');
            pg.addColorStop(0.25, '#e2e8f0');
            pg.addColorStop(1, '#f8fafc');
          } else {
            pg.addColorStop(0, '#cbd5e1');
            pg.addColorStop(0.16, '#f1f5f9');
            pg.addColorStop(0.45, '#ffffff');
            pg.addColorStop(1, '#ffffff');
          }
          sCtx.fillStyle = pg;
          sCtx.beginPath();
          sCtx.moveTo(-1.2, -7);
          sCtx.bezierCurveTo(-wid, -len * 0.45, -wid * 0.85, -len * 0.88, -0.9, -len);
          sCtx.lineTo(0, -len + 1.3);
          sCtx.lineTo(0.9, -len);
          sCtx.bezierCurveTo(wid * 0.85, -len * 0.88, wid, -len * 0.45, 1.2, -7);
          sCtx.closePath();
          sCtx.fill();
          sCtx.strokeStyle = 'rgba(203,213,225,0.55)';
          sCtx.lineWidth = 0.35;
          sCtx.stroke();
          sCtx.restore();
        }
      }

      sCtx.fillStyle = 'rgba(100,116,139,0.28)';
      sCtx.beginPath();
      sCtx.arc(0, 0.8, 10.4, 0, Math.PI * 2);
      sCtx.fill();

      const dg = sCtx.createRadialGradient(-1.5, -2, 1, 0, 0, 10);
      dg.addColorStop(0, '#fef08a');
      dg.addColorStop(0.4, '#facc15');
      dg.addColorStop(0.75, '#eab308');
      dg.addColorStop(1, '#78350f');
      sCtx.fillStyle = dg;
      sCtx.beginPath();
      sCtx.arc(0, 0, 9.6, 0, Math.PI * 2);
      sCtx.fill();

      const ga = 137.508 * (Math.PI / 180);
      for (let f = 0; f < 88; f++) {
        const r = Math.sqrt(f / 88) * 9.1;
        const th = f * ga;
        const fx = Math.cos(th) * r;
        const fy = Math.sin(th) * r - (1 - r / 9.5) * 2.1;
        sCtx.fillStyle = r > 7.4 ? '#b45309' : r > 5.2 ? '#f59e0b' : f % 3 === 0 ? '#fef08a' : '#facc15';
        sCtx.beginPath();
        sCtx.arc(fx, fy, 0.72 + (r / 9.5) * 0.35, 0, Math.PI * 2);
        sCtx.fill();
      }

      const bg = ctx.createLinearGradient(0, H - 75, 0, H);
      bg.addColorStop(0, 'rgba(16,62,9,0)');
      bg.addColorStop(0.45, 'rgba(14,54,8,0.85)');
      bg.addColorStop(1, '#0b2e05');
      ctx.fillStyle = bg;
      ctx.fillRect(0, H - 75, W, 75);

      const drawBlade = (
        x: number,
        by: number,
        h: number,
        w: number,
        lean: number,
        hue: number,
        sat: number,
        l: number,
        a: number,
        midrib: boolean
      ) => {
        const tx = x + lean;
        const ty = by - h;
        const cx = x + lean * 0.48;
        const cy = by - h * 0.55;
        const g = ctx.createLinearGradient(x, by, tx, ty);
        g.addColorStop(0, `hsla(${hue + 12},${sat}%,${Math.max(10, l - 26)}%,${a})`);
        g.addColorStop(0.55, `hsla(${hue},${sat}%,${l}%,${a})`);
        g.addColorStop(1, `hsla(${hue - 10},${Math.min(100, sat + 8)}%,${Math.min(86, l + 18)}%,${a})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.5, by);
        ctx.quadraticCurveTo(cx - w * 0.28, cy, tx, ty);
        ctx.quadraticCurveTo(cx + w * 0.28, cy, x + w * 0.5, by);
        ctx.fill();
        if (midrib && w > 3.3) {
          ctx.strokeStyle = `hsla(${hue - 14},95%,${Math.min(92, l + 24)}%,${a * 0.5})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(x, by - 10);
          ctx.quadraticCurveTo(cx, cy, tx, ty);
          ctx.stroke();
        }
      };

      for (let i = 0; i < 900; i++) {
        drawBlade(
          rand() * (W + 40) - 20,
          H + 8,
          85 + rand() * 145,
          2.8 + rand() * 3.8,
          (rand() - 0.48) * 65,
          106 + rand() * 10,
          74,
          22 + rand() * 14,
          0.95,
          false
        );
      }
      for (let i = 0; i < 820; i++) {
        const x = rand() * (W + 40) - 20;
        const h = 75 + rand() * 155;
        const lean = (rand() - 0.47) * 72;
        drawBlade(x, H + 10, h, 3.2 + rand() * 4.4, lean, 94 + rand() * 12, 80, 38 + rand() * 18, 0.96, true);
      }

      DAISIES.forEach((d) => {
        const cx = (d.sx + d.x) * 0.5 + (rand() - 0.5) * 18;
        const cy = (300 + d.y) * 0.5;
        ctx.strokeStyle = '#55c422';
        ctx.lineWidth = 3.8 * d.s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.sx, 305);
        ctx.quadraticCurveTo(cx, cy, d.x, d.y);
        ctx.stroke();

        ctx.save();
        ctx.shadowColor = 'rgba(11,46,5,0.4)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 4;
        ctx.translate(d.x, d.y);
        ctx.rotate((d.r * Math.PI) / 180);
        ctx.scale(d.s, d.s * d.ty);
        ctx.drawImage(stamp, -S / 2, -S / 2, S, S);
        ctx.restore();
      });

      for (let i = 0; i < 480; i++) {
        const sun = rand() > 0.35;
        drawBlade(
          rand() * (W + 40) - 20,
          H + 12,
          55 + rand() * 125,
          3 + rand() * 4.6,
          (rand() - 0.46) * 68,
          sun ? 84 + rand() * 8 : 96 + rand() * 8,
          86,
          sun ? 52 + rand() * 16 : 36 + rand() * 12,
          0.92,
          true
        );
      }
    };

    // Bake all 3 visual layers immediately
    bakeClouds();
    bakeHills();
    bakeMeadowAndDaisies();

    // 4. Parallax & Sub-Pixel Butterfly Flight Engine
    let fW = footer.clientWidth || 1200;
    let fH = footer.clientHeight || 700;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const e of entries) {
        if (e.contentRect.width > 0) fW = e.contentRect.width;
        if (e.contentRect.height > 0) fH = e.contentRect.height;
      }
    });
    resizeObserver.observe(footer);

    let tMX = 0;
    let tMY = 0;
    let cMX = 0;
    let cMY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const r = footer.getBoundingClientRect();
      tMX = (e.clientX - r.left) / fW - 0.5;
      tMY = (e.clientY - r.top) / fH - 0.5;
    };
    const handleMouseLeave = () => {
      tMX = 0;
      tMY = 0;
    };

    footer.addEventListener('mousemove', handleMouseMove, { passive: true });
    footer.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    let activeIdx = 3;
    let isFlying = false;
    let fStart = 0;
    let fDur = 3800;
    let sPos = { x: 0, y: 0 };
    let c1 = { x: 0, y: 0 };
    let c2 = { x: 0, y: 0 };
    const prevPos = { x: 0, y: 0 };
    let heading = -16;
    let restHeading = -16;
    let timer: NodeJS.Timeout | null = null;

    const getExactFlowerCoords = (
      idx: number,
      meadowMoveX: number,
      meadowMoveY: number,
      skewDeg: number
    ) => {
      const d = HERO_DAISIES[idx] || HERO_DAISIES[0];
      const nx = d.x / 1600;
      const ny = (d.y - 1.5 * d.s * d.ty) / 300;
      const layerW = fW * 1.12;
      const layerH = 295;
      const skewShiftX = (1 - ny) * layerH * Math.tan((skewDeg * Math.PI) / 180);

      return {
        x: -0.06 * fW + nx * layerW + meadowMoveX + skewShiftX,
        y: fH + 18 - layerH + ny * layerH + meadowMoveY,
      };
    };

    const flyTo = (idx: number) => {
      if (isFlying && idx === activeIdx) return;
      if (timer) clearTimeout(timer);
      sPos = { x: prevPos.x, y: prevPos.y };
      activeIdx = idx;
      isFlying = true;
      bfStage.classList.remove('resting');
      fStart = performance.now();

      const dest = getExactFlowerCoords(idx, -cMX * 78.2, -cMY * 25.7, 0);
      const dist = Math.hypot(dest.x - sPos.x, dest.y - sPos.y);
      fDur = Math.max(2700, Math.min(4400, 2300 + dist * 2.3));

      // Flight arc stays inside the scenic stage so the butterfly never obstructs the navigation links
      const arcY = Math.min(sPos.y, dest.y) - (95 + Math.random() * 65);
      const spX = (Math.random() - 0.5) * 180;
      c1 = { x: sPos.x + (dest.x - sPos.x) * 0.28 + spX, y: arcY };
      c2 = { x: sPos.x + (dest.x - sPos.x) * 0.76 - spX * 0.4, y: arcY + 28 };
      restHeading = (Math.random() - 0.5) * 42;
    };

    flyToFunctionRef.current = flyTo;

    let isVisible = true;
    let rafId: number | null = null;

    const tick = (now: number) => {
      if (!isVisible) return;

      cMX += (tMX - cMX) * 0.08;
      cMY += (tMY - cMY) * 0.08;

      const baseX = -cMX * 85;
      const baseY = -cMY * 28;
      const cloudDriftX = Math.sin(now * 0.00008) * (fW * 0.016);
      const breezeSkew = Math.sin(now * 0.0008) * 0.85;

      const mX = baseX * 0.92;
      const mY = baseY * 0.92;

      lSky.style.transform = `translate3d(${(baseX * 0.07).toFixed(2)}px,${(baseY * 0.07).toFixed(2)}px,0)`;
      lClouds.style.transform = `translate3d(${(baseX * 0.25 + cloudDriftX).toFixed(2)}px,${(baseY * 0.25).toFixed(2)}px,0)`;
      lHills.style.transform = `translate3d(${(baseX * 0.55).toFixed(2)}px,${(baseY * 0.55).toFixed(2)}px,0)`;
      lMeadow.style.transform = `translate3d(${mX.toFixed(2)}px,${mY.toFixed(2)}px,0) skewX(${breezeSkew.toFixed(3)}deg)`;

      const targetPos = getExactFlowerCoords(activeIdx, mX, mY, breezeSkew);

      if (!isFlying) {
        bfStage.classList.add('resting');
        bfStage.style.transform = `translate3d(${targetPos.x.toFixed(2)}px,${targetPos.y.toFixed(2)}px,0) rotateZ(${restHeading.toFixed(1)}deg) scale(0.84)`;
        prevPos.x = targetPos.x;
        prevPos.y = targetPos.y;
      } else {
        const rawT = Math.min((now - fStart) / fDur, 1);
        const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const inv = 1 - t;
        const damp = Math.sin(rawT * Math.PI) * (1 - rawT);

        const bx =
          inv * inv * inv * sPos.x +
          3 * inv * inv * t * c1.x +
          3 * inv * t * t * c2.x +
          t * t * t * targetPos.x +
          Math.cos(rawT * 15.7) * 13 * damp;
        const by =
          inv * inv * inv * sPos.y +
          3 * inv * inv * t * c1.y +
          3 * inv * t * t * c2.y +
          t * t * t * targetPos.y +
          Math.sin(rawT * 22.0) * 10 * damp;

        const dx = bx - prevPos.x;
        const dy = by - prevPos.y;
        if (dx * dx + dy * dy > 0.04 && rawT < 0.84) {
          const tAng = Math.atan2(dy, dx) * 57.2958 + 90;
          heading += (((tAng - heading + 540) % 360) - 180) * 0.14;
        } else {
          heading += (((restHeading - heading + 540) % 360) - 180) * 0.12;
        }

        if (rawT > 0.88) bfStage.classList.add('resting');
        const sc = 0.84 + Math.sin(rawT * Math.PI) * 0.32;
        bfStage.style.transform = `translate3d(${bx.toFixed(2)}px,${by.toFixed(2)}px,0) rotateZ(${heading.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        prevPos.x = bx;
        prevPos.y = by;

        if (rawT >= 1) {
          isFlying = false;
          bfStage.classList.add('resting');
          timer = setTimeout(() => {
            flyTo((activeIdx + 1 + Math.floor(Math.random() * (HERO_DAISIES.length - 1))) % HERO_DAISIES.length);
          }, 4200);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        } else {
          if (rafId) cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(footer);

    const initPos = getExactFlowerCoords(activeIdx, 0, 0, 0);
    prevPos.x = initPos.x;
    prevPos.y = initPos.y;
    timer = setTimeout(() => flyTo(4), 2200);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (timer) clearTimeout(timer);
      footer.removeEventListener('mousemove', handleMouseMove);
      footer.removeEventListener('mouseleave', handleMouseLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  return (
    <>
      <style>{`
        /* TWO-ZONE NON-OVERLAPPING PARALLAX FOOTER */
        .nature-footer {
          position: relative;
          width: 100%;
          min-height: 720px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          perspective: 1200px;
          user-select: none;
          contain: layout paint style;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          /* Blends smoothly from the page background #F2F6F5 into daylight sky */
          background: linear-gradient(
            180deg,
            #F2F6F5 0%,
            #e4f1fd 10%,
            #7cbff9 38%,
            #a6d9ff 72%,
            #e6f6ff 100%
          );
        }

        .nature-footer .p-layer {
          position: absolute;
          left: -6%;
          width: 112%;
          pointer-events: none;
          will-change: transform;
          backface-visibility: hidden;
          transform: translate3d(0, 0, 0);
        }

        .nature-footer .layer-sky {
          inset: -6%;
          width: 112%;
          height: 112%;
          z-index: 1;
          background: radial-gradient(circle at 75% 32%, rgba(255, 255, 250, 0.7) 0%, rgba(255, 250, 220, 0.25) 25%, transparent 65%);
        }

        .nature-footer .layer-clouds { bottom: 135px; height: 310px; z-index: 2; }
        .nature-footer .layer-hills  { bottom: 28px;  height: 340px; z-index: 3; }
        .nature-footer .layer-meadow { bottom: -18px; height: 295px; z-index: 5; transform-origin: bottom center; }
        .nature-footer .p-layer canvas { width: 100%; height: 100%; display: block; }

        /* ZONE 1: TOP CONTENT ZONE (IN NORMAL DOCUMENT FLOW - ZERO OVERLAP) */
        .nature-footer .footer-top-zone {
          position: relative;
          z-index: 7;
          width: 100%;
          max-width: 1240px;
          margin: 0 auto;
          padding: 56px 28px 20px;
        }

        .nature-footer .footer-glass-shell {
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          padding: 32px 36px 24px;
          box-shadow: 0 16px 40px rgba(11, 79, 148, 0.12), inset 0 1px 0 #ffffff;
        }

        .nature-footer .footer-grid {
          display: grid;
          grid-template-columns: 1.6fr repeat(4, 1fr);
          gap: 32px;
          align-items: start;
        }

        .nature-footer .brand-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }

        .nature-footer .brand-title {
          font-size: 1.28rem;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.02em;
        }

        .nature-footer .brand-desc {
          font-size: 0.86rem;
          line-height: 1.6;
          color: #334155;
          margin-bottom: 18px;
          max-width: 330px;
        }

        .nature-footer .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.12);
          font-size: 0.76rem;
          font-weight: 600;
          color: #0f172a;
        }

        .nature-footer .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          animation: pulseGreen 2s infinite ease-in-out;
        }
        @keyframes pulseGreen {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.85); }
        }

        .nature-footer .nav-col h4 {
          font-size: 0.74rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #0f172a;
          margin-bottom: 14px;
        }

        .nature-footer .nav-col ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 0;
          margin: 0;
        }

        .nature-footer .nav-col button,
        .nature-footer .nav-col a {
          background: none;
          border: none;
          padding: 0;
          text-align: left;
          cursor: pointer;
          font-size: 0.86rem;
          font-weight: 500;
          color: #334155;
          transition: color 0.2s ease, transform 0.2s ease;
          display: inline-block;
          line-height: 1.35;
        }

        .nature-footer .nav-col button:hover,
        .nature-footer .nav-col a:hover {
          color: #0284c7;
          transform: translateX(2px);
        }

        /* Bottom Copyright Divider inside the glass shell */
        .nature-footer .footer-subbar {
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(15, 23, 42, 0.08);
          display: flex;
          flex-direction: column;
          gap: 12px;
          align-items: center;
          justify-content: space-between;
          font-size: 0.78rem;
          color: #475569;
        }
        @media (min-width: 640px) {
          .nature-footer .footer-subbar {
            flex-direction: row;
          }
        }

        .nature-footer .footer-subbar-links {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .nature-footer .footer-subbar-links button {
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          font-size: 0.78rem;
          color: #475569;
          transition: color 0.2s;
        }
        .nature-footer .footer-subbar-links button:hover {
          color: #0284c7;
        }

        /* ZONE 2: DEDICATED UNOBSTRUCTED SCENIC STAGE (350px-360px) */
        .nature-footer .footer-scenic-stage {
          position: relative;
          width: 100%;
          height: 350px;
          flex-shrink: 0;
          pointer-events: none;
        }

        /* Interactive Daisy Hit Buttons */
        .nature-footer .daisy-hit {
          position: absolute;
          width: 48px;
          height: 48px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          cursor: pointer;
          pointer-events: auto;
          background: transparent;
          border: 0;
          outline: none;
          z-index: 6;
        }
        .nature-footer .daisy-hit::after {
          content: '';
          position: absolute;
          inset: 4px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 252, 200, 0.55), transparent 70%);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .nature-footer .daisy-hit:hover::after { opacity: 1; }

        /* 3D Blue Morpho Butterfly Component */
        .nature-footer .bf-stage {
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 0;
          z-index: 8;
          pointer-events: none;
          will-change: transform;
        }
        .nature-footer .bf-pivot {
          position: absolute;
          left: -38px;
          top: -42px;
          width: 76px;
          height: 76px;
          transform-style: preserve-3d;
          filter: drop-shadow(0 10px 8px rgba(10, 35, 12, 0.36));
        }
        .nature-footer .bf-stage.resting .bf-pivot {
          filter: drop-shadow(0 4px 4px rgba(10, 35, 12, 0.46));
        }
        .nature-footer .bf-body {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transform: rotateX(48deg);
        }
        .nature-footer .bf-legs {
          position: absolute;
          left: 50%;
          top: 46%;
          width: 24px;
          height: 20px;
          transform: translate(-50%, -20%) rotateX(-55deg) translateZ(-5px);
          opacity: 0;
          transition: opacity 0.2s, transform 0.2s;
          z-index: 1;
        }
        .nature-footer .bf-stage.resting .bf-legs {
          opacity: 0.95;
          transform: translate(-50%, 0) rotateX(-65deg) translateZ(-2px);
        }
        .nature-footer .wing {
          position: absolute;
          top: 0;
          width: 50%;
          height: 100%;
          transform-style: preserve-3d;
          will-change: transform;
        }
        .nature-footer .wing-l {
          left: 0;
          transform-origin: right center;
          animation: flapL 0.19s infinite cubic-bezier(0.4, 0, 0.6, 1) alternate;
        }
        .nature-footer .wing-r {
          right: 0;
          transform-origin: left center;
          animation: flapR 0.19s infinite cubic-bezier(0.4, 0, 0.6, 1) alternate;
        }
        .nature-footer .bf-stage.resting .wing-l {
          animation: restL 2.8s infinite ease-in-out alternate;
        }
        .nature-footer .bf-stage.resting .wing-r {
          animation: restR 2.8s infinite ease-in-out alternate;
        }
        @keyframes flapL { 0% { transform: rotateY(-72deg); } 100% { transform: rotateY(54deg); } }
        @keyframes flapR { 0% { transform: rotateY(72deg); } 100% { transform: rotateY(-54deg); } }
        @keyframes restL { 0% { transform: rotateY(-52deg); } 100% { transform: rotateY(-12deg); } }
        @keyframes restR { 0% { transform: rotateY(52deg); } 100% { transform: rotateY(12deg); } }
        .nature-footer .thorax {
          position: absolute;
          left: 50%;
          top: 15%;
          transform: translateX(-50%) translateZ(2px);
          width: 12px;
          height: 68%;
          z-index: 5;
        }

        /* Responsive Breakpoints */
        @media (max-width: 1024px) {
          .nature-footer .footer-grid {
            grid-template-columns: 1fr 1fr;
          }
          .nature-footer .brand-col {
            grid-column: 1 / -1;
          }
          .nature-footer .brand-desc {
            max-width: 100%;
          }
        }

        @media (max-width: 640px) {
          .nature-footer .footer-top-zone {
            padding: 36px 16px 12px;
          }
          .nature-footer .footer-glass-shell {
            grid-template-columns: 1fr 1fr;
            padding: 24px 20px;
            gap: 20px;
          }
          .nature-footer .footer-scenic-stage {
            height: 330px;
          }
        }
      `}</style>

      <footer className="nature-footer" id="natureFooter" ref={footerRef}>
        {/* Layer 0: Sky Glow (0.07x) */}
        <div className="p-layer layer-sky" id="layerSky" ref={skyRef} />

        {/* Layer 1: Volumetric Clouds Canvas (0.25x) */}
        <div className="p-layer layer-clouds" id="layerClouds" ref={cloudsLayerRef}>
          <canvas id="cloudsCanvas" ref={cloudsCanvasRef} />
        </div>

        {/* Layer 2: Batched Micro-Turf Hills Canvas (0.55x) */}
        <div className="p-layer layer-hills" id="layerHills" ref={hillsLayerRef}>
          <canvas id="hillsCanvas" ref={hillsCanvasRef} />
        </div>

        {/* ZONE 1: SLIDEAI STUDIO 5-COLUMN NAVIGATION (NORMAL DOCUMENT FLOW - ZERO OVERLAP) */}
        <div className="footer-top-zone footer-top-content">
          <div className="footer-glass-shell">
            <div className="footer-grid">
              {/* Left Brand Column */}
              <div className="brand-col">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="brand-header inline-flex items-center gap-2.5 group cursor-pointer text-left bg-transparent border-0 p-0"
                >
                  <Logo size="sm" className="group-hover:scale-105 transition-transform duration-200" />
                  <span className="brand-title">SlideAI Studio</span>
                </button>
                <p className="brand-desc">
                  Executive presentation synthesis engine powered by a 2-stage agentic pipeline, spatial 16:9 typography, and zero-latency native PPTX &amp; PDF exports.
                </p>
                <div className="status-badge">
                  <span className="status-dot" />
                  <span>SlideAI Design System v2.5</span>
                </div>
              </div>

              {/* Column 1: PRODUCT */}
              <div className="nav-col">
                <h4>Product</h4>
                <ul>
                  <li>
                    <button
                      type="button"
                      onClick={() => (onFocusGenerator ? onFocusGenerator() : onScrollToSection?.('generator'))}
                    >
                      AI Deck Generator
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollToSection?.('themes-showcase')}
                    >
                      SlideAI Design System
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollToSection?.('demo-decks-section')}
                    >
                      Executive Templates
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => (onOpenPricing ? onOpenPricing() : onScrollToSection?.('pricing'))}
                    >
                      Studio Pricing
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 2: FEATURES */}
              <div className="nav-col">
                <h4>Features</h4>
                <ul>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollToSection?.('how-it-works')}
                    >
                      2-Stage Agentic Outline
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Native .PPTX & Widescreen .PDF Export',
                          category: 'FEATURES',
                          body: 'Compile editable widescreen 16:9 PowerPoint (.pptx) presentations, high-DPI print-ready PDFs, and structured JSON decks directly in the browser with full fidelity.',
                        })
                      }
                    >
                      Native PPTX &amp; PDF Export
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Slide-Level AI Copilot',
                          category: 'FEATURES',
                          body: 'Refine individual slides with 1-click executive rewrites, KPI card conversions, Bento grid morphing, and automated speaker Q&A notes preparation.',
                        })
                      }
                    >
                      AI Copilot Sidebar
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Multi-Format Document Ingestion',
                          category: 'FEATURES',
                          body: 'Upload PDF, DOCX, Markdown, CSV, or paste web URLs to extract structured domain arguments, thesis points, and metrics directly into your slide outline.',
                        })
                      }
                    >
                      Document &amp; URL to Deck
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: SECURITY */}
              <div className="nav-col">
                <h4>Security</h4>
                <ul>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Enterprise Data Security',
                          category: 'SECURITY',
                          body: 'All AI synthesis calls execute over encrypted server-side proxy endpoints. Your API credentials and telemetry are never exposed in client bundles.',
                        })
                      }
                    >
                      Security Overview
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Zero Training Guarantee',
                          category: 'SECURITY',
                          body: 'Your proprietary documents, financial metrics, and presentation outlines are never used to train foundation models.',
                        })
                      }
                    >
                      Zero Model Training
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Local-First Data Governance',
                          category: 'SECURITY',
                          body: 'Presentations are stored securely in browser storage with instant JSON portability and encrypted link sharing.',
                        })
                      }
                    >
                      Data Governance
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 4: LEGAL */}
              <div className="nav-col">
                <h4>Legal</h4>
                <ul>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Privacy Policy',
                          category: 'PRIVACY POLICY',
                          body: 'SlideAI respects your privacy. Saved decks and brand kits remain under your control in local storage, and AI requests are processed ephemerally without advertising trackers.',
                        })
                      }
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Terms of Service',
                          category: 'TERMS OF SERVICE',
                          body: 'You retain 100% commercial ownership and copyright of all slide decks, visual assets, and exported presentations created with SlideAI Studio.',
                        })
                      }
                    >
                      Terms of Service
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal?.({
                          title: 'Acceptable Use & Commercial License',
                          category: 'LEGAL',
                          body: 'Generated presentations are licensed for unrestricted commercial, board, academic, and investor distribution without royalty fees or watermarks.',
                        })
                      }
                    >
                      Commercial License
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Sub-bar */}
            <div className="footer-subbar">
              <div>&copy; {new Date().getFullYear()} SlideAI Studio. All rights reserved.</div>
              <div className="footer-subbar-links">
                <button type="button" onClick={() => (onFocusGenerator ? onFocusGenerator() : onScrollToSection?.('generator'))}>
                  Product
                </button>
                <button type="button" onClick={() => onScrollToSection?.('how-it-works')}>
                  Features
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenModal?.({
                      title: 'Enterprise Data Security',
                      category: 'SECURITY',
                      body: 'All AI synthesis calls execute over encrypted server-side proxy endpoints.',
                    })
                  }
                >
                  Security
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenModal?.({
                      title: 'Privacy Policy',
                      category: 'PRIVACY POLICY',
                      body: 'SlideAI respects your privacy and never sells or tracks presentation content.',
                    })
                  }
                >
                  Privacy
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenModal?.({
                      title: 'Terms of Service',
                      category: 'TERMS OF SERVICE',
                      body: 'You retain 100% commercial ownership of all presentations created in SlideAI.',
                    })
                  }
                >
                  Terms
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ZONE 2: DEDICATED 350px SCENIC STAGE (UNOBSTRUCTED FOR CLOUDS, HILLS, DAISIES & BUTTERFLY) */}
        <div className="footer-scenic-stage footer-scenic-spacer" />

        {/* Layer 3: Unified Microscopic Grass + Fibonacci Daisies Canvas (0.92x) */}
        <div className="p-layer layer-meadow" id="layerMeadow" ref={meadowLayerRef}>
          <canvas id="meadowCanvas" ref={meadowCanvasRef} />
          <div id="daisyHitContainer">
            {HERO_DAISIES.map((d, idx) => (
              <button
                key={idx}
                type="button"
                className="daisy-hit"
                data-idx={idx}
                style={{
                  left: `${((d.x / 1600) * 100).toFixed(2)}%`,
                  top: `${((d.y / 300) * 100).toFixed(2)}%`,
                }}
                aria-label={`Call butterfly to daisy ${idx + 1}`}
                onMouseEnter={() => flyToFunctionRef.current?.(idx)}
                onClick={() => flyToFunctionRef.current?.(idx)}
              />
            ))}
          </div>
        </div>

        {/* 3D Blue Morpho Butterfly */}
        <div className="bf-stage" id="bfStage" ref={bfStageRef}>
          <div className="bf-pivot">
            <div className="bf-body">
              <svg className="bf-legs" viewBox="0 0 30 24" fill="none">
                <path
                  d="M12 2L7 11L4 21M14 4L11 14L9 23M18 2L23 11L26 21M16 4L19 14L21 23"
                  stroke="#0f172a"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>

              {/* Left Wing */}
              <div className="wing wing-l">
                <svg viewBox="0 0 60 110" width="100%" height="100%">
                  <defs>
                    <linearGradient id="mwL" x1="15%" y1="8%" x2="95%" y2="92%">
                      <stop offset="0%" stopColor="#090d16" />
                      <stop offset="12%" stopColor="#172554" />
                      <stop offset="28%" stopColor="#1d4ed8" />
                      <stop offset="55%" stopColor="#0ea5e9" />
                      <stop offset="82%" stopColor="#7dd3fc" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                    <radialGradient id="msL" cx="65%" cy="45%" r="55%">
                      <stop offset="0%" stopColor="#e0f2fe" stopOpacity=".7" />
                      <stop offset="45%" stopColor="#38bdf8" stopOpacity=".3" />
                      <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M59 52C44 14 10 2 3 22-1 36 7 49 16 58 30 62 46 60 59 58Z"
                    fill="url(#mwL)"
                    stroke="#090d16"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M59 52C44 14 10 2 3 22-1 36 7 49 16 58 30 62 46 60 59 58Z"
                    fill="url(#msL)"
                  />
                  <path
                    d="M59 56C32 56 12 68 16 86 19 96 28 103 37 104 46 105 53 96 56 84 58 74 59 64 59 56Z"
                    fill="url(#mwL)"
                    stroke="#090d16"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M58 52Q34 32 8 18M42 38Q24 28 5 28M36 42Q20 38 7 41M58 54Q32 48 13 52M58 58Q34 68 20 82M45 64Q32 80 28 96M50 66Q42 84 41 101"
                    stroke="#0f172a"
                    strokeOpacity=".5"
                    strokeWidth=".75"
                    fill="none"
                  />
                  <g fill="#f8fafc" opacity=".9">
                    <circle cx="9" cy="17" r="1.4" />
                    <circle cx="6" cy="25" r="1.6" />
                    <circle cx="6.5" cy="34" r="1.2" />
                    <circle cx="10" cy="44" r="1.1" />
                    <circle cx="19" cy="87" r="1.2" />
                    <circle cx="26" cy="96" r="1.3" />
                    <circle cx="36" cy="100" r="1.2" />
                  </g>
                </svg>
              </div>

              {/* Thorax */}
              <svg className="thorax" viewBox="0 0 16 80">
                <path d="M7 18C5 8 1 3 0 1M9 18C11 8 15 3 16 1" stroke="#0f172a" strokeWidth=".9" fill="none" />
                <circle cx=".5" cy="1" r="1" fill="#0f172a" />
                <circle cx="15.5" cy="1" r="1" fill="#0f172a" />
                <circle cx="6.2" cy="19" r="1.8" fill="#090d16" />
                <circle cx="9.8" cy="19" r="1.8" fill="#090d16" />
                <ellipse cx="8" cy="28" rx="3.2" ry="8" fill="#0f172a" />
                <ellipse cx="8" cy="27" rx="2" ry="6" fill="#1e293b" />
                <ellipse cx="8" cy="46" rx="2.1" ry="14" fill="#090d16" />
              </svg>

              {/* Right Wing */}
              <div className="wing wing-r">
                <svg viewBox="0 0 60 110" width="100%" height="100%">
                  <defs>
                    <linearGradient id="mwR" x1="85%" y1="8%" x2="5%" y2="92%">
                      <stop offset="0%" stopColor="#090d16" />
                      <stop offset="12%" stopColor="#172554" />
                      <stop offset="28%" stopColor="#1d4ed8" />
                      <stop offset="55%" stopColor="#0ea5e9" />
                      <stop offset="82%" stopColor="#7dd3fc" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                    <radialGradient id="msR" cx="35%" cy="45%" r="55%">
                      <stop offset="0%" stopColor="#e0f2fe" stopOpacity=".7" />
                      <stop offset="45%" stopColor="#38bdf8" stopOpacity=".3" />
                      <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M1 52C16 14 50 2 57 22 61 36 53 49 44 58 30 62 14 60 1 58Z"
                    fill="url(#mwR)"
                    stroke="#090d16"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M1 52C16 14 50 2 57 22 61 36 53 49 44 58 30 62 14 60 1 58Z"
                    fill="url(#msR)"
                  />
                  <path
                    d="M1 56C28 56 48 68 44 86 41 96 32 103 23 104 14 105 7 96 4 84 2 74 1 64 1 56Z"
                    fill="url(#mwR)"
                    stroke="#090d16"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M2 52Q26 32 52 18M18 38Q36 28 55 28M24 42Q40 38 53 41M2 54Q28 48 47 52M2 58Q26 68 40 82M15 64Q28 80 32 96M10 66Q18 84 19 101"
                    stroke="#0f172a"
                    strokeOpacity=".5"
                    strokeWidth=".75"
                    fill="none"
                  />
                  <g fill="#f8fafc" opacity=".9">
                    <circle cx="51" cy="17" r="1.4" />
                    <circle cx="54" cy="25" r="1.6" />
                    <circle cx="53.5" cy="34" r="1.2" />
                    <circle cx="50" cy="44" r="1.1" />
                    <circle cx="41" cy="87" r="1.2" />
                    <circle cx="34" cy="96" r="1.3" />
                    <circle cx="24" cy="100" r="1.2" />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
