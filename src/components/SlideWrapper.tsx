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
      const baseWidth = 1200; // Standard base width for scaling
      const baseHeight = 675; // 16:9 aspect ratio
      
      const scaleX = clientWidth / baseWidth;
      const scaleY = clientHeight / baseHeight;
      const newScale = Math.min(scaleX, scaleY);
      
      setScale(newScale);
    };

    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    updateScale();
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden flex items-center justify-center p-4">
      <div 
        className="bg-background shadow-2xl overflow-hidden"
        style={{ 
          width: '1200px', 
          height: '675px', 
          transform: `scale(${scale * 0.95})`, // 0.95 to add a small margin
          transformOrigin: 'center center',
          flexShrink: 0
        }}
      >
        {children}
      </div>
    </div>
  );
}
