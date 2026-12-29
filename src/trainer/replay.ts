export interface PlacementRecord {
  index: number;
  piece: string;
  x: number;
  y: number;
  rot: number;
  linesCleared: number;
  tSpin: boolean;
  finesseFault: boolean;
  timestampMs: number;
}

export interface ReplaySession {
  version: 1;
  mode: string;
  startedAt: string;
  durationMs: number;
  placements: PlacementRecord[];
}

export class ReplayRecorder {
  private records: PlacementRecord[] = [];
  private startMs = performance.now();

  reset(): void {
    this.records = [];
    this.startMs = performance.now();
  }

  record(entry: Omit<PlacementRecord, 'index' | 'timestampMs'>): void {
    this.records.push({
      ...entry,
      index: this.records.length,
      timestampMs: Math.round(performance.now() - this.startMs),
    });
  }

  toJSON(mode: string): ReplaySession {
    return {
      version: 1,
      mode,
      startedAt: new Date().toISOString(),
      durationMs: this.records.at(-1)?.timestampMs ?? 0,
      placements: [...this.records],
    };
  }
}

export function findBlunders(session: ReplaySession): PlacementRecord[] {
  return session.placements.filter((p) => p.finesseFault || (p.tSpin && p.linesCleared === 0));
}
