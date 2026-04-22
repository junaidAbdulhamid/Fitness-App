import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../../../core/theme/colors';

interface Props {
  score: number;
  isRecording: boolean;
}

function ScoreColor(score: number): string {
  if (score >= 85) return colors.accent;
  if (score >= 65) return '#FFB800';
  return colors.error;
}

const BAR_COUNT = 5;

export function LiveFormCard({ score, isRecording }: Props) {
  const filledBars = Math.round((score / 100) * BAR_COUNT);
  const barColor = ScoreColor(score);

  return (
    <BlurView intensity={25} tint="dark" style={styles.container}>
      <View style={styles.border}>
        <Text style={styles.label}>LIVE FORM</Text>
        {isRecording ? (
          <>
            <Text style={[styles.score, { color: barColor }]}>{score}</Text>
            <View style={styles.bars}>
              {Array.from({ length: BAR_COUNT }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.bar,
                    { backgroundColor: i < filledBars ? barColor : 'rgba(255,255,255,0.12)' },
                  ]}
                />
              ))}
            </View>
          </>
        ) : (
          <View style={styles.bars}>
            {Array.from({ length: BAR_COUNT }).map((_, i) => (
              <View key={i} style={[styles.bar, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
            ))}
          </View>
        )}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 90,
    borderRadius: 14,
    overflow: 'hidden',
  },
  border: {
    flex: 1,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceBorder,
    padding: 10,
    alignItems: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  score: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -1.5,
    lineHeight: 40,
  },
  bars: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 6,
  },
  bar: {
    width: 10,
    height: 3,
    borderRadius: 2,
  },
});
