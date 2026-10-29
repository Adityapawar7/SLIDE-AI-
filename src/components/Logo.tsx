import React from 'react';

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
 * Reusable SlideAI Brand Monogram Logo
 * Renders the circular dark-navy (#11203F) emblem with the crystalline cyan/blue "S"
 * monogram and embedded star accent from /logo.svg (derived from the uploaded vector monogram).
 */
export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  alt = 'SlideAI Logo',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-[#11203F] shrink-0 select-none shadow-sm ring-1 ring-slate-900/10 ${sizeClass} ${className}`}
    >
      <img
        src="/logo.svg"
        alt={alt}
        draggable={false}
        className="w-full h-full object-cover rounded-full block"
      />
    </span>
  );
};

export default Logo;
