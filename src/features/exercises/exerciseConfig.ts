import { ViolationKind } from '../form-analysis/types';

export interface RuleConfig {
  readonly kind: ViolationKind;
  readonly threshold: number;
  readonly cue: string;
  readonly cooldownMs: number;
}

export interface ExerciseConfig {
  readonly id: string;
  readonly displayName: string;
  readonly rules: ReadonlyArray<RuleConfig>;
  readonly requiredLandmarks: ReadonlyArray<string>;
}
