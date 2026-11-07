import React from 'react';

interface BackgroundDecorProps {
  selectedTemplate?: string;
  slideId?: number;
  variant?: 'cream' | 'contrast';
}

/**
 * Reusable 4-point starburst & sparkle-dash micro-doodle SVG vector
 */
export function MicroStarburstDoodle({
  color = '#FA541C',
  secondaryColor = '#FFA940',
  className = 'w-6 h-6',
}: {
  color?: string;
  secondaryColor?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 4-point editorial starburst */}
      <path
        d="M16 2C16.8 9.6 22.4 15.2 30 16C22.4 16.8 16.8 22.4 16 30C15.2 22.4 9.6 16.8 2 16C9.6 15.2 15.2 9.6 16 2Z"
        fill={color}
      />
      {/* Sparkle satellite dot */}
      <circle cx="26.5" cy="6.5" r="2" fill={secondaryColor} />
    </svg>
  );
}

/**
 * Reusable Sparkle-Dash Divider Vector Accent
 */
export function SparkleDashAccent({
  primaryColor = '#FA541C',
  amberColor = '#FFA940',
  className = '',
}: {
  primaryColor?: string;
  amberColor?: string;
  className?: string;
}) {
  return (
    <svg
      width="96"
      height="16"
      viewBox="0 0 96 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 1C8.5 5.2 11.8 7.5 16 8C11.8 8.5 8.5 10.8 8 15C7.5 10.8 4.2 8.5 0 8C4.2 7.5 7.5 5.2 8 1Z"
        fill={primaryColor}
      />
      <rect x="24" y="6.5" width="28" height="3" rx="1.5" fill={primaryColor} />
      <rect x="58" y="6.5" width="14" height="3" rx="1.5" fill={amberColor} />
      <circle cx="80" cy="8" r="2.2" fill={amberColor} />
    </svg>
  );
}

/**
 * Flat Organic Corner Petal / Blob SVG for Cards
 */
export function CardCornerPetal({
  index = 0,
  className = '',
}: {
  index?: number;
  className?: string;
}) {
  const isEven = index % 2 === 0;
  const primary = isEven ? '#FA541C' : '#FFA940';
  const secondary = isEven ? '#FFA940' : '#FF6584';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M120 0H36C38 29 56 54 84 65C97 70 109 80 120 96V0Z"
        fill={primary}
        fillOpacity="0.14"
      />
      <path
        d="M120 0H72C74 20 88 38 108 45C113 47 117 50 120 55V0Z"
        fill={secondary}
        fillOpacity="0.22"
      />
    </svg>
  );
}

export const BackgroundDecor: React.FC<BackgroundDecorProps> = ({
  slideId = 1,
  variant = 'cream',
}) => {
  const isContrast = variant === 'contrast';
  const seed = Math.abs(Number(slideId) || 1) % 3;

  if (isContrast) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#FA541C]">

        {/* Top-Right Organic Petal Blob */}
        <svg
          viewBox="0 0 340 340"
          fill="none"
          className="absolute -top-10 -right-10 w-80 h-80 opacity-95"
          aria-hidden="true"
        >
          <path
            d="M340 0H92C86 78 132 148 202 178C258 202 308 248 340 318V0Z"
            fill="#FFA940"
          />
          <path
            d="M340 0H188C192 56 228 104 282 126C306 136 326 154 340 180V0Z"
            fill="#FAF6EF"
            fillOpacity="0.92"
          />
        </svg>

        {/* Bottom-Left Organic Petal Cluster */}
        <svg
          viewBox="0 0 320 320"
          fill="none"
          className="absolute -bottom-10 -left-10 w-72 h-72 opacity-90"
          aria-hidden="true"
        >
          <path
            d="M0 320V96C54 104 108 134 136 184C166 238 220 286 296 320H0Z"
            fill="#FF6584"
            fillOpacity="0.65"
          />
          <path
            d="M0 320V178C42 184 82 208 104 246C122 276 156 302 202 320H0Z"
            fill="#FFA940"
          />
        </svg>

        {/* 4-Point Starburst & Sparkle-Dash Micro-Doodles */}
        <div className="absolute top-12 left-14 opacity-90">
          <MicroStarburstDoodle color="#FAF6EF" secondaryColor="#FFA940" className="w-7 h-7" />
        </div>
        <div className="absolute bottom-14 right-16 opacity-90">
          <MicroStarburstDoodle color="#FFA940" secondaryColor="#FAF6EF" className="w-8 h-8" />
        </div>
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="absolute top-14 right-72 opacity-75"
          aria-hidden="true"
        >
          <rect x="0" y="10" width="36" height="4" rx="2" fill="#FAF6EF" />
          <rect x="44" y="10" width="16" height="4" rx="2" fill="#FFA940" />
          <circle cx="72" cy="12" r="3" fill="#FAF6EF" />
        </svg>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#FAF6EF]">

      {/* Editorial Poster Hairline Frame */}
      <div className="absolute inset-5 rounded-[28px] border border-[#F0E6D8]/90 pointer-events-none" />

      {/* Top-Right Flat Organic Corner Petal / Blob Graphic (#FA541C & #FFA940) */}
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -top-6 -right-6 w-64 h-64"
        aria-hidden="true"
      >
        {seed === 0 ? (
          <>
            <path
              d="M320 0H108C104 72 146 134 210 160C258 179 296 218 320 276V0Z"
              fill="#FFA940"
              fillOpacity="0.28"
            />
            <path
              d="M320 0H184C186 48 216 90 262 110C286 120 306 138 320 164V0Z"
              fill="#FA541C"
              fillOpacity="0.88"
            />
            <circle cx="204" cy="56" r="7" fill="#FF6584" />
          </>
        ) : seed === 1 ? (
          <>
            <path
              d="M320 0H120C124 64 168 118 228 142C268 158 300 192 320 242V0Z"
              fill="#FFF0E6"
            />
            <path
              d="M320 0H172C176 54 212 98 264 116C288 124 306 140 320 164V0Z"
              fill="#FFA940"
              fillOpacity="0.85"
            />
            <path
              d="M320 0H234C236 30 256 56 286 68C300 74 312 84 320 98V0Z"
              fill="#FA541C"
            />
          </>
        ) : (
          <>
            <path
              d="M320 0H116C118 68 160 126 222 152C266 170 300 206 320 258V0Z"
              fill="#FFA940"
              fillOpacity="0.24"
            />
            <path
              d="M320 0H192C194 46 224 84 268 102C290 111 308 126 320 148V0Z"
              fill="#FA541C"
              fillOpacity="0.85"
            />
            <circle cx="222" cy="74" r="6" fill="#FFA940" />
          </>
        )}
      </svg>

      {/* Bottom-Left Flat Organic Corner Petal / Blob Graphic */}
      <svg
        viewBox="0 0 280 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -bottom-6 -left-6 w-56 h-56"
        aria-hidden="true"
      >
        <path
          d="M0 280V108C48 114 92 140 118 182C144 224 188 258 248 280H0Z"
          fill="#FFF0E6"
        />
        <path
          d="M0 280V168C34 172 66 190 86 220C102 246 130 266 168 280H0Z"
          fill="#FFA940"
          fillOpacity="0.55"
        />
        <path
          d="M0 280V214C22 217 42 228 54 246C64 261 80 272 102 280H0Z"
          fill="#FA541C"
          fillOpacity="0.82"
        />
      </svg>

      {/* Subtle 4-Point Starburst & Sparkle-Dash Micro-Doodles */}
      <div className="absolute top-10 right-56 opacity-80">
        <MicroStarburstDoodle color="#FA541C" secondaryColor="#FFA940" className="w-5 h-5" />
      </div>
      <div className="absolute bottom-10 right-12 opacity-75">
        <MicroStarburstDoodle color="#FFA940" secondaryColor="#FF6584" className="w-6 h-6" />
      </div>

      {/* Bottom Poppy Editorial Accent Strip */}
      <div className="absolute bottom-0 inset-x-0 h-1.5 bg-[#FA541C] opacity-90" />
    </div>
  );
};
