import type { AccentPreset, GlowIntensity, ThemeConfig } from '../types/site';

export interface ThemePalette {
  name: string;
  primary: string;
  light: string;
  rgb: string;
  softRgb: string;
}

export const THEME_PALETTES: Record<AccentPreset, ThemePalette> = {
  crimson: {
    name: 'Crimson Cyber',
    primary: '#DC2626',
    light: '#F87171',
    rgb: '239, 68, 68',
    softRgb: '220, 38, 38',
  },
  cobalt: {
    name: 'Cobalt Obsidian',
    primary: '#2563EB',
    light: '#60A5FA',
    rgb: '59, 130, 246',
    softRgb: '37, 99, 235',
  },
  silver: {
    name: 'Liquid Silver',
    primary: '#64748B',
    light: '#E2E8F0',
    rgb: '226, 232, 240',
    softRgb: '148, 163, 184',
  },
  emerald: {
    name: 'Night Emerald',
    primary: '#059669',
    light: '#34D399',
    rgb: '16, 185, 129',
    softRgb: '5, 150, 105',
  },
};

export const GLOW_MULTIPLIERS: Record<GlowIntensity, number> = {
  subtle: 0.55,
  balanced: 1,
  intense: 1.45,
};

export function applyThemeToDocument(theme: ThemeConfig): void {
  const palette = THEME_PALETTES[theme.accentPreset] || THEME_PALETTES.crimson;
  const glow = GLOW_MULTIPLIERS[theme.glowIntensity] ?? 1;
  const root = document.documentElement;

  root.style.setProperty('--empire-accent', palette.primary);
  root.style.setProperty('--empire-accent-light', palette.light);
  root.style.setProperty('--empire-accent-rgb', palette.rgb);
  root.style.setProperty('--empire-accent-soft-rgb', palette.softRgb);
  root.style.setProperty('--empire-glow-scale', String(glow));
}
