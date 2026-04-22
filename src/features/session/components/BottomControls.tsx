import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors } from '../../../core/theme/colors';

interface Props {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
  onFlip: () => void;
  onSettings: () => void;
}

export function BottomControls({ isRecording, onStart, onStop, onFlip, onSettings }: Props) {
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);

  useEffect(() => {
    if (!isRecording) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 900 }),
          withTiming(1, { duration: 900 }),
        ),
        -1,
        false,
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0, { duration: 900 }),
          withTiming(0.5, { duration: 900 }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
      pulseScale.value = withTiming(1, { duration: 150 });
      pulseOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [isRecording, pulseScale, pulseOpacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  return (
    <View style={styles.container}>
      {/* Flip camera */}
      <TouchableOpacity style={styles.iconButton} onPress={onFlip} activeOpacity={0.7}>
        <Text style={styles.iconSymbol}>⇄</Text>
      </TouchableOpacity>

      {/* Main action button */}
      <View style={styles.mainButtonWrapper}>
        {!isRecording && (
          <Animated.View
            style={[
              styles.pulse,
              { backgroundColor: colors.accent },
              pulseStyle,
            ]}
          />
        )}
        <TouchableOpacity
          style={[styles.mainButton, isRecording && styles.mainButtonRecording]}
          onPress={isRecording ? onStop : onStart}
          activeOpacity={0.85}
        >
          {isRecording ? (
            <View style={styles.stopIcon} />
          ) : (
            <Text style={styles.startLabel}>START SET</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Settings */}
      <TouchableOpacity style={styles.iconButton} onPress={onSettings} activeOpacity={0.7}>
        <Text style={styles.iconSymbol}>⚙</Text>
      </TouchableOpacity>
    </View>
  );
}

const BTN_SIZE = 76;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingBottom: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  iconSymbol: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '400',
  },
  mainButtonWrapper: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
  },
  mainButton: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainButtonRecording: {
    backgroundColor: colors.error,
  },
  startLabel: {
    color: '#000',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  stopIcon: {
    width: 22,
    height: 22,
    backgroundColor: '#fff',
    borderRadius: 4,
  },
});
