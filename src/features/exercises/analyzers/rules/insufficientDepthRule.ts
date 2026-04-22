import { JointAngles, FormViolation, RepPhase } from '../../../form-analysis/types';
import { RuleConfig } from '../../exerciseConfig';

export function evaluateInsufficientDepth(
  angles: JointAngles,
  phase: RepPhase,
  config: RuleConfig,
  nowMs: number,
): FormViolation | null {
  if (phase !== 'bottom') return null;

  if (angles.depthRatio < config.threshold) {
    const severity = 1 - angles.depthRatio / config.threshold;
    return { kind: 'insufficientDepth', severity, phase, detectedAtMs: nowMs };
  }

  return null;
}
