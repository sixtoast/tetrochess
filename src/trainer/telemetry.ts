export interface SessionTelemetry {
  piecesPlaced: number;
  linesCleared: number;
  attackSent: number;
  elapsedSeconds: number;
  finesseFaults: number;
  b2bChains: number;
}

export interface ComputedStats {
  pps: number;
  apm: number;
  finesseAccuracyPct: number;
  accuracyRating: number; // Chess.com-style 0-100 estimate
}

export function computeTelemetry(session: SessionTelemetry): ComputedStats {
  const minutes = Math.max(session.elapsedSeconds / 60, 1 / 600);
  const seconds = Math.max(session.elapsedSeconds, 0.1);
  const pps = Number((session.piecesPlaced / seconds).toFixed(2));
  const apm = Math.round(session.attackSent / minutes);
  const totalInputs = Math.max(session.piecesPlaced, 1);
  const finesseAccuracyPct = Number(
    Math.max(0, Math.min(100, ((totalInputs - session.finesseFaults) / totalInputs) * 100)).toFixed(1)
  );
  const accuracyRating = Math.round(
    Math.max(0, Math.min(100, finesseAccuracyPct * 0.7 + Math.min(session.b2bChains * 4, 30)))
  );
  return { pps, apm, finesseAccuracyPct, accuracyRating };
}
