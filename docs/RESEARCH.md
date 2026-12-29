# TetroChess Research & Theory

## 1. Core Guideline & Modern Mechanics
- **Playfield:** 10 columns × 20 visible rows (22–40 total buffer rows for spawn/lockout).
- **Randomizer:** 7-bag generator (shuffles `{I, O, T, S, Z, J, L}` per bag to prevent extreme droughts).
- **Rotation System:** Super Rotation System (SRS) with standard JLSTZ and I-piece wall-kick tables, plus 180° kick support option for modern clients.
- **Hold & Ghost:** Single hold per piece until lock; ghost piece projection for sightlines.
- **T-Spin Detection:** 3-corner rule on the T bounding box plus kick/immobile verification (distinguishing T-Spin Mini, Single, Double, and Triple).
- **Scoring & Attack Concepts:** Back-to-Back (B2B) chains on Tetrises and T-Spins, combo scaling, all-clear / Perfect Clear (PC) bonuses, and garbage queue mechanics (cheese vs. clean garbage).

## 2. Handling & Input Physics
- **DAS (Delayed Auto Shift):** Delay before horizontal auto-repeat engages.
- **ARR (Auto Repeat Rate):** Interval between horizontal shifts while held (`0` for instant teleport stacking).
- **SDF (Soft Drop Factor):** Multiplier for downward travel speed.
- **Lock Delay & IRS/IHS:** Grounded lock timer with reset caps (anti-infinite-spin) and optional Initial Rotation/Hold buffering.

## 3. Modes & Benchmarks (TETR.IO-Inspired)
- **40-Line Sprint:** Pure speed, stacking consistency, and finesse efficiency.
- **Blitz:** Timed score/attack optimization under rising gravity.
- **Cheese / Downstack Race:** Clearing garbage layers cleanly without creating unsolvable wells.
- **Zen / Sandbox:** Zero-pressure experimentation with undo/state snapshots and custom board presets.

## 4. Openers & Mid-Game Systems
- **Openers (FOUR.lol / Hard Drop taxonomy):**
  - **TKI / C-Spin:** Fast early TSD with flat-top follow-up flexibility.
  - **DT Cannon:** TSD → B2B TST spike setup.
  - **PCO (Perfect Clear Opener):** High-percentage PC attempts with pivot lines.
  - **MKO / Hachispin / BT Cannon:** Bag-dependent PC loops and high-efficiency openers.
- **Mid-Game Stacking:**
  - **6-3 & 9-0 Stacking:** High-PPS sprint lanes; parity awareness on T placements.
  - **LST / ST Stacking:** Repeatable overhang structures for sustained TSD/TST flow.
  - **4-Wide (Side & Center):** Residual-based combo chains (mindful of modern vs. guideline combo tables).
- **Finesse:** Minimizing total DAS + tap + rotation inputs per placement to raise PPS without straining hands.

## 5. Reusable Ecosystem References
- **Hard Drop Wiki** (`harddrop.com/wiki`): SRS tables, 4-wide setups, guideline rules.
- **FOUR.lol** (`four.lol`): Practical openers, LST/ST stacking, T-spin/kick visual references.
- **blockfish** (`github.com/blockfish/blockfish`): Downstacking & bot evaluation concepts.
- **petelinmn/tetris-engine** (`github.com/petelinmn/tetris-engine`): Lightweight JS engine patterns.
- **alexdevero/react-tetris-ts** (`github.com/alexdevero/react-tetris-ts`): React + TypeScript layout conventions.
