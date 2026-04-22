import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../core/theme/colors';

interface Props {
  tip: string | null;
}

export function KeyImprovementCard({ tip }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>⚡</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.eyebrow}>KEY IMPROVEMENT</Text>
        {tip === null ? (
          <View style={styles.shimmer} />
        ) : (
          <Text style={styles.tip}>{tip}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0, 255, 135, 0.08)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 135, 0.18)',
    padding: 18,
    marginTop: 12,
    marginBottom: 40,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 255, 135, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  icon: {
    fontSize: 18,
  },
  body: {
    flex: 1,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  tip: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 24,
  },
  shimmer: {
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    width: '80%',
  },
});
