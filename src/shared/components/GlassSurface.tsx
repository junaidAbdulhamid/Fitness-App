import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../../core/theme/colors';

interface GlassSurfaceProps {
  children: React.ReactNode;
  intensity?: number;
  style?: ViewStyle;
}

export function GlassSurface({ children, intensity = 20, style }: GlassSurfaceProps) {
  return (
    <BlurView intensity={intensity} tint="dark" style={[styles.container, style]}>
      <View style={styles.border}>{children}</View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  border: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    padding: 16,
  },
});
