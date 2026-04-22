import { FormViolation } from '../form-analysis/types';

export interface RepTiming {
  readonly eccentricMs: number;    // top → bottom (lowering)
  readonly pauseMs: number;        // hold at bottom
  readonly concentricMs: number;   // bottom → top (driving up)
}

export interface ViolationBreakdown {
  readonly kind: string;
  readonly displayName: string;
  readonly repsAffected: number;
  readonly totalReps: number;
  readonly pointDeduction: number;
  readonly severity: 'high' | 'medium' | 'low';
}

export interface PostSetSummary {
  readonly exerciseId: string;
  readonly exerciseLabel: string;
  readonly setNumber: number;
  readonly weightLbs: number | null;
  readonly formScore: number;
  readonly repCount: number;
  readonly durationMs: number;
  readonly allViolations: ReadonlyArray<FormViolation>;
  readonly avgDepthDeg: number | null;
  readonly repTimings: ReadonlyArray<RepTiming>;
  readonly headline: string;
}
