import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../../../core/theme/colors';

interface Props {
  isRecording: boolean;
  repCount: number;
  exerciseLabel: string;
  onExerciseTap: () => void;
}

export function TopBar({ isRecording, repCount, exerciseLabel, onExerciseTap }: Props) {
  return (
    <BlurView intensity={30} tint="dark" style={styles.container}>
      {/* Tempo chip */}
      <View style={styles.tempoChip}>
        <Text style={styles.tempoNum}>3-1-2</Text>
        <Text style={styles.tempoLabel}>TEMPO</Text>
      </View>

      {/* Status badge */}
      <View style={[styles.statusBadge, isRecording && styles.statusBadgeRec]}>
        <View style={[styles.statusDot, isRecording && styles.statusDotRec]} />
        <Text style={[styles.statusText, isRecording && styles.statusTextRec]}>
          {isRecording ? 'REC' : 'READY'}
        </Text>
      </View>

      {/* Exercise name */}
      <TouchableOpacity onPress={onExerciseTap} style={styles.exerciseContainer} activeOpacity={0.7}>
        <Text style={styles.exerciseName}>{exerciseLabel}</Text>
      </TouchableOpacity>

      {/* Rep counter */}
      <View style={styles.repContainer}>
        <Text style={[styles.repNum, isRecording && styles.repNumActive]}>
          {String(repCount).padStart(2, '0')}
        </Text>
        <Text style={styles.repLabel}>REPS</Text>
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceBorder,
    overflow: 'hidden',
  },
  tempoChip: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceBorder,
  },
  tempoNum: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tempoLabel: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,255,135,0.1)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,255,135,0.3)',
  },
  statusBadgeRec: {
    backgroundColor: 'rgba(255,76,76,0.15)',
    borderColor: 'rgba(255,76,76,0.4)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  statusDotRec: {
    backgroundColor: colors.error,
  },
  statusText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statusTextRec: {
    color: colors.error,
  },
  exerciseContainer: {
    flex: 1,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  repContainer: {
    alignItems: 'center',
    minWidth: 44,
  },
  repNum: {
    color: colors.textSecondary,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -1,
    lineHeight: 30,
  },
  repNumActive: {
    color: colors.accent,
  },
  repLabel: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
});
