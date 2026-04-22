import { FormViolation } from '../form-analysis/types';

const VIOLATION_PENALTIES: Record<string, number> = {
  kneesCaving: 15,
  insufficientDepth: 20,
  forwardLean: 10,
};

export function calculateFormScore(
  violations: ReadonlyArray<FormViolation>,
  totalReps: number,
): number {
  if (totalReps === 0) return 0;

  let totalPenalty = 0;
  for (const v of violations) {
    const basePenalty = VIOLATION_PENALTIES[v.kind] ?? 10;
    totalPenalty += basePenalty * v.severity;
  }

  const penaltyPerRep = totalPenalty / totalReps;
  return Math.max(0, Math.round(100 - penaltyPerRep));
}
