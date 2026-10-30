import React, { useEffect, useRef } from 'react';

interface KineticButterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseSpeed: number;
  angle: number;
  turnSpeed: number;
  size: number;
  depth: number;
  flapSpeed: number;
  phase: number;
  primaryRgb: string;
  secondaryRgb: string;
}

interface FormaParticleCanvasProps {
  isGenerating?: boolean;
}

export const FormaParticleCanvas: React.FC<FormaParticleCanvasProps> = ({
  isGenerating = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isGeneratingRef = useRef<boolean>(isGenerating);

  useEffect(() => {
    isGeneratingRef.current = isGenerating;
  }, [isGenerating]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = Math.max(canvas.parentElement?.clientWidth || window.innerWidth, 320);
    let height = Math.max(canvas.parentElement?.clientHeight || 820, 560);

    const applyCanvasDimensions = (newW: number, newH: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(newW, 320);
      height = Math.max(newH, 560);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applyCanvasDimensions(width, height);

    const mouse = { x: -9999, y: -9999 };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    const palettes = [
      { primary: '37, 99, 235', secondary: '0, 163, 255' },   // Royal Blue -> Electric Cyan
      { primary: '0, 163, 255', secondary: '37, 99, 235' },   // Electric Cyan -> Royal Blue
      { primary: '37, 99, 235', secondary: '16, 185, 129' },  // Royal Blue -> Emerald
    ];

    const butterflyCount = 14;
    const butterflies: KineticButterfly[] = [];

    const initButterflies = () => {
      butterflies.length = 0;
      const flightZoneHeight = Math.min(height * 0.72, 620);
      for (let i = 0; i < butterflyCount; i++) {
        const angle = (i / butterflyCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const baseSpeed = 0.55 + (i % 4) * 0.12;
        const depth = 0.7 + (i % 5) * 0.1;
        const pal = palettes[i % palettes.length];
        butterflies.push({
          x: ((i + 0.5) / butterflyCount) * width + (Math.random() - 0.5) * 60,
          y: 45 + ((i * 73) % Math.max(120, flightZoneHeight - 80)),
          vx: Math.cos(angle) * baseSpeed,
          vy: Math.sin(angle) * baseSpeed * 0.65,
          baseSpeed,
          angle,
          turnSpeed: ((i % 2 === 0 ? 1 : -1) * (0.004 + (i % 3) * 0.002)),
          size: (10 + (i % 4) * 1.5) * depth,
          depth,
          flapSpeed: 4.2 + (i % 4) * 0.65,
          phase: i * 1.15,
          primaryRgb: pal.primary,
          secondaryRgb: pal.secondary,
        });
      }
    };

    initButterflies();

    const updateSizeFromContainer = () => {
      const parent = canvas.parentElement;
      const nextW = parent?.clientWidth || window.innerWidth;
      const nextH = parent?.clientHeight || 820;
      if (Math.abs(nextW - width) > 2 || Math.abs(nextH - height) > 2) {
        const prevW = width || 1;
        const prevH = height || 1;
        applyCanvasDimensions(nextW, nextH);
        for (let i = 0; i < butterflies.length; i++) {
          butterflies[i].x = (butterflies[i].x / prevW) * width;
          butterflies[i].y = Math.min(
            (butterflies[i].y / prevH) * height,
            Math.min(height * 0.74, 640)
          );
        }
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        updateSizeFromContainer();
      });
      resizeObserver.observe(canvas.parentElement);
    }

    window.addEventListener('resize', updateSizeFromContainer);

    const drawLightBloom = (time: number) => {
      const centerX = width * 0.5;
      const topY = -30;
      const breath = Math.sin(time * 0.5) * 0.015;

      // 1. Volumetric Cyan Outer Bloom (#00A3FF/15)
      const cyanBloom = ctx.createRadialGradient(
        centerX,
        topY + 90,
        10,
        centerX,
        topY + 120,
        Math.max(width * 0.52, 540)
      );
      cyanBloom.addColorStop(0, `rgba(0, 163, 255, ${(0.15 + breath).toFixed(3)})`);
      cyanBloom.addColorStop(0.45, 'rgba(37, 99, 235, 0.07)');
      cyanBloom.addColorStop(1, 'rgba(242, 246, 245, 0)');
      ctx.fillStyle = cyanBloom;
      ctx.fillRect(0, 0, width, height);

      // 2. Royal Blue Core Bloom (#2563EB/12)
      const royalBloom = ctx.createRadialGradient(
        centerX - width * 0.12,
        topY + 140,
        10,
        centerX - width * 0.12,
        topY + 140,
        Math.max(width * 0.38, 400)
      );
      royalBloom.addColorStop(0, `rgba(37, 99, 235, ${(0.12 + breath).toFixed(3)})`);
      royalBloom.addColorStop(1, 'rgba(242, 246, 245, 0)');
      ctx.fillStyle = royalBloom;
      ctx.fillRect(0, 0, width, height);

      // 3. Soft Emerald Daylight Highlight (#10B981/8)
      const emeraldBloom = ctx.createRadialGradient(
        centerX + width * 0.14,
        topY + 150,
        10,
        centerX + width * 0.14,
        topY + 150,
        Math.max(width * 0.34, 360)
      );
      emeraldBloom.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
      emeraldBloom.addColorStop(1, 'rgba(242, 246, 245, 0)');
      ctx.fillStyle = emeraldBloom;
      ctx.fillRect(0, 0, width, height);

      // 4. Subtle Volumetric Sunbeams radiating from top center
      ctx.save();
      const rayCount = 5;
      for (let i = 0; i < rayCount; i++) {
        const spread = (i - (rayCount - 1) / 2) * 0.22;
        const rayAngle = Math.PI / 2 + spread + Math.sin(time * 0.3 + i) * 0.02;
        const rayLength = Math.min(height * 0.7, 540);
        const halfWidth = 55 + i * 12;

        const endX = centerX + Math.cos(rayAngle) * rayLength;
        const endY = topY + Math.sin(rayAngle) * rayLength;

        const grad = ctx.createLinearGradient(centerX, topY, endX, endY);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        grad.addColorStop(0.35, 'rgba(0, 163, 255, 0.05)');
        grad.addColorStop(1, 'rgba(242, 246, 245, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(centerX - 18, topY);
        ctx.lineTo(centerX + 18, topY);
        ctx.lineTo(endX + halfWidth, endY);
        ctx.lineTo(endX - halfWidth, endY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawButterfly = (b: KineticButterfly, time: number) => {
      // 3D wing-flapping kinematics: always flap continuously in the hero background
      const wingAngle = Math.sin(time * b.flapSpeed + b.phase);
      // Horizontal 3D perspective projection of the wings
      const wingSpanFactor = 0.24 + 0.76 * Math.abs(Math.cos(wingAngle * 0.88));
      const verticalLift = wingAngle * 2.4;

      const heading = Math.atan2(b.vy, b.vx) + Math.PI / 2;
      const s = b.size;
      const alphaBase = Math.min(0.55, 0.38 * b.depth);

      ctx.save();
      ctx.translate(b.x, b.y + verticalLift);
      ctx.rotate(heading);

      // Soft ambient glow beneath butterfly
      const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, s * 1.9);
      aura.addColorStop(0, `rgba(${b.secondaryRgb}, ${(alphaBase * 0.55).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(0, 163, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Draw symmetric left (-1) and right (+1) origami forewings & hindwings
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * wingSpanFactor, 1);

        // Forewing (Upper 3D Origami Facet)
        const foreGrad = ctx.createLinearGradient(0, -s * 0.4, s * 1.35, -s * 0.9);
        foreGrad.addColorStop(0, `rgba(${b.primaryRgb}, ${Math.min(0.85, alphaBase * 1.35).toFixed(3)})`);
        foreGrad.addColorStop(1, `rgba(${b.secondaryRgb}, ${Math.min(0.7, alphaBase * 0.75).toFixed(3)})`);

        ctx.fillStyle = foreGrad;
        ctx.strokeStyle = `rgba(${b.secondaryRgb}, ${Math.min(0.9, alphaBase * 1.45).toFixed(3)})`;
        ctx.lineWidth = 0.85;

        ctx.beginPath();
        ctx.moveTo(0, -s * 0.15);
        ctx.bezierCurveTo(s * 0.55, -s * 0.95, s * 1.25, -s * 0.85, s * 1.32, -s * 0.2);
        ctx.bezierCurveTo(s * 1.15, s * 0.18, s * 0.45, s * 0.15, 0, s * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Hindwing (Lower 3D Origami Facet)
        const hindGrad = ctx.createLinearGradient(0, s * 0.1, s * 0.95, s * 0.85);
        hindGrad.addColorStop(0, `rgba(${b.secondaryRgb}, ${Math.min(0.8, alphaBase * 1.15).toFixed(3)})`);
        hindGrad.addColorStop(1, `rgba(${b.primaryRgb}, ${Math.min(0.6, alphaBase * 0.55).toFixed(3)})`);

        ctx.fillStyle = hindGrad;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.05);
        ctx.bezierCurveTo(s * 0.65, s * 0.12, s * 0.98, s * 0.55, s * 0.62, s * 0.92);
        ctx.bezierCurveTo(s * 0.32, s * 0.85, s * 0.12, s * 0.45, 0, s * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }

      // Slender butterfly body axis
      ctx.strokeStyle = `rgba(21, 32, 54, ${Math.min(0.85, alphaBase * 1.3).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.38);
      ctx.lineTo(0, s * 0.38);
      ctx.stroke();

      ctx.restore();
    };

    let lastFrameTime = performance.now();
    let elapsedTime = 0;

    const animate = (now: number) => {
      const rawDeltaMs = now - lastFrameTime;
      lastFrameTime = now;
      // Normalize to 60fps frame step (16.667ms) and clamp to prevent jumps on tab switch
      const dtScale = Math.max(0.2, Math.min(rawDeltaMs / 16.667, 2.5));
      elapsedTime += (rawDeltaMs > 0 && rawDeltaMs < 100 ? rawDeltaMs : 16.667) * 0.001;

      const speedMultiplier = isGeneratingRef.current ? 1.35 : 1.0;
      ctx.clearRect(0, 0, width, height);

      // Render OriginKit Light Bloom at top center
      drawLightBloom(elapsedTime);

      // Update & render 3D Kinetic Butterflies continuously at all times
      const maxFlightY = Math.min(height * 0.74, 640);

      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];

        // Gentle organic wandering at all times (frame-rate independent)
        b.angle += (b.turnSpeed + Math.sin(elapsedTime * 0.7 + b.phase) * 0.004) * dtScale;
        const targetVx = Math.cos(b.angle) * b.baseSpeed * 1.6 * speedMultiplier;
        const targetVy = Math.sin(b.angle) * b.baseSpeed * 1.05 * speedMultiplier;

        b.vx += (targetVx - b.vx) * 0.04 * dtScale;
        b.vy += (targetVy - b.vy) * 0.04 * dtScale;

        // Gentle cursor avoidance / flocking away from cursor at all times
        const dx = b.x - mouse.x;
        const dy = b.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        const evadeRadius = 165;
        if (distSq < evadeRadius * evadeRadius && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / evadeRadius) * 0.085 * dtScale;
          b.vx += (dx / dist) * force;
          b.vy += (dy / dist) * force;
          b.angle = Math.atan2(b.vy, b.vx);
        }

        // Clamp max speed for graceful motion
        const speed = Math.hypot(b.vx, b.vy);
        const maxSpeed = b.baseSpeed * 2.4 * speedMultiplier;
        if (speed > maxSpeed) {
          b.vx = (b.vx / speed) * maxSpeed;
          b.vy = (b.vy / speed) * maxSpeed;
        }

        b.x += b.vx * dtScale;
        b.y += b.vy * dtScale;

        // Soft boundary wrap / steer back into upper hero atmosphere
        const margin = 45;
        if (b.x < -margin) b.x = width + margin;
        if (b.x > width + margin) b.x = -margin;
        if (b.y < 28) {
          b.y = 28;
          b.vy = Math.abs(b.vy) * 0.8;
          b.angle = Math.atan2(b.vy, b.vx);
        }
        if (b.y > maxFlightY) {
          b.y = maxFlightY;
          b.vy = -Math.abs(b.vy) * 0.8;
          b.angle = Math.atan2(b.vy, b.vx);
        }

        drawButterfly(b, elapsedTime);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', updateSizeFromContainer);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 block"
    />
  );
};
