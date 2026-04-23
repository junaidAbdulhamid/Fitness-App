import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { PoseFrame } from '../pose-detection/types';
import { FormViolation, RepPhase, RepState } from '../form-analysis/types';
import { calculateJointAngles } from '../form-analysis/angleCalculator';
import { createRepStateMachine } from '../form-analysis/repStateMachine';
import { analyzeSquat } from '../exercises/analyzers/squatAnalyzer';
import { squatConfig } from '../exercises/configs/squat.config';
import { createVoiceCueDispatcher } from '../voice-cues/voiceCueDispatcher';
import { createVoiceAgent } from '../voice-cues/voiceAgent';
import { buildCoachingSnapshot, toScoreTier, ScoreTier } from '../voice-cues/coachingContext';
import { initAudioSession } from '../voice-cues/elevenLabsTts';
import { calculateFormScore } from '../post-set/formScoreCalculator';
import { PostSetSummary, RepTiming } from '../post-set/types';
import { scoreHeadline } from '../post-set/violationSummary';

interface ActiveCue {
  id: string;
  kind: FormViolation['kind'];
  text: string;
}

interface SessionState {
  isRecording: boolean;
  repCount: number;
  violations: ReadonlyArray<FormViolation>;
  skeletonViolations: ReadonlyArray<FormViolation>;
  activeCues: ActiveCue[];
  formScore: number;
  isVoiceActive: boolean;
  poseLocked: boolean;
}

export interface SessionController extends SessionState {
  start: () => void;
  stop: () => void;
  dismissCue: (id: string) => void;
}

const EXERCISE_LABELS: Record<string, string> = {
  squat: 'Squat',
  deadlift: 'Deadlift',
  bench: 'Bench Press',
};

// Pre-computed lookup to avoid linear search per frame
const SQUAT_RULES_BY_KIND = new Map(squatConfig.rules.map((r) => [r.kind, r]));

interface PhaseTimestamps {
  descendStart: number | null;
  bottomStart: number | null;
  ascendStart: number | null;
}

export interface SessionControllerOptions {
  exerciseId?: string;
  setNumber?: number;
  weightLbs?: number | null;
  onSetComplete?: (summary: PostSetSummary) => void;
}

export function useSessionController(
  poseFrame: PoseFrame | null,
  options: SessionControllerOptions = {},
): SessionController {
  const { exerciseId = 'squat', setNumber = 1, weightLbs = null, onSetComplete } = options;

  const [isRecording, setIsRecording] = useState(false);
  const [repState, setRepState] = useState<RepState>({
    phase: 'idle',
    currentRep: 0,
    depthReached: false,
  });
  const [violations, setViolations] = useState<ReadonlyArray<FormViolation>>([]);
  const [skeletonViolations, setSkeletonViolations] = useState<ReadonlyArray<FormViolation>>([]);
  const [activeCues, setActiveCues] = useState<ActiveCue[]>([]);
  const [formScore, setFormScore] = useState(100);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [poseLocked, setPoseLocked] = useState(false);

  const repMachineRef = useRef(createRepStateMachine());
  const voiceDispatcherRef = useRef(createVoiceCueDispatcher(squatConfig));
  const voiceAgentRef = useRef(createVoiceAgent());
  const allViolationsRef = useRef<FormViolation[]>([]);
  const prevRepRef = useRef(0);
  const prevScoreRef = useRef(100);
  const prevTierRef = useRef<ScoreTier>('excellent');
  const voiceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cueIdRef = useRef(0);

  // Stable refs for values read inside stop() — avoids stale closures
  const formScoreRef = useRef(100);
  const repCountRef = useRef(0);

  // Timing and depth tracking
  const sessionStartMsRef = useRef<number | null>(null);
  const prevPhaseRef = useRef<RepPhase>('idle');
  const phaseTimestampsRef = useRef<PhaseTimestamps>({
    descendStart: null,
    bottomStart: null,
    ascendStart: null,
  });
  const repTimingsRef = useRef<RepTiming[]>([]);
  const depthReadingsRef = useRef<number[]>([]);

  // Store onSetComplete in a ref so stop()'s useCallback deps don't include it
  const onSetCompleteRef = useRef(onSetComplete);
  useEffect(() => { onSetCompleteRef.current = onSetComplete; }, [onSetComplete]);

  useEffect(() => {
    setPoseLocked(poseFrame !== null);
  }, [poseFrame]);

  // Single effect for both skeleton preview and recording analysis.
  // calculateJointAngles + analyzeSquat are called ONCE per frame regardless
  // of recording state — previously they were called twice during recording.
  useEffect(() => {
    if (!poseFrame) {
      setSkeletonViolations([]);
      return;
    }

    const angles = calculateJointAngles(poseFrame);
    if (!angles) return;

    const previewRepState = repMachineRef.current.getState();
    const previewViolations = analyzeSquat(angles, previewRepState, squatConfig, poseFrame.timestampMs);
    setSkeletonViolations(previewViolations);

    if (!isRecording) return;

    // --- Recording path (reuses angles + previewRepState from above) ---

    const newRepState = repMachineRef.current.update(angles);
    const newViolations = analyzeSquat(angles, newRepState, squatConfig, poseFrame.timestampMs);

    setRepState(newRepState);
    setViolations(newViolations);

    // Phase transition tracking: tempo + avg depth
    const ts = poseFrame.timestampMs;
    const prevPhase = prevPhaseRef.current;
    const newPhase = newRepState.phase;

    if (newPhase !== prevPhase) {
      if (newPhase === 'descending') {
        phaseTimestampsRef.current.descendStart = ts;
      } else if (newPhase === 'bottom') {
        phaseTimestampsRef.current.bottomStart = ts;
        const avgKnee = (angles.kneeAngleLeft + angles.kneeAngleRight) / 2;
        depthReadingsRef.current.push(avgKnee);
      } else if (newPhase === 'ascending') {
        phaseTimestampsRef.current.ascendStart = ts;
      } else if (newPhase === 'top') {
        const { descendStart, bottomStart, ascendStart } = phaseTimestampsRef.current;
        if (descendStart !== null && bottomStart !== null && ascendStart !== null) {
          repTimingsRef.current.push({
            eccentricMs: bottomStart - descendStart,
            pauseMs: ascendStart - bottomStart,
            concentricMs: ts - ascendStart,
          });
        }
        phaseTimestampsRef.current = { descendStart: null, bottomStart: null, ascendStart: null };
      }
      prevPhaseRef.current = newPhase;
    }

    const repCompleted = newRepState.currentRep > prevRepRef.current;

    if (repCompleted) {
      prevRepRef.current = newRepState.currentRep;
      repCountRef.current = newRepState.currentRep;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => null);
    }

    // Layer 1: instant pre-cached voice cues
    if (newViolations.length > 0) {
      for (const v of newViolations) allViolationsRef.current.push(v);

      const spoke = voiceDispatcherRef.current.dispatch(newViolations, poseFrame.timestampMs);

      if (spoke) {
        setIsVoiceActive(true);
        if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current);
        voiceTimeoutRef.current = setTimeout(() => setIsVoiceActive(false), 1500);
      }

      const newCues: ActiveCue[] = newViolations.map((v) => ({
        id: String(++cueIdRef.current),
        kind: v.kind,
        text: SQUAT_RULES_BY_KIND.get(v.kind)?.cue ?? v.kind,
      }));

      setActiveCues((prev) => [...newCues, ...prev].slice(0, 2));
    }

    // Layer 2: form score — recalculate only on rep completion or tier change
    // (not on every frame) to keep O(n) work proportional to rep count, not fps
    if (newRepState.currentRep > 0 && repCompleted) {
      const score = calculateFormScore(allViolationsRef.current, newRepState.currentRep);
      setFormScore(score);
      formScoreRef.current = score;

      const newTier = toScoreTier(score);
      const tierChanged = newTier !== prevTierRef.current;

      const snapshot = buildCoachingSnapshot(
        newViolations,
        score,
        newRepState,
        prevScoreRef.current,
      );
      voiceAgentRef.current.observe(snapshot);

      if (tierChanged) prevTierRef.current = newTier;
      prevScoreRef.current = score;
    }
  }, [poseFrame, isRecording]);

  const start = useCallback(() => {
    repMachineRef.current.reset();
    allViolationsRef.current = [];
    repTimingsRef.current = [];
    depthReadingsRef.current = [];
    prevRepRef.current = 0;
    repCountRef.current = 0;
    prevScoreRef.current = 100;
    prevTierRef.current = 'excellent';
    prevPhaseRef.current = 'idle';
    phaseTimestampsRef.current = { descendStart: null, bottomStart: null, ascendStart: null };
    sessionStartMsRef.current = Date.now();
    formScoreRef.current = 100;

    void initAudioSession();
    voiceDispatcherRef.current.prime();

    setIsRecording(true);
    setRepState({ phase: 'idle', currentRep: 0, depthReached: false });
    setViolations([]);
    setActiveCues([]);
    setFormScore(100);
    setIsVoiceActive(false);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => null);
  }, []);

  const stop = useCallback(() => {
    voiceDispatcherRef.current.stop();
    voiceAgentRef.current.stop();
    setIsRecording(false);
    setActiveCues([]);
    setIsVoiceActive(false);

    const durationMs = sessionStartMsRef.current !== null
      ? Date.now() - sessionStartMsRef.current
      : 0;

    const depths = depthReadingsRef.current;
    const avgDepthDeg = depths.length > 0
      ? depths.reduce((a, b) => a + b, 0) / depths.length
      : null;

    const summary: PostSetSummary = {
      exerciseId,
      exerciseLabel: EXERCISE_LABELS[exerciseId] ?? 'Squat',
      setNumber,
      weightLbs,
      formScore: formScoreRef.current,
      repCount: repCountRef.current,
      durationMs,
      allViolations: [...allViolationsRef.current],
      avgDepthDeg,
      repTimings: [...repTimingsRef.current],
      headline: scoreHeadline(formScoreRef.current),
    };

    onSetCompleteRef.current?.(summary);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => null);
  }, [exerciseId, setNumber, weightLbs]);

  const dismissCue = useCallback((id: string) => {
    setActiveCues((prev) => prev.filter((c) => c.id !== id));
  }, []);

  useEffect(() => {
    if (!isRecording) setActiveCues([]);
  }, [isRecording]);

  return {
    isRecording,
    repCount: repState.currentRep,
    violations,
    skeletonViolations,
    activeCues,
    formScore,
    isVoiceActive,
    poseLocked,
    start,
    stop,
    dismissCue,
  };
}

export { EXERCISE_LABELS };
