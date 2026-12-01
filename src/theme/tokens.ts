import type { TextStyle, ViewStyle } from 'react-native';

// Extracted from the five MediLog Stitch HTML exports.
export const colors = {
  background: '#F9FAF9', surface: '#FFFFFF', primary: '#14B8A6',
  primaryDeep: '#0D9488', primaryText: '#0F766E', text: '#1F2937',
  secondary: '#6B7280', mint: '#ECFDF5', tealSoft: '#F0FDFA',
  border: '#E5E7EB', warning: '#B45309', warningSoft: '#FEF3C7', error: '#BA1A1A',
} as const;
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, section: 24 } as const;
export const radius = { sm: 12, md: 16, card: 24, xl: 28, pill: 999 } as const;
export const typography = {
  display: { fontSize: 28, lineHeight: 36, fontWeight: '600', letterSpacing: -0.2 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  small: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} satisfies Record<string, TextStyle>;
export const shadows = {
  soft: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.04, shadowRadius: 24, elevation: 2 },
  primary: { shadowColor: '#14B8A6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.24, shadowRadius: 24, elevation: 3 },
} satisfies Record<string, ViewStyle>;
