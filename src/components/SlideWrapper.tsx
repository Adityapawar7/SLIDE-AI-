import React, { useState, useEffect, useRef } from 'react';
import { useSlideStore } from '@/store/slideStore';

interface SlideWrapperProps {
  children: React.ReactNode;
}

export function SlideWrapper({ children }: SlideWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const brandKit = useSlideStore((state) => state.brandKit);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      if (clientWidth === 0 || clientHeight === 0) return;
      const baseWidth = 1200;
      const baseHeight = 675;

      const scaleX = clientWidth / baseWidth;
      const scaleY = clientHeight / baseHeight;
      setScale(Math.min(scaleX, scaleY));
    };

    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    updateScale();
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden">
      <div
        className="overflow-hidden"
        style={{
          width: '1200px',
          height: '675px',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center center',
          ...(brandKit?.enabled && brandKit.bodyFont
            ? { fontFamily: brandKit.bodyFont }
            : {}),
        }}
      >
        {children}

        {/* Feature 4: Live Custom Brand Kit Watermark & Accent Bar */}
        {brandKit?.enabled && (
          <>
            <div
              className="absolute top-5 right-7 z-40 flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-sm pointer-events-none"
              style={{
                borderColor: `${brandKit.accentColor}40`,
              }}
            >
              {brandKit.logoUrl ? (
                <img
                  src={brandKit.logoUrl}
                  alt={brandKit.companyName}
                  className="w-5 h-5 rounded object-contain shrink-0"
                />
              ) : (
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: brandKit.accentColor }}
                />
              )}
              <span
                className="text-xs font-bold tracking-tight"
                style={{
                  color: brandKit.primaryColor || '#152036',
                  fontFamily: brandKit.headingFont || 'inherit',
                }}
              >
                {brandKit.companyName || 'Brand Studio'}
              </span>
            </div>

            <div
              className="absolute bottom-0 inset-x-0 h-1.5 z-40 pointer-events-none"
              style={{
                background: `linear-gradient(90deg, ${brandKit.primaryColor || '#152036'}, ${
                  brandKit.accentColor || '#2563EB'
                })`,
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
