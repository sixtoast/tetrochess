import { PieceType, RotationState } from './constants';

export interface PlacementInput {
  piece: PieceType;
  targetCol: number;
  targetRotation: RotationState;
  actualKeypresses: number;
}

export interface FinesseEvaluation {
  optimalKeypresses: number;
  actualKeypresses: number;
  faults: number;
  isOptimal: boolean;
}

const COLUMN_MIN_TAPS: Record<number, number> = {
  0: 3, 1: 2, 2: 2, 3: 1, 4: 0, 5: 1, 6: 1, 7: 2, 8: 3, 9: 4,
};

export function evaluateFinesse(input: PlacementInput): FinesseEvaluation {
  const rotCost = input.targetRotation === 2 ? 2 : input.targetRotation === 0 ? 0 : 1;
  const colCost = COLUMN_MIN_TAPS[Math.max(0, Math.min(9, input.targetCol))] ?? 0;
  const optimalKeypresses = rotCost + colCost + 1; // +1 hard drop
  const faults = Math.max(0, input.actualKeypresses - optimalKeypresses);
  return {
    optimalKeypresses,
    actualKeypresses: input.actualKeypresses,
    faults,
    isOptimal: faults === 0,
  };
}
