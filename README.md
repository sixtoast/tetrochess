# TetroChess

A Chess.com-style Tetris trainer and practice suite built for **web-first deployment and native wrapping** (Capacitor / PWA), without touching `u Tetris clean`.

- **Repository:** `https://github.com/sixtoast/tetrochess`
- **Status:** Research documented, SRS/7-bag/finesse/replay modules in place, Vite + Capacitor + Vercel config ready, playable trainer in `web/`.

## Documentation

- [Research & Theory](docs/RESEARCH.md) — Guideline rules, SRS kicks, DAS/ARR/SDF, TETR.IO modes, openers, stacking, T-spins, 4-wide, and open-source references.
- [Architecture & Native Plan](docs/ARCHITECTURE.md) — Engine separation, replay/telemetry schema, and Capacitor Android/iOS + Vercel web build plan.
- [Practice Curriculum](docs/CURRICULUM.md) — Structured drills, puzzles, and rating/mastery progression.

## Quick Start

```bash
# Instant static preview (no install)
npx serve web

# Vite + Capacitor workflow
npm install
npm run dev
npm run build
npm run cap:sync
npm run cap:android
```
