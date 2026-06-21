import { useEffect, useRef, memo } from 'react';

class Dot {
    x: number;
    y: number;
    originX: number;
    originY: number;
    size: number;
    opacity: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.originX = x;
        this.originY = y;
        this.size = 1.2;
        this.opacity = 0.3 + Math.random() * 0.3;
    }

    update(mouseX: number, mouseY: number) {
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 140;

        if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance;
            const angle = Math.atan2(dy, dx);
            this.x -= Math.cos(angle) * force * 12 * 0.15;
            this.y -= Math.sin(angle) * force * 12 * 0.15;
        } else {
            this.x += (this.originX - this.x) * 0.04;
            this.y += (this.originY - this.y) * 0.04;
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(90, 108, 255, ${this.opacity})`;
        ctx.fill();
    }
}

export const InteractiveDots = memo(() => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let width = window.innerWidth;
        let height = window.innerHeight;
        const dots: Dot[] = [];
        const spacing = 55; // Wider spacing for better performance

        const initDots = () => {
            dots.length = 0;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.scale(dpr, dpr);

            for (let x = 0; x < width + spacing; x += spacing) {
                for (let y = 0; y < height + spacing; y += spacing) {
                    dots.push(new Dot(x, y));
                }
            }
        };

        initDots();

        let mouseX = -1000;
        let mouseY = -1000;

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        };
        
        const handleMouseLeave = () => {
            mouseX = -1000;
            mouseY = -1000;
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('mouseleave', handleMouseLeave);

        let resizeTimeout: number;
        const handleResize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = window.setTimeout(() => {
                width = window.innerWidth;
                height = window.innerHeight;
                initDots();
            }, 200);
        };

        window.addEventListener('resize', handleResize);

        const connectionDistance = 100;
        
        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            
            // Update dots
            for (const dot of dots) {
                dot.update(mouseX, mouseY);
            }

            // Draw connections (only for dots near mouse for perf)
            ctx.strokeStyle = 'rgba(90, 108, 255, 0.06)';
            ctx.lineWidth = 0.5;
            for (let i = 0; i < dots.length; i++) {
                const a = dots[i];
                const distToMouse = Math.hypot(mouseX - a.x, mouseY - a.y);
                if (distToMouse > 250) continue; // Only draw connections near mouse
                
                for (let j = i + 1; j < dots.length; j++) {
                    const b = dots[j];
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < connectionDistance) {
                        const alpha = (1 - dist / connectionDistance) * 0.15;
                        ctx.strokeStyle = `rgba(90, 108, 255, ${alpha})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // Draw dots
            for (const dot of dots) {
                dot.draw(ctx);
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ width: '100vw', height: '100vh' }}
        />
    );
});
