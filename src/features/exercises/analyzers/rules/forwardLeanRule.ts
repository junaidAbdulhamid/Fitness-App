import { JointAngles, FormViolation, RepPhase } from '../../../form-analysis/types';
import { RuleConfig } from '../../exerciseConfig';

export function evaluateForwardLean(
  angles: JointAngles,
  phase: RepPhase,
  config: RuleConfig,
  nowMs: number,
): FormViolation | null {
  if (phase !== 'descending' && phase !== 'bottom') return null;

  if (angles.trunkLeanDeg > config.threshold) {
    const severity = Math.min(1, (angles.trunkLeanDeg - config.threshold) / 20);
    return { kind: 'forwardLean', severity, phase, detectedAtMs: nowMs };
  }

  return null;
}
