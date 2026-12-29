# Architecture & Native Build Plan

## Design Principles
1. **Decoupled Headless Engine (`src/engine/`)**: Pure deterministic state transitions driven by fixed-timestep ticks and input frames so replays, puzzle validators, and bots share identical physics.
2. **Chess.com-Style Telemetry (`src/trainer/`)**: Every placement records board hash, piece, rotation state, finesse delta, B2B state, and attack value.
3. **Non-Destructive Repo**: Leaves `u Tetris clean` untouched; all new work lives in `sixtoast/tetrochess`.

## Web-to-Native Path
- **Web / PWA:** Static bundle in `web/` (ready to upgrade to Vite + TypeScript) deployable to Vercel.
- **Native Wrapper:** `capacitor.config.json` points `webDir` to `web` (or `dist` after bundling) for Android/iOS builds via Capacitor CLI.
- **Input Parity:** Keyboard (`DAS`/`ARR` frame-accurate), gamepad mapping, and touch controls (tap/swipe/on-screen buttons) for mobile practice.
