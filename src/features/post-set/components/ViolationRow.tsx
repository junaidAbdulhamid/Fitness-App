import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../core/theme/colors';
import { ViolationBreakdown } from '../types';

const SEVERITY_COLORS: Record<ViolationBreakdown['severity'], string> = {
  high: colors.error,
  medium: colors.warning,
  low: '#FFD700',
};

interface Props {
  item: ViolationBreakdown;
  isLast?: boolean;
}

export function ViolationRow({ item, isLast = false }: Props) {
  const pillColor = SEVERITY_COLORS[item.severity];

  return (
    <View style={[styles.row, isLast && styles.rowLast]}>
      <View style={[styles.pill, { backgroundColor: pillColor }]} />
      <View style={styles.body}>
        <Text style={styles.name}>{item.displayName}</Text>
        <Text style={styles.reps}>{item.repsAffected} of {item.totalReps} reps</Text>
      </View>
      <Text style={[styles.deduction, { color: pillColor }]}>
        -{item.pointDeduction}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  pill: {
    width: 6,
    height: 36,
    borderRadius: 3,
    marginRight: 14,
  },
  body: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  reps: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  deduction: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
});
