import { ExerciseConfig } from '../exerciseConfig';

export const squatConfig: ExerciseConfig = {
  id: 'squat',
  displayName: 'Squat',
  requiredLandmarks: [
    'leftHip', 'rightHip',
    'leftKnee', 'rightKnee',
    'leftAnkle', 'rightAnkle',
    'leftShoulder', 'rightShoulder',
  ],
  rules: [
    {
      kind: 'kneesCaving',
      threshold: 0.03,
      cue: 'Push your knees out',
      cooldownMs: 3000,
    },
    {
      kind: 'insufficientDepth',
      threshold: 0.7,
      cue: 'Go deeper',
      cooldownMs: 3000,
    },
    {
      kind: 'forwardLean',
      threshold: 35,
      cue: 'Keep your chest up',
      cooldownMs: 3000,
    },
  ],
};
