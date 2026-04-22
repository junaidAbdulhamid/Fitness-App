import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { colors } from '../../../core/theme/colors';
import { ViolationKind } from '../../form-analysis/types';

const CUE_COLORS: Record<ViolationKind, string> = {
  kneesCaving: colors.error,
  forwardLean: '#FFB800',
  insufficientDepth: '#FFB800',
};

interface Props {
  id: string;
  kind: ViolationKind;
  text: string;
  onDismiss: (id: string) => void;
}

export function CueCard({ id, kind, text, onDismiss }: Props) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-12);

  useEffect(() => {
    const dismiss = () => runOnJS(onDismiss)(id);

    opacity.value = withSequence(
      withTiming(1, { duration: 220 }),
      withDelay(1900, withTiming(0, { duration: 200 })),
    );
    translateY.value = withSequence(
      withTiming(0, { duration: 220 }),
      withDelay(1900, withTiming(-8, { duration: 200 })),
    );

    const timer = setTimeout(() => dismiss(), 2320);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const dotColor = CUE_COLORS[kind] ?? colors.accent;

  return (
    <Animated.View style={[styles.card, animStyle]}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.text}>{text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10,10,10,0.82)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
});
