import React, { useState, useEffect, useRef } from 'react';

interface SlideWrapperProps {
  children: React.ReactNode;
}

export function SlideWrapper({ children }: SlideWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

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
        }}
      >
        {children}
      </div>
    </div>
  );
}
