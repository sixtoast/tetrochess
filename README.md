# TetroChess

A Chess.com-style Tetris trainer and practice suite built for **web-first deployment and native wrapping** (Capacitor / PWA), without touching `u Tetris clean`.

- **Repository:** `https://github.com/sixtoast/tetrochess`
- **Status:** Research documented, core SRS/7-bag/finesse engine scaffolded, web + trainer UI in place.

## Documentation

- [Research & Theory](docs/RESEARCH.md) — Guideline rules, SRS kicks, DAS/ARR/SDF, TETR.IO modes, openers, stacking, T-spins, 4-wide, and open-source references.
- [Architecture & Native Plan](docs/ARCHITECTURE.md) — Engine separation, replay/telemetry schema, and Capacitor Android/iOS + Vercel web build plan.
- [Practice Curriculum](docs/CURRICULUM.md) — Structured drills, puzzles, and rating/mastery progression.

## Project Structure

```text
tetrochess/
├── docs/
│   ├── RESEARCH.md
│   ├── ARCHITECTURE.md
│   └── CURRICULUM.md
├── src/
│   ├── engine/
│   │   ├── constants.ts      # SRS kicks, 7-bag, piece matrices, timing defaults
│   │   ├── tetrisEngine.ts   # Deterministic simulation, DAS/ARR, T-spin & B2B logic
│   │   └── finesse.ts        # Optimal keypress / finesse evaluation helpers
│   ├── data/
│   │   └── curriculum.ts     # Openers, T-spin puzzles, stacking & downstack drills
│   ├── trainer/
│   │   └── telemetry.ts      # PPS, APM, VS, finesse %, B2B, and puzzle grading
│   └── index.ts
├── web/
│   ├── index.html
│   └── app.js
└── capacitor.config.json
```

## Quick Start (Web Preview)

```bash
npx serve web
```
