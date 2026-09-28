/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Geist', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        /* Editorial Design System Tokens */
        ink: "#14130F",
        muted: "#6B675E",
        hairline: "#E4DFD5",
        accent: {
          DEFAULT: "#E8552D",
          hover: "#D4441F",
          foreground: "#ffffff",
        },
        /* ── Base Palette ── */
        border: "#E4DFD5",
        input: "#E4DFD5",
        ring: "#E8552D",
        background: "#F6F3EE",
        foreground: "#14130F",
        primary: {
          DEFAULT: "#6366f1",                   /* indigo-500 */
          foreground: "#ffffff",
          container: "#818cf8",
          fixed: "#eef2ff",
          light: "#a5b4fc",
          dark: "#4f46e5",
        },
        secondary: {
          DEFAULT: "#8b5cf6",                   /* violet-500 */
          foreground: "#ffffff",
          container: "#a78bfa",
          light: "#c4b5fd",
          dark: "#7c3aed",
        },
        surface: {
          DEFAULT: "#ffffff",
          dim: "#f8fafc",
          bright: "#ffffff",
          container: {
            lowest: "#ffffff",
            low: "#f8fafc",
            high: "#f1f5f9",
            highest: "#e2e8f0",
          }
        },
        "on-surface": "hsl(222 47% 11%)",      /* slate-900 */
        "on-surface-variant": "hsl(215 16% 47%)", /* slate-500 */
        "on-primary-fixed": "#312e81",
        accent: {
          DEFAULT: "#06b6d4",                   /* cyan-500 */
          foreground: "#ffffff",
          light: "#67e8f9",
          dark: "#0891b2",
        },
        tertiary: {
          DEFAULT: "#f97316",                   /* orange-500 */
          foreground: "#ffffff",
          light: "#fdba74",
          dark: "#ea580c",
        },
        success: {
          DEFAULT: "#10b981",
          foreground: "#ffffff",
        },
        warning: {
          DEFAULT: "#f59e0b",
          foreground: "#000000",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "hsl(214 20% 95%)",
          foreground: "hsl(215 16% 47%)",
        },
        popover: {
          DEFAULT: "#ffffff",
          foreground: "hsl(222 47% 11%)",
        },
        card: {
          DEFAULT: "#ffffff",
          foreground: "hsl(222 47% 11%)",
        },
        sidebar: {
          DEFAULT: "#f8fafc",
          foreground: "hsl(222 47% 11%)",
          primary: "#6366f1",
          "primary-foreground": "#ffffff",
          accent: "#06b6d4",
          "accent-foreground": "#ffffff",
          border: "hsl(214 20% 90%)",
          ring: "hsl(245 82% 67%)",
        },
      },
      borderRadius: {
        xl: "1.5rem",
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "0.25rem",
        xs: "calc(0.25rem - 2px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.04)",
        sm: "0 2px 8px rgba(0, 0, 0, 0.04)",
        md: "0 4px 16px rgba(0, 0, 0, 0.06)",
        lg: "0 8px 32px rgba(0, 0, 0, 0.08)",
        xl: "0 16px 64px rgba(0, 0, 0, 0.1)",
        "2xl": "0 24px 80px rgba(0, 0, 0, 0.12)",
        "glow-primary": "0 0 30px rgba(99, 102, 241, 0.25)",
        "glow-secondary": "0 0 30px rgba(139, 92, 246, 0.25)",
        "glow-accent": "0 0 30px rgba(6, 182, 212, 0.25)",
        "inner-glow": "inset 0 2px 10px rgba(99, 102, 241, 0.05)",
        "card": "0 1px 3px rgba(0,0,0,0.04), 0 6px 24px rgba(0,0,0,0.04)",
        "card-hover": "0 4px 12px rgba(0,0,0,0.06), 0 12px 40px rgba(99,102,241,0.08)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(99, 102, 241, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(99, 102, 241, 0.4)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
        "shimmer": "shimmer 2s infinite linear",
        "gradient-shift": "gradient-shift 3s ease infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gradient-primary": "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
        "gradient-secondary": "linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}