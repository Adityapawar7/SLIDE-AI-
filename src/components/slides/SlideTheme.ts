import { AESTHETICS_THEME } from '@/constants/themes';

export interface Theme {
  id: 'aesthetics';
  label: string;
  subtitle: string;
  description: string;
  bg: string;
  bgHex: string;
  bgAltHex: string;
  bgContrastHex: string;
  surfaceCardHex: string;
  surfaceTintedHex: string;
  borderHex: string;
  accent: string;
  accentSecondary: string;
  accentYellow: string;
  accentGradient: string;
  color: string;
  text: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  cardBg: string;
  border: string;
  cardClass: string;
  pillClass: string;
  font: string;
  headingWeight: string;
  bodyWeight: string;
  isDark: boolean;
}

export const aestheticsSlideTheme: Theme = {
  id: 'aesthetics',
  label: AESTHETICS_THEME.label,
  subtitle: AESTHETICS_THEME.subtitle,
  description: AESTHETICS_THEME.description,
  bg: 'bg-[#FAF6EF]',
  bgHex: AESTHETICS_THEME.palette.background,
  bgAltHex: AESTHETICS_THEME.palette.backgroundAlt,
  bgContrastHex: AESTHETICS_THEME.palette.backgroundContrast,
  surfaceCardHex: AESTHETICS_THEME.palette.surfaceCard,
  surfaceTintedHex: AESTHETICS_THEME.palette.surfaceTinted,
  borderHex: AESTHETICS_THEME.palette.border,
  accent: AESTHETICS_THEME.palette.accentPrimary,
  accentSecondary: AESTHETICS_THEME.palette.accentSecondary,
  accentYellow: AESTHETICS_THEME.palette.accentYellow,
  accentGradient: 'from-[#FA541C] to-[#FFA940]',
  color: 'from-[#FA541C] to-[#FFA940]',
  text: 'text-[#1C1917]',
  titleColor: 'text-[#1C1917]',
  bodyColor: 'text-[#1C1917]',
  mutedColor: 'text-[#78716C]',
  cardBg: 'bg-[#FFFFFF] shadow-sm',
  border: 'border-[#F0E6D8]',
  cardClass: 'bg-[#FFFFFF] border border-[#F0E6D8] rounded-2xl shadow-sm',
  pillClass: 'bg-[#FFF0E6] text-[#FA541C] border border-[#FFA940]/40 rounded-full',
  font: 'Plus Jakarta Sans, sans-serif',
  headingWeight: '800',
  bodyWeight: '400',
  isDark: false,
};

export const themes: Record<string, Theme> = {
  aesthetics: aestheticsSlideTheme,
};

export function getSlideTheme(_templateId?: string): Theme {
  return aestheticsSlideTheme;
}
