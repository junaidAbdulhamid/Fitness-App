import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Filter, FeGaussianBlur, FeComposite } from 'react-native-svg';
import { colors } from '../../../core/theme/colors';

const SIZE = 220;
const STROKE = 14;
const TICK_STROKE = 2;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

function scoreColor(score: number): string {
  if (score >= 85) return colors.accent;        // green
  if (score >= 65) return '#FFD700';            // gold
  if (score >= 40) return colors.warning;       // orange
  return colors.error;                          // red
}

interface Props {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = SIZE }: Props) {
  const animatedScore = useRef(new Animated.Value(0)).current;
  const displayScore = useRef(0);

  useEffect(() => {
    Animated.timing(animatedScore, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [score, animatedScore]);

  const scale = size / SIZE;
  const strokeW = STROKE * scale;
  const tickW = TICK_STROKE * scale;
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

  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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
        {/* Track underlay */}
        <Circle
          cx={cx} cy={cy} r={r}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeW}
          fill="none"
        />
        {/* Glow layer (wider, dimmer) */}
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

      {/* Center score */}
      <View style={styles.center} pointerEvents="none">
        <AnimatedScoreText score={score} color={color} />
        <Text style={styles.label}>FORM SCORE</Text>
      </View>
    </View>
  );
}

function AnimatedScoreText({ score, color }: { score: number; color: string }) {
  const anim = useRef(new Animated.Value(0)).current;
  const displayRef = useRef(0);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [score, anim]);

  const [display, setDisplay] = React.useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value }) => {
      const rounded = Math.round(value);
      if (rounded !== displayRef.current) {
        displayRef.current = rounded;
        setDisplay(rounded);
      }
    });
    return () => anim.removeListener(id);
  }, [anim]);

  return <Text style={[styles.score, { color }]}>{display}</Text>;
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
