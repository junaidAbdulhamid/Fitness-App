import React, { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { usePoseDetection } from '../pose-detection/usePoseDetection';
import { SkeletonPainter } from '../skeleton-overlay/SkeletonPainter';
import { TopBar } from './components/TopBar';
import { BottomControls } from './components/BottomControls';
import { CueCard } from './components/CueCard';
import { LiveFormCard } from './components/LiveFormCard';
import { CoachIndicator } from './components/CoachIndicator';
import { PoseStatusBar } from './components/PoseStatusBar';
import { CornerBrackets } from './components/CornerBrackets';
import { ExerciseSelector } from './components/ExerciseSelector';
import { useSessionController, EXERCISE_LABELS, SessionControllerOptions } from './useSessionController';
import { colors } from '../../core/theme/colors';
import { PostSetSummary } from '../post-set/types';

interface Props {
  setNumber?: number;
  weightLbs?: number | null;
  onSetComplete?: (summary: PostSetSummary) => void;
}

export function LiveSessionScreen({ setNumber = 1, weightLbs = null, onSetComplete }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [exerciseId, setExerciseId] = useState('squat');
  const [showSelector, setShowSelector] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  // Pose always running so skeleton is visible before session starts
  const poseFrame = usePoseDetection(true);

  const controllerOptions: SessionControllerOptions = {
    exerciseId,
    setNumber,
    weightLbs,
    onSetComplete,
  };

  const {
    isRecording,
    repCount,
    violations,
    skeletonViolations,
    activeCues,
    formScore,
    isVoiceActive,
    poseLocked,
    start,
    stop,
    dismissCue,
  } = useSessionController(poseFrame, controllerOptions);

  const cameraGranted = permission?.granted ?? false;

  const handleStart = () => {
    if (!cameraGranted) {
      requestPermission().then(() => start());
    } else {
      start();
    }
  };

  const exerciseLabel = EXERCISE_LABELS[exerciseId] ?? 'Squat';

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* 1. Background: camera feed or dark fallback */}
      {cameraGranted ? (
        <CameraView style={StyleSheet.absoluteFillObject} facing="front" />
      ) : (
        <View style={styles.background} />
      )}

      {/* 2. Skeleton overlay — violations always visible for preview */}
      <SkeletonPainter
        frame={poseFrame}
        violations={isRecording ? violations : skeletonViolations}
        screenWidth={width}
        screenHeight={height}
      />

      {/* 3. Corner brackets */}
      <CornerBrackets />

      {/* 4. Top bar */}
      <View style={[styles.topBarWrapper, { paddingTop: insets.top }]}>
        <TopBar
          isRecording={isRecording}
          repCount={repCount}
          exerciseLabel={exerciseLabel}
          onExerciseTap={() => !isRecording && setShowSelector(true)}
        />
      </View>

      {/* 5. Cue cards — slide in below the top bar */}
      {isRecording && activeCues.length > 0 && (
        <View
          style={[
            styles.cueContainer,
            { top: insets.top + 72 },
          ]}
          pointerEvents="none"
        >
          {activeCues.map((cue) => (
            <CueCard
              key={cue.id}
              id={cue.id}
              kind={cue.kind}
              text={cue.text}
              onDismiss={dismissCue}
            />
          ))}
        </View>
      )}

      {/* 6. Coach indicator + live form card — card always visible, coach only when recording */}
      <View style={[styles.middleHud, { bottom: insets.bottom + 130 }]}>
        {isRecording ? <CoachIndicator isVoiceActive={isVoiceActive} /> : <View />}
        <LiveFormCard score={formScore} isRecording={isRecording} />
      </View>

      {/* 7. Bottom controls + pose status */}
      <View style={[styles.bottomWrapper, { paddingBottom: insets.bottom + 8 }]}>
        <BottomControls
          isRecording={isRecording}
          onStart={handleStart}
          onStop={stop}
          onFlip={() => null}
          onSettings={() => null}
        />
        <PoseStatusBar confidence={0.97} isLocked={poseLocked} />
      </View>

      {/* 8. Exercise selector modal */}
      <ExerciseSelector
        visible={showSelector}
        selected={exerciseId}
        onSelect={setExerciseId}
        onClose={() => setShowSelector(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0d0d0d',
  },
  topBarWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  cueContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 20,
  },
  middleHud: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  bottomWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
});
