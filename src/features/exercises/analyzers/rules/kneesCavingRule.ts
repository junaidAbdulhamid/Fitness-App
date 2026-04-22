import { JointAngles, FormViolation, RepPhase } from '../../../form-analysis/types';
import { RuleConfig } from '../../exerciseConfig';

export function evaluateKneesCaving(
  angles: JointAngles,
  phase: RepPhase,
  config: RuleConfig,
  nowMs: number,
): FormViolation | null {
  if (phase !== 'bottom' && phase !== 'descending') return null;

  const avgValgus = (angles.kneeValgusLeft + angles.kneeValgusRight) / 2;

  if (avgValgus > config.threshold) {
    const severity = Math.min(1, avgValgus / (config.threshold * 3));
    return { kind: 'kneesCaving', severity, phase, detectedAtMs: nowMs };
  }

  return null;
}
