export interface PracticeDrill {
  id: string;
  title: string;
  category: 'opener' | 't-spin' | 'stacking' | 'downstack' | 'finesse';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  summary: string;
  targetMetric: string;
}

export const CURRICULUM_DRILLS: PracticeDrill[] = [
  {
    id: 'flat-stack-100',
    title: '100-Piece Flat Stack',
    category: 'stacking',
    difficulty: 'beginner',
    summary: 'Keep stack height variance under 3 rows while maintaining hold discipline.',
    targetMetric: '0 top-outs, >= 90% finesse',
  },
  {
    id: 'tki-opener',
    title: 'TKI / C-Spin Opener Lab',
    category: 'opener',
    difficulty: 'intermediate',
    summary: 'Execute an opening TSD and transition cleanly into a flat mid-game stack.',
    targetMetric: 'TSD in first 2 bags + B2B intact',
  },
  {
    id: 'dt-cannon',
    title: 'DT Cannon Spike Drill',
    category: 'opener',
    difficulty: 'intermediate',
    summary: 'Build TSD -> B2B TST without breaking overhang parity.',
    targetMetric: '11+ base attack chain',
  },
  {
    id: 'lst-loop',
    title: 'LST Stacking Loop',
    category: 'stacking',
    difficulty: 'advanced',
    summary: 'Chain L/S overhangs and TSDs across 3+ bags.',
    targetMetric: '3+ consecutive TSDs',
  },
  {
    id: 'cheese-race',
    title: 'Cheese Downstack Race',
    category: 'downstack',
    difficulty: 'intermediate',
    summary: 'Clear 18 lines of mixed garbage with minimal extra height.',
    targetMetric: 'Sub-25s or <= 32 pieces',
  },
];
