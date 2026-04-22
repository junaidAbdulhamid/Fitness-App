import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors } from '../../../core/theme/colors';

interface Props {
  isVoiceActive: boolean;
}

const BAR_HEIGHTS = [10, 16, 12, 18, 10];

function AudioBar({ targetH, isActive }: { targetH: number; isActive: boolean }) {
  const h = useSharedValue(4);

  useEffect(() => {
    if (isActive) {
      h.value = withRepeat(
        withSequence(
          withTiming(targetH, { duration: 180 + Math.random() * 120 }),
          withTiming(4, { duration: 180 + Math.random() * 120 }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(h);
      h.value = withTiming(4, { duration: 150 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const style = useAnimatedStyle(() => ({ height: h.value }));

  return (
    <Animated.View
      style={[
        styles.bar,
        { backgroundColor: isActive ? colors.accent : 'rgba(255,255,255,0.3)' },
        style,
      ]}
    />
  );
}

export function CoachIndicator({ isVoiceActive }: Props) {
  return (
    <BlurView intensity={25} tint="dark" style={styles.container}>
      <View style={styles.border}>
        <Text style={styles.micIcon}>🎙</Text>
        <View style={styles.bars}>
          {BAR_HEIGHTS.map((h, i) => (
            <AudioBar key={i} targetH={h} isActive={isVoiceActive} />
          ))}
        </View>
        <Text style={[styles.label, isVoiceActive && styles.labelActive]}>COACH ON</Text>
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  border: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceBorder,
  },
  micIcon: {
    fontSize: 14,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 18,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    alignSelf: 'center',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  labelActive: {
    color: colors.accent,
  },
});
