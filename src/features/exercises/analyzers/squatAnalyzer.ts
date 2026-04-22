import { JointAngles, FormViolation, RepState } from '../../form-analysis/types';
import { ExerciseConfig } from '../exerciseConfig';
import { evaluateKneesCaving } from './rules/kneesCavingRule';
import { evaluateInsufficientDepth } from './rules/insufficientDepthRule';
import { evaluateForwardLean } from './rules/forwardLeanRule';

export function analyzeSquat(
  angles: JointAngles,
  repState: RepState,
  config: ExerciseConfig,
  nowMs: number,
): ReadonlyArray<FormViolation> {
  const violations: FormViolation[] = [];

  for (const rule of config.rules) {
    let violation: FormViolation | null = null;

    if (rule.kind === 'kneesCaving') {
      violation = evaluateKneesCaving(angles, repState.phase, rule, nowMs);
    } else if (rule.kind === 'insufficientDepth') {
      violation = evaluateInsufficientDepth(angles, repState.phase, rule, nowMs);
    } else if (rule.kind === 'forwardLean') {
      violation = evaluateForwardLean(angles, repState.phase, rule, nowMs);
    }

    if (violation) violations.push(violation);
  }

  return violations;
}
