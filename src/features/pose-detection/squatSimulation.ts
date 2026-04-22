import { PoseFrame, Landmark, LandmarkType } from './types';

type Positions = Partial<Record<LandmarkType, [number, number]>>;

// Normalized screen-space coords [x, y], portrait orientation
// x: 0=left edge, 1=right edge   y: 0=top, 1=bottom
const STANDING: Positions = {
  nose:            [0.50, 0.07],
  leftEar:         [0.43, 0.09],  rightEar:         [0.57, 0.09],
  leftShoulder:    [0.37, 0.20],  rightShoulder:    [0.63, 0.20],
  leftElbow:       [0.28, 0.32],  rightElbow:       [0.72, 0.32],
  leftWrist:       [0.25, 0.44],  rightWrist:       [0.75, 0.44],
  leftHip:         [0.40, 0.47],  rightHip:         [0.60, 0.47],
  leftKnee:        [0.38, 0.67],  rightKnee:        [0.62, 0.67],
  leftAnkle:       [0.37, 0.87],  rightAnkle:       [0.63, 0.87],
  leftHeel:        [0.36, 0.89],  rightHeel:        [0.64, 0.89],
  leftFootIndex:   [0.35, 0.92],  rightFootIndex:   [0.65, 0.92],
};

const SQUAT_BOTTOM: Positions = {
  nose:            [0.50, 0.13],
  leftEar:         [0.43, 0.15],  rightEar:         [0.57, 0.15],
  leftShoulder:    [0.33, 0.27],  rightShoulder:    [0.67, 0.27],
  leftElbow:       [0.24, 0.40],  rightElbow:       [0.76, 0.40],
  leftWrist:       [0.22, 0.52],  rightWrist:       [0.78, 0.52],
  leftHip:         [0.37, 0.58],  rightHip:         [0.63, 0.58],
  leftKnee:        [0.29, 0.70],  rightKnee:        [0.71, 0.70],
  leftAnkle:       [0.35, 0.86],  rightAnkle:       [0.65, 0.86],
  leftHeel:        [0.34, 0.88],  rightHeel:        [0.66, 0.88],
  leftFootIndex:   [0.32, 0.91],  rightFootIndex:   [0.68, 0.91],
};

// Knee-caving variant: knees collapse inward at bottom
const SQUAT_BOTTOM_CAVING: Positions = {
  ...SQUAT_BOTTOM,
  leftKnee:  [0.37, 0.70],
  rightKnee: [0.63, 0.70],
};

// Forward-lean variant: shoulders shift forward
const SQUAT_BOTTOM_LEAN: Positions = {
  ...SQUAT_BOTTOM,
  nose:         [0.50, 0.17],
  leftShoulder: [0.29, 0.30],  rightShoulder: [0.71, 0.30],
  leftElbow:    [0.20, 0.43],  rightElbow:    [0.80, 0.43],
  leftWrist:    [0.18, 0.55],  rightWrist:    [0.82, 0.55],
};

const ALL_TYPES: LandmarkType[] = [
  'nose', 'leftEyeInner', 'leftEye', 'leftEyeOuter',
  'rightEyeInner', 'rightEye', 'rightEyeOuter',
  'leftEar', 'rightEar', 'mouthLeft', 'mouthRight',
  'leftShoulder', 'rightShoulder',
  'leftElbow', 'rightElbow',
  'leftWrist', 'rightWrist',
  'leftPinky', 'rightPinky',
  'leftIndex', 'rightIndex',
  'leftThumb', 'rightThumb',
  'leftHip', 'rightHip',
  'leftKnee', 'rightKnee',
  'leftAnkle', 'rightAnkle',
  'leftHeel', 'rightHeel',
  'leftFootIndex', 'rightFootIndex',
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoses(a: Positions, b: Positions, t: number): Positions {
  const result: Positions = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<LandmarkType>;
  for (const key of keys) {
    const pa = a[key] ?? b[key] ?? [0.5, 0.5];
    const pb = b[key] ?? a[key] ?? [0.5, 0.5];
    result[key] = [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)];
  }
  return result;
}

export function generateSquatFrame(elapsedMs: number): PoseFrame {
  const REP_MS = 2800;
  const repProgress = (elapsedMs % REP_MS) / REP_MS;
  const depth = Math.max(0, Math.sin(repProgress * Math.PI));

  const repIndex = Math.floor(elapsedMs / REP_MS);
  const isCaving = repIndex % 4 === 2 && depth > 0.55;
  const isLeaning = repIndex % 4 === 3 && depth > 0.55;

  const targetBottom = isCaving
    ? SQUAT_BOTTOM_CAVING
    : isLeaning
    ? SQUAT_BOTTOM_LEAN
    : SQUAT_BOTTOM;

  const positions = lerpPoses(STANDING, targetBottom, depth);

  const landmarks: Landmark[] = ALL_TYPES.map((type) => {
    const [x, y] = positions[type] ?? [0.5, 0.5];
    return { type, x, y, z: 0, inFrameLikelihood: 0.97 };
  });

  return {
    timestampMs: elapsedMs,
    landmarks,
    imageWidth: 1,   // simulation uses screen-space [0,1]
    imageHeight: 1,
  };
}
