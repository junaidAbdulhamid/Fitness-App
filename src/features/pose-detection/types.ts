export type LandmarkType =
  | 'nose' | 'leftEyeInner' | 'leftEye' | 'leftEyeOuter'
  | 'rightEyeInner' | 'rightEye' | 'rightEyeOuter'
  | 'leftEar' | 'rightEar' | 'mouthLeft' | 'mouthRight'
  | 'leftShoulder' | 'rightShoulder'
  | 'leftElbow' | 'rightElbow'
  | 'leftWrist' | 'rightWrist'
  | 'leftPinky' | 'rightPinky'
  | 'leftIndex' | 'rightIndex'
  | 'leftThumb' | 'rightThumb'
  | 'leftHip' | 'rightHip'
  | 'leftKnee' | 'rightKnee'
  | 'leftAnkle' | 'rightAnkle'
  | 'leftHeel' | 'rightHeel'
  | 'leftFootIndex' | 'rightFootIndex';

export interface Landmark {
  readonly type: LandmarkType;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly inFrameLikelihood: number;
}

export interface PoseFrame {
  readonly timestampMs: number;
  readonly landmarks: ReadonlyArray<Landmark>;
  readonly imageWidth: number;
  readonly imageHeight: number;
}
