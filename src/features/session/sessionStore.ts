import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { castDraft } from 'immer';
import { PoseFrame } from '../pose-detection/types';
import { FormViolation, RepState } from '../form-analysis/types';

interface SessionState {
  isActive: boolean;
  currentPose: PoseFrame | null;
  repState: RepState;
  violations: ReadonlyArray<FormViolation>;
  allViolations: FormViolation[];
  exerciseId: string;
  startTimeMs: number | null;
}

interface SessionActions {
  startSession: (exerciseId: string) => void;
  endSession: () => void;
  updatePose: (frame: PoseFrame) => void;
  updateRepState: (state: RepState) => void;
  updateViolations: (violations: ReadonlyArray<FormViolation>) => void;
}

const initialRepState: RepState = { phase: 'idle', currentRep: 0, depthReached: false };

export const useSessionStore = create<SessionState & SessionActions>()(
  immer((set) => ({
    isActive: false,
    currentPose: null,
    repState: initialRepState,
    violations: [],
    allViolations: [],
    exerciseId: 'squat',
    startTimeMs: null,

    startSession: (exerciseId) =>
      set((s) => {
        s.isActive = true;
        s.exerciseId = exerciseId;
        s.startTimeMs = Date.now();
        s.repState = initialRepState;
        s.violations = [];
        s.allViolations = [];
        s.currentPose = null;
      }),

    endSession: () =>
      set((s) => {
        s.isActive = false;
      }),

    updatePose: (frame) =>
      set((s) => {
        s.currentPose = castDraft(frame);
      }),

    updateRepState: (repState) =>
      set((s) => {
        s.repState = repState;
      }),

    updateViolations: (violations) =>
      set((s) => {
        s.violations = castDraft(violations);
        s.allViolations.push(...castDraft([...violations]));
      }),
  })),
);
