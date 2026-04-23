import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../../core/theme/colors';

// Hoisted so React doesn't see a new component type on every render
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedText = Animated.createAnimatedComponent(Text);

const SIZE = 220;
const STROKE = 14;
const TICK_STROKE = 2;

function scoreColor(score: number): string {
  if (score >= 85) return colors.accent;
  if (score >= 65) return '#FFD700';
  if (score >= 40) return colors.warning;
  return colors.error;
}

interface Props {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = SIZE }: Props) {
  const animatedScore = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedScore, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [score, animatedScore]);

  const strokeW = STROKE * (size / SIZE);
  const tickW = TICK_STROKE * (size / SIZE);
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const cx = size / 2;
  const cy = size / 2;

  const color = scoreColor(score);

  const filled = animatedScore.interpolate({
    inputRange: [0, 100],
    outputRange: [0, circ],
    extrapolate: 'clamp',
  });

  // Animates from "0" to the actual score as a string for Animated.Text
  const displayValue = animatedScore.interpolate({
    inputRange: [0, 100],
    outputRange: ['0', '100'],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFillObject}>
        {/* Tick-mark track */}
        <Circle
          cx={cx} cy={cy} r={r}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={tickW}
          fill="none"
          strokeDasharray={`3 ${((circ - 60 * 3) / 60).toFixed(2)}`}
        />
        {/* Solid track underlay */}
        <Circle
          cx={cx} cy={cy} r={r}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeW}
          fill="none"
        />
        {/* Glow layer */}
        <AnimatedCircle
          cx={cx} cy={cy} r={r}
          stroke={color}
          strokeWidth={strokeW + 8}
          fill="none"
          strokeOpacity={0.18}
          strokeDasharray={filled as unknown as string}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(-90, ${cx}, ${cy})`}
        />
        {/* Progress arc */}
        <AnimatedCircle
          cx={cx} cy={cy} r={r}
          stroke={color}
          strokeWidth={strokeW}
          fill="none"
          strokeDasharray={filled as unknown as string}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(-90, ${cx}, ${cy})`}
        />
      </Svg>

      <View style={styles.center} pointerEvents="none">
        <AnimatedText style={[styles.score, { color }]}>
          {displayValue}
        </AnimatedText>
        <Text style={styles.label}>FORM SCORE</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontSize: 72,
    fontWeight: '700',
    letterSpacing: -2,
    lineHeight: 76,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 4,
  },
});
