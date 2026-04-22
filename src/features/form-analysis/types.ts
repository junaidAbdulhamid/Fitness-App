export interface JointAngles {
  readonly kneeAngleLeft: number;
  readonly kneeAngleRight: number;
  readonly hipAngleLeft: number;
  readonly hipAngleRight: number;
  readonly trunkLeanDeg: number;
  readonly kneeValgusLeft: number;
  readonly kneeValgusRight: number;
  readonly depthRatio: number;
}

export type ViolationKind = 'kneesCaving' | 'insufficientDepth' | 'forwardLean';

export type RepPhase = 'idle' | 'descending' | 'bottom' | 'ascending' | 'top';

export interface FormViolation {
  readonly kind: ViolationKind;
  readonly severity: number;
  readonly phase: RepPhase;
  readonly detectedAtMs: number;
}

export interface RepState {
  readonly phase: RepPhase;
  readonly currentRep: number;
  readonly depthReached: boolean;
}
