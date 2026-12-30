import type { ThemeMode } from '@/types';

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  muted: string;
  primary: string;
  primaryText: string;
  danger: string;
  border: string;
  card: string;
  overlay: string;
  accent: string;
  tint: string;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const typography = {
  title: 28,
  subtitle: 20,
  body: 16,
  caption: 13,
} as const;

export const palette: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#F4F6F2',
    surface: '#FFFFFF',
    text: '#17231D',
    muted: '#5F6F66',
    primary: '#17503A',
    primaryText: '#FFFFFF',
    danger: '#B93822',
    border: '#E1E7E0',
    card: '#FFFFFF',
    overlay: 'rgba(10, 25, 18, 0.5)',
    accent: '#F2A93B',
    tint: '#E4EFE7',
  },
  dark: {
    background: '#0F1713',
    surface: '#18221D',
    text: '#EEF4EF',
    muted: '#9DAFA4',
    primary: '#6FD3A4',
    primaryText: '#06261A',
    danger: '#FF8A75',
    border: '#29372F',
    card: '#18221D',
    overlay: 'rgba(0, 0, 0, 0.6)',
    accent: '#F5B955',
    tint: '#1F3028',
  },
};
