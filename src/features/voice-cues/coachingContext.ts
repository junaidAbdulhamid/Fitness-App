import { FormViolation, RepState } from '../form-analysis/types';

export type ScoreTier = 'excellent' | 'good' | 'needsWork' | 'poor';
export type ScoreTrend = 'improving' | 'stable' | 'declining';

export interface CoachingSnapshot {
  readonly violations: ReadonlyArray<FormViolation>;
  readonly formScore: number;
  readonly repCount: number;
  readonly repPhase: RepState['phase'];
  readonly scoreTier: ScoreTier;
  readonly trend: ScoreTrend;
}

export function toScoreTier(score: number): ScoreTier {
  if (score >= 85) return 'excellent';
  if (score >= 65) return 'good';
  if (score >= 40) return 'needsWork';
  return 'poor';
}

function toTrend(current: number, prev: number): ScoreTrend {
  const delta = current - prev;
  if (delta > 5) return 'improving';
  if (delta < -5) return 'declining';
  return 'stable';
}

export function buildCoachingSnapshot(
  violations: ReadonlyArray<FormViolation>,
  formScore: number,
  repState: RepState,
  prevScore: number,
): CoachingSnapshot {
  return {
    violations,
    formScore,
    repCount: repState.currentRep,
    repPhase: repState.phase,
    scoreTier: toScoreTier(formScore),
    trend: toTrend(formScore, prevScore),
  };
}

export function buildPrompt(snapshot: CoachingSnapshot): { system: string; user: string } {
  const system =
    'You are a concise, encouraging fitness coach. Give one short coaching cue — max 14 words. ' +
    'Be specific to the data. Vary your phrasing. No openers like "Great job" or "Remember to". ' +
    'No markdown. Respond with the cue only.';

  const violationSummary = snapshot.violations.map((v) => ({
    kind: v.kind,
    severity: Math.round(v.severity * 100) / 100,
  }));

  const user = JSON.stringify({
    exercise: 'squat',
    repCount: snapshot.repCount,
    phase: snapshot.repPhase,
    formScore: snapshot.formScore,
    scoreTier: snapshot.scoreTier,
    trend: snapshot.trend,
    violations: violationSummary,
  });

  return { system, user };
}
