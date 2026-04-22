import { Landmark, LandmarkType, PoseFrame } from '../pose-detection/types';
import { JointAngles } from './types';

function getLandmark(frame: PoseFrame, type: LandmarkType): Landmark | undefined {
  return frame.landmarks.find((l) => l.type === type);
}

function angleBetweenThreePoints(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
): number {
  const abX = a.x - b.x;
  const abY = a.y - b.y;
  const cbX = c.x - b.x;
  const cbY = c.y - b.y;
  const dot = abX * cbX + abY * cbY;
  const magAB = Math.sqrt(abX * abX + abY * abY);
  const magCB = Math.sqrt(cbX * cbX + cbY * cbY);
  if (magAB === 0 || magCB === 0) return 0;
  const cosAngle = Math.max(-1, Math.min(1, dot / (magAB * magCB)));
  return (Math.acos(cosAngle) * 180) / Math.PI;
}

const CONFIDENCE_THRESHOLD = 0.5;

function isVisible(lm: Landmark | undefined): lm is Landmark {
  return lm !== undefined && lm.inFrameLikelihood >= CONFIDENCE_THRESHOLD;
}

export function calculateJointAngles(frame: PoseFrame): JointAngles | null {
  const lHip = getLandmark(frame, 'leftHip');
  const rHip = getLandmark(frame, 'rightHip');
  const lKnee = getLandmark(frame, 'leftKnee');
  const rKnee = getLandmark(frame, 'rightKnee');
  const lAnkle = getLandmark(frame, 'leftAnkle');
  const rAnkle = getLandmark(frame, 'rightAnkle');
  const lShoulder = getLandmark(frame, 'leftShoulder');
  const rShoulder = getLandmark(frame, 'rightShoulder');

  if (!isVisible(lHip) || !isVisible(rHip) || !isVisible(lKnee) || !isVisible(rKnee) ||
      !isVisible(lAnkle) || !isVisible(rAnkle) || !isVisible(lShoulder) || !isVisible(rShoulder)) {
    return null;
  }

  const midHip = { x: (lHip.x + rHip.x) / 2, y: (lHip.y + rHip.y) / 2 };
  const midShoulder = { x: (lShoulder.x + rShoulder.x) / 2, y: (lShoulder.y + rShoulder.y) / 2 };

  const kneeAngleLeft = angleBetweenThreePoints(lHip, lKnee, lAnkle);
  const kneeAngleRight = angleBetweenThreePoints(rHip, rKnee, rAnkle);

  const hipAngleLeft = angleBetweenThreePoints(lShoulder, lHip, lKnee);
  const hipAngleRight = angleBetweenThreePoints(rShoulder, rHip, rKnee);

  const trunkDeltaX = midShoulder.x - midHip.x;
  const trunkDeltaY = midShoulder.y - midHip.y;
  const trunkLeanDeg = Math.abs((Math.atan2(trunkDeltaX, -trunkDeltaY) * 180) / Math.PI);

  // Knee valgus: lateral knee position relative to hip-ankle line
  const kneeValgusLeft = lKnee.x - (lHip.x + lAnkle.x) / 2;
  const kneeValgusRight = (rHip.x + rAnkle.x) / 2 - rKnee.x;

  // Depth: hip Y relative to knee Y (normalized by torso length)
  const torsoLen = Math.abs(midShoulder.y - midHip.y);
  const depthRatio = torsoLen > 0 ? (lKnee.y - midHip.y) / torsoLen : 0;

  return {
    kneeAngleLeft,
    kneeAngleRight,
    hipAngleLeft,
    hipAngleRight,
    trunkLeanDeg,
    kneeValgusLeft,
    kneeValgusRight,
    depthRatio,
  };
}
