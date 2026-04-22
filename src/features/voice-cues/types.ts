import { ViolationKind } from '../form-analysis/types';

export interface VoiceCue {
  readonly kind: ViolationKind;
  readonly text: string;
}
