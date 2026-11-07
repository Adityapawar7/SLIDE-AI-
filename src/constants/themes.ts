import React from 'react';
import { Sparkles } from 'lucide-react';

export interface AestheticsPalette {
  background: string;
  backgroundAlt: string;
  backgroundContrast: string;
  surfaceCard: string;
  surfaceTinted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  accentYellow: string;
}

export interface AestheticsTypography {
  headingFont: string;
  headingWeight: string;
  bodyFont: string;
  bodyWeight: string;
}

export interface AestheticsGeometry {
  cardRadius: string;
  pillRadius: string;
  cardElevation: string;
}

export interface ThemeSpecification {
  id: 'aesthetics';
  label: string;
  name: string;
  subtitle: string;
  description: string;
  desc: string;
  category: string;
  color: string;
  bgPreview: string;
  borderPreview: string;
  accentHex: string;
  icon: React.ReactNode;
  palette: AestheticsPalette;
  typography: AestheticsTypography;
  geometry: AestheticsGeometry;
}

export const AESTHETICS_THEME: ThemeSpecification = {
  id: 'aesthetics',
  label: 'Aesthetics',
  name: 'Aesthetics',
  subtitle: 'Clean Royal Blue & Studio White',
  description:
    'Crisp white and soft sky-blue canvas paired with royal cobalt accents, Plus Jakarta Sans display typography, and structured 16:9 cards.',
  desc: 'Crisp white and soft sky-blue canvas paired with royal cobalt accents, Plus Jakarta Sans display typography, and structured 16:9 cards.',
  category: 'Signature System',
  color: 'bg-[#2563EB]',
  bgPreview: 'bg-[#F8FAFC]',
  borderPreview: 'border-[#E2E8F0]',
  accentHex: '#2563EB',
  icon: React.createElement(Sparkles, { className: 'w-4 h-4 text-[#2563EB]' }),
  palette: {
    background: '#F8FAFC',
    backgroundAlt: '#FFFFFF',
    backgroundContrast: '#2563EB',
    surfaceCard: '#FFFFFF',
    surfaceTinted: '#EFF6FF',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accentPrimary: '#2563EB',
    accentSecondary: '#3B82F6',
    accentYellow: '#60A5FA',
  },
  typography: {
    headingFont: 'Plus Jakarta Sans, sans-serif',
    headingWeight: '800',
    bodyFont: 'Plus Jakarta Sans, sans-serif',
    bodyWeight: '400',
  },
  geometry: {
    cardRadius: 'rounded-2xl',
    pillRadius: 'rounded-full',
    cardElevation: 'shadow-xs border border-[#E2E8F0]',
  },
};

export const themesCatalog: ThemeSpecification[] = [AESTHETICS_THEME];
export const DEFAULT_THEME_ID = 'aesthetics';
