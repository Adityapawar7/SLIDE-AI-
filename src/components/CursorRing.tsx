import React, { useEffect, useRef, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export const CursorRing: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isVisibleRef = useRef(false);
  const isHoveredRef = useRef(false);

  const springConfig = { damping: 28, stiffness: 320, mass: 0.45 };
  const x = useSpring(-100, springConfig);
  const y = useSpring(-100, springConfig);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMouseMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);

      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (target && typeof target.closest === 'function') {
        const interactive = Boolean(
          target.closest(
            'button, a, input, textarea, select, [role="button"], [data-cursor-expand="true"]'
          )
        );
        if (interactive !== isHoveredRef.current) {
          isHoveredRef.current = interactive;
          setIsHovered(interactive);
        }
      }
    };

    const handleMouseLeave = () => {
      if (isVisibleRef.current) {
        isVisibleRef.current = false;
        setIsVisible(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [x, y]);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden lg:block overflow-hidden">
      <motion.div
        style={{
          x,
          y,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: isHovered ? 48 : 30,
          height: isHovered ? 48 : 30,
          backgroundColor: isHovered ? 'rgba(37, 99, 235, 0.06)' : 'rgba(255, 255, 255, 0)',
          borderColor: isHovered ? 'rgba(37, 99, 235, 0.45)' : 'rgba(37, 99, 235, 0.28)',
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="rounded-full border flex items-center justify-center shadow-[0_2px_12px_rgba(37,99,235,0.08)]"
      >
        <motion.span
          animate={{
            scale: isHovered ? 1.5 : 1,
            backgroundColor: isHovered ? '#2563EB' : '#00A3FF',
          }}
          className="w-1.5 h-1.5 rounded-full opacity-75"
        />
      </motion.div>
    </div>
  );
};
