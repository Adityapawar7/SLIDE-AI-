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
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 820);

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
        const angle = Math.random() * Math.PI * 2;
        const baseSpeed = 0.35 + Math.random() * 0.35;
        const depth = 0.6 + Math.random() * 0.55;
        const pal = palettes[i % palettes.length];
        butterflies.push({
          x: Math.random() * width,
          y: 40 + Math.random() * (flightZoneHeight - 60),
          vx: Math.cos(angle) * baseSpeed,
          vy: Math.sin(angle) * baseSpeed * 0.6,
          baseSpeed,
          angle,
          turnSpeed: (Math.random() - 0.5) * 0.008,
          size: (9 + Math.random() * 5) * depth,
          depth,
          flapSpeed: 3.2 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          primaryRgb: pal.primary,
          secondaryRgb: pal.secondary,
        });
      }
    };

    initButterflies();

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
      initButterflies();
    };

    window.addEventListener('resize', handleResize);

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

    const drawButterfly = (b: KineticButterfly, time: number, active: boolean) => {
      // 3D wing-flapping kinematics: only flap when active (Generate PPT clicked), otherwise rest open
      const wingAngle = active ? Math.sin(time * b.flapSpeed + b.phase) : 0;
      // Horizontal 3D perspective projection of the wings
      const wingSpanFactor = active
        ? 0.28 + 0.72 * Math.abs(Math.cos(wingAngle * 0.85))
        : 0.92;
      const verticalLift = active ? wingAngle * 2.2 : 0;

      const heading = Math.atan2(b.vy, b.vx) + Math.PI / 2;
      const s = b.size;
      const alphaBase = 0.24 * b.depth;

      ctx.save();
      ctx.translate(b.x, b.y + verticalLift);
      ctx.rotate(heading);

      // Soft ambient glow beneath butterfly
      const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, s * 1.8);
      aura.addColorStop(0, `rgba(${b.secondaryRgb}, ${(alphaBase * 0.55).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(0, 163, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, s * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Draw symmetric left (-1) and right (+1) origami forewings & hindwings
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * wingSpanFactor, 1);

        // Forewing (Upper 3D Origami Facet)
        const foreGrad = ctx.createLinearGradient(0, -s * 0.4, s * 1.35, -s * 0.9);
        foreGrad.addColorStop(0, `rgba(${b.primaryRgb}, ${(alphaBase * 1.25).toFixed(3)})`);
        foreGrad.addColorStop(1, `rgba(${b.secondaryRgb}, ${(alphaBase * 0.65).toFixed(3)})`);

        ctx.fillStyle = foreGrad;
        ctx.strokeStyle = `rgba(${b.secondaryRgb}, ${(alphaBase * 1.4).toFixed(3)})`;
        ctx.lineWidth = 0.75;

        ctx.beginPath();
        ctx.moveTo(0, -s * 0.15);
        ctx.bezierCurveTo(s * 0.55, -s * 0.95, s * 1.25, -s * 0.85, s * 1.32, -s * 0.2);
        ctx.bezierCurveTo(s * 1.15, s * 0.18, s * 0.45, s * 0.15, 0, s * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Hindwing (Lower 3D Origami Facet)
        const hindGrad = ctx.createLinearGradient(0, s * 0.1, s * 0.95, s * 0.85);
        hindGrad.addColorStop(0, `rgba(${b.secondaryRgb}, ${(alphaBase * 1.05).toFixed(3)})`);
        hindGrad.addColorStop(1, `rgba(${b.primaryRgb}, ${(alphaBase * 0.45).toFixed(3)})`);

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
      ctx.strokeStyle = `rgba(21, 32, 54, ${(alphaBase * 1.2).toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.38);
      ctx.lineTo(0, s * 0.38);
      ctx.stroke();

      ctx.restore();
    };

    const startTime = performance.now();

    const animate = (now: number) => {
      const time = (now - startTime) * 0.001;
      const active = isGeneratingRef.current;
      ctx.clearRect(0, 0, width, height);

      // Render OriginKit Light Bloom at top center
      drawLightBloom(time);

      // Update & render 3D Kinetic Butterflies
      const maxFlightY = Math.min(height * 0.74, 640);

      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];

        if (active) {
          // Gentle organic wandering only when active
          b.angle += b.turnSpeed + Math.sin(time * 0.7 + b.phase) * 0.004;
          const targetVx = Math.cos(b.angle) * b.baseSpeed * 1.6;
          const targetVy = Math.sin(b.angle) * b.baseSpeed * 1.05;

          b.vx += (targetVx - b.vx) * 0.04;
          b.vy += (targetVy - b.vy) * 0.04;

          // Gentle cursor avoidance / flocking away from cursor
          const dx = b.x - mouse.x;
          const dy = b.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const evadeRadius = 165;
          if (distSq < evadeRadius * evadeRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / evadeRadius) * 0.085;
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force;
            b.angle = Math.atan2(b.vy, b.vx);
          }

          // Clamp max speed for graceful motion
          const speed = Math.hypot(b.vx, b.vy);
          const maxSpeed = b.baseSpeed * 2.4;
          if (speed > maxSpeed) {
            b.vx = (b.vx / speed) * maxSpeed;
            b.vy = (b.vy / speed) * maxSpeed;
          }

          b.x += b.vx;
          b.y += b.vy;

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
        }

        drawButterfly(b, time, active);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};
