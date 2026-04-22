import { StyleSheet } from 'react-native';

export const typography = StyleSheet.create({
  hero: { fontSize: 48, fontWeight: '700', letterSpacing: -1.5 },
  h1: { fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '600', letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', letterSpacing: 0.2 },
  mono: { fontSize: 14, fontFamily: 'monospace' },
  statLarge: { fontSize: 40, fontWeight: '700', letterSpacing: -1 },
  statMedium: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
});
