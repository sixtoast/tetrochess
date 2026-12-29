import { ALL_PIECES, BOARD_COLS, BOARD_TOTAL_ROWS, PieceType, RotationState } from './constants';

export type Cell = PieceType | null;

export interface ActivePiece {
  type: PieceType;
  rotation: RotationState;
  x: number;
  y: number;
  lastKickIndex: number;
  lastActionWasRotate: boolean;
}

export interface ClearEvent {
  linesCleared: number;
  isTSpin: boolean;
  isTSpinMini: boolean;
  isBackToBack: boolean;
  isAllClear: boolean;
  combo: number;
  attackLines: number;
}

export class Bag7Randomizer {
  private queue: PieceType[] = [];

  constructor(private rng: () => number = Math.random) {
    this.refill();
    this.refill();
  }

  private refill(): void {
    const bag = [...ALL_PIECES];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    this.queue.push(...bag);
  }

  next(): PieceType {
    const piece = this.queue.shift()!;
    if (this.queue.length < 7) this.refill();
    return piece;
  }

  peek(count = 5): PieceType[] {
    while (this.queue.length < count) this.refill();
    return this.queue.slice(0, count);
  }
}

export function createEmptyBoard(): Cell[][] {
  return Array.from({ length: BOARD_TOTAL_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null)
  );
}

export function computeAttackLines(event: Omit<ClearEvent, 'attackLines'>): number {
  let attack = 0;
  if (event.isTSpin) {
    attack = event.isTSpinMini ? 0 : event.linesCleared * 2;
  } else if (event.linesCleared === 4) {
    attack = 4;
  } else if (event.linesCleared === 3) {
    attack = 2;
  } else if (event.linesCleared === 2) {
    attack = 1;
  }

  if (event.isBackToBack && (event.linesCleared === 4 || event.isTSpin)) {
    attack += 1;
  }
  if (event.combo > 0) {
    attack += Math.floor(Math.log2(event.combo + 1));
  }
  if (event.isAllClear) {
    attack += 10;
  }
  return attack;
}
