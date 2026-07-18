import { StyleSheet } from 'react-native';

// Color ramps
export const colors = {
  primary: {
    50: '#FFF1EC',
    100: '#FFE0D4',
    200: '#FFC0A8',
    300: '#FF9B7A',
    400: '#FF7242',
    500: '#FF5A1F',
    600: '#E64A12',
    700: '#BF3D0E',
    800: '#99310B',
    900: '#732608',
  },
  secondary: {
    50: '#F0FAF6',
    100: '#D9F2E8',
    200: '#B3E5D1',
    300: '#7FD3B4',
    400: '#46B893',
    500: '#1F9C78',
    600: '#157C60',
    700: '#0F5C48',
    800: '#0A3D30',
    900: '#051F18',
  },
  accent: {
    50: '#FFF8E6',
    100: '#FFEDB8',
    200: '#FFE08A',
    300: '#FFD055',
    400: '#FFC107',
    500: '#E0A800',
    600: '#B88600',
  },
  success: {
    50: '#E8FBF0',
    100: '#C4F5D6',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
  },
  warning: {
    50: '#FFF7E0',
    100: '#FFE9B0',
    500: '#F59E0B',
    600: '#D97706',
  },
  error: {
    50: '#FEECEC',
    100: '#FDCACA',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F8F9FA',
    100: '#F1F3F5',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
    950: '#030712',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '700' as const },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700' as const },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '600' as const },
  button: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
};

export const shadows = StyleSheet.create({
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  floating: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
});
