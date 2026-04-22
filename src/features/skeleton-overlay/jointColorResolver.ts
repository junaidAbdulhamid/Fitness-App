import { LandmarkType } from '../pose-detection/types';
import { FormViolation, ViolationKind } from '../form-analysis/types';
import { colors } from '../../core/theme/colors';

const VIOLATION_JOINTS_ERROR: Record<ViolationKind, ReadonlyArray<LandmarkType>> = {
  kneesCaving: ['rightKnee', 'rightHip'],
  insufficientDepth: ['rightHip', 'rightKnee'],
  forwardLean: ['rightShoulder'],
};

const VIOLATION_JOINTS_WARN: Record<ViolationKind, ReadonlyArray<LandmarkType>> = {
  kneesCaving: ['leftKnee', 'leftHip'],
  insufficientDepth: ['leftHip', 'leftKnee'],
  forwardLean: ['leftShoulder'],
};

const COLOR_WARN = '#FFB800';

export function resolveJointColor(
  type: LandmarkType,
  violations: ReadonlyArray<FormViolation>,
): string {
  for (const v of violations) {
    if (VIOLATION_JOINTS_ERROR[v.kind].includes(type)) return colors.jointBad;
  }
  for (const v of violations) {
    if (VIOLATION_JOINTS_WARN[v.kind].includes(type)) return COLOR_WARN;
  }
  return colors.jointGood;
}
