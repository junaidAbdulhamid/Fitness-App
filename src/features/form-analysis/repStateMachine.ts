import { JointAngles, RepPhase, RepState } from './types';

// Squat bottom: avg knee angle < 100°; top: avg knee angle > 160°
const BOTTOM_THRESHOLD_DEG = 100;
const TOP_THRESHOLD_DEG = 160;
const DEPTH_RATIO_THRESHOLD = 0.8;

export function createRepStateMachine() {
  let state: RepState = { phase: 'idle', currentRep: 0, depthReached: false };

  return {
    getState: (): RepState => state,
    update: (angles: JointAngles): RepState => {
      const avgKneeAngle = (angles.kneeAngleLeft + angles.kneeAngleRight) / 2;
      const { phase, currentRep, depthReached } = state;

      if (phase === 'idle' || phase === 'top') {
        if (avgKneeAngle < TOP_THRESHOLD_DEG) {
          state = { phase: 'descending', currentRep, depthReached: false };
        }
      } else if (phase === 'descending') {
        if (avgKneeAngle < BOTTOM_THRESHOLD_DEG) {
          const depth = angles.depthRatio >= DEPTH_RATIO_THRESHOLD;
          state = { phase: 'bottom', currentRep, depthReached: depth };
        }
      } else if (phase === 'bottom') {
        if (avgKneeAngle > BOTTOM_THRESHOLD_DEG) {
          state = { phase: 'ascending', currentRep, depthReached };
        }
      } else if (phase === 'ascending') {
        if (avgKneeAngle > TOP_THRESHOLD_DEG) {
          state = { phase: 'top', currentRep: currentRep + 1, depthReached: false };
        }
      }

      return state;
    },
    reset: () => {
      state = { phase: 'idle', currentRep: 0, depthReached: false };
    },
  };
}
