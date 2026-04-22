export const colors = {
  background: '#0a0a0a',
  accent: '#00FF87',
  accentDim: '#00CC6A',
  surface: 'rgba(255, 255, 255, 0.06)',
  surfaceBorder: 'rgba(255, 255, 255, 0.10)',
  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.55)',
  error: '#FF4C4C',
  warning: '#FFB800',
  success: '#00FF87',
  jointGood: '#00FF87',
  jointBad: '#FF4C4C',
  jointNeutral: 'rgba(255, 255, 255, 0.7)',
  bone: 'rgba(255, 255, 255, 0.4)',
  boneViolation: 'rgba(255, 76, 76, 0.7)',
} as const;

export type AppColor = keyof typeof colors;
