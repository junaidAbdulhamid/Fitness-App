import { FormViolation } from '../form-analysis/types';
import { ViolationBreakdown } from './types';

const VIOLATION_PENALTIES: Record<string, number> = {
  kneesCaving: 15,
  insufficientDepth: 20,
  forwardLean: 10,
};

const VIOLATION_DISPLAY_NAMES: Record<string, string> = {
  kneesCaving: 'Knee valgus',
  insufficientDepth: 'Insufficient depth',
  forwardLean: 'Forward lean',
};

// Groups violations of the same kind that occur within 2s of each other
// into a single "rep event" to avoid double-counting the same rep.
function countAffectedReps(violations: FormViolation[]): number {
  if (violations.length === 0) return 0;
  const sorted = [...violations].sort((a, b) => a.detectedAtMs - b.detectedAtMs);
  let groups = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].detectedAtMs - sorted[i - 1].detectedAtMs > 2000) groups++;
  }
  return groups;
}

export function computeViolationBreakdown(
  violations: ReadonlyArray<FormViolation>,
  totalReps: number,
): ViolationBreakdown[] {
  if (totalReps === 0 || violations.length === 0) return [];

  const byKind = new Map<string, FormViolation[]>();
  for (const v of violations) {
    const arr = byKind.get(v.kind) ?? [];
    arr.push(v);
    byKind.set(v.kind, arr);
  }

  const result: ViolationBreakdown[] = [];
  for (const [kind, vs] of byKind) {
    const basePenalty = VIOLATION_PENALTIES[kind] ?? 10;
    const totalPenalty = vs.reduce((sum, v) => sum + basePenalty * v.severity, 0);
    const deduction = Math.round(totalPenalty / totalReps);
    const avgSeverity = vs.reduce((s, v) => s + v.severity, 0) / vs.length;

    result.push({
      kind,
      displayName: VIOLATION_DISPLAY_NAMES[kind] ?? kind,
      repsAffected: Math.min(countAffectedReps(vs), totalReps),
      totalReps,
      pointDeduction: deduction,
      severity: avgSeverity > 0.65 ? 'high' : avgSeverity > 0.35 ? 'medium' : 'low',
    });
  }

  return result.sort((a, b) => b.pointDeduction - a.pointDeduction);
}

export function scoreHeadline(score: number): string {
  if (score >= 90) return 'Textbook execution.';
  if (score >= 85) return 'Clean and controlled.';
  if (score >= 75) return 'Solid work.';
  if (score >= 65) return 'Good effort.';
  if (score >= 50) return 'Room to grow.';
  if (score >= 35) return 'Stay patient.';
  return 'Reset and rebuild.';
}

export function formatTempo(timings: ReadonlyArray<{ eccentricMs: number; pauseMs: number; concentricMs: number }>): string {
  if (timings.length === 0) return '—';
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const ecc = avg(timings.map((t) => t.eccentricMs)) / 1000;
  const pause = avg(timings.map((t) => t.pauseMs)) / 1000;
  const conc = avg(timings.map((t) => t.concentricMs)) / 1000;
  const fmt = (n: number) => n.toFixed(0);
  return `${fmt(ecc)}·${fmt(pause)}·${fmt(conc)}`;
}
