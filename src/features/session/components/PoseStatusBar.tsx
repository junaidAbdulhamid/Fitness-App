import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../core/theme/colors';

interface Props {
  confidence: number;
  isLocked: boolean;
}

export function PoseStatusBar({ confidence, isLocked }: Props) {
  return (
    <View pointerEvents="none" style={styles.container}>
      <Text style={styles.deviceInfo}>SIMULATION · PHASE 1</Text>
      <View style={styles.right}>
        <View style={[styles.dot, isLocked && styles.dotLocked]} />
        <Text style={[styles.lockText, isLocked && styles.lockTextActive]}>
          {isLocked ? 'POSE LOCKED' : 'ACQUIRING'} · {Math.round(confidence * 100)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  deviceInfo: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dotLocked: {
    backgroundColor: colors.accent,
  },
  lockText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  lockTextActive: {
    color: colors.accent,
  },
});
