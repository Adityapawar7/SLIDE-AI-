import React, { useId } from 'react';

interface LogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<LogoProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-7 h-7',
  md: 'w-8 h-8',
  lg: 'w-9 h-9',
  xl: 'w-11 h-11',
};

/**
 * SlideAI Signature Brand Mark
 * Precision Royal Blue (#2563EB) squircle emblem housing two interlocking 16:9
 * presentation slide planes that form a geometric "S" with a 4-point AI spark.
 */
export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  alt = 'SlideAI Logo',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `slideai-bg-${uid}`;
  const topCardId = `slideai-top-${uid}`;
  const bottomCardId = `slideai-bot-${uid}`;
  const sizeClass = SIZE_CLASSES[size];

  return (
    <span
      role="img"
      aria-label={alt}
      className={`inline-flex items-center justify-center shrink-0 select-none ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block drop-shadow-[0_2px_6px_rgba(37,99,235,0.28)]"
      >
        <defs>
          <linearGradient id={bgId} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id={topCardId} x1="12" y1="11" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id={bottomCardId} x1="12" y1="22" x2="36" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BFDBFE" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {/* Precision Squircle Emblem Base */}
        <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${bgId})`} />
        <rect
          x="2.75"
          y="2.75"
          width="42.5"
          height="42.5"
          rx="12.25"
          stroke="#FFFFFF"
          strokeOpacity="0.24"
          strokeWidth="1.5"
        />

        {/* Upper 16:9 Slide Plane (Top Wing of the 'S') */}
        <path
          d="M18.5 12.5H31.5C33.433 12.5 35 14.067 35 16V18.5C35 20.433 33.433 22 31.5 22H17C14.7909 22 13 20.2091 13 18V16.5C13 14.2909 14.7909 12.5 17 12.5H18.5Z"
          fill={`url(#${topCardId})`}
        />
        {/* Subtle 16:9 Slide Header Accent Line inside Upper Slide */}
        <rect x="16.5" y="15.8" width="10" height="2.2" rx="1.1" fill="#2563EB" fillOpacity="0.85" />

        {/* Lower 16:9 Slide Plane (Bottom Wing of the 'S') */}
        <path
          d="M16.5 26H31C33.2091 26 35 27.7909 35 30V31.5C35 33.7091 33.2091 35.5 31 35.5H16.5C14.567 35.5 13 33.933 13 32V29.5C13 27.567 14.567 26 16.5 26Z"
          fill={`url(#${bottomCardId})`}
        />
        {/* Subtle 16:9 Slide Metric Pill inside Lower Slide */}
        <rect x="21.5" y="29.7" width="10" height="2.2" rx="1.1" fill="#2563EB" fillOpacity="0.85" />

        {/* Diagonal Kinetic S-Ribbon Connector */}
        <path
          d="M15.5 20.5L32.5 27.5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Precision 4-Point AI Spark Accent */}
        <path
          d="M36.8 8.2L37.7 10.6L40.1 11.5L37.7 12.4L36.8 14.8L35.9 12.4L33.5 11.5L35.9 10.6L36.8 8.2Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
};

export default Logo;
