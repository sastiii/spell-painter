# Spell Painter (G0434)

A compact, single-screen 2D HTML5 Canvas platformer. Draw spell strokes to conjure temporary rune platforms and guide your character to the glowing portal across five escalating trials.

## Run
Open `index.html` in a modern browser. No build tools or external dependencies are required.

For local serving, run:
```bash
python -m http.server 8000
```
(or `python3 -m http.server 8000`) from this directory and visit `http://localhost:8000`.

## Controls
- **Move**: `A` / `D` or Left / Right arrow keys
- **Jump**: `W`, Up arrow, or `Space`
- **Draw rune**: Click or touch and drag across the playfield
- **Clear rune**: Removes active player-drawn rune platforms
- **Restart / Sound**: Buttons in the control bar and header

## Features
- Five handcrafted stages with unique platform layouts, hazards, time limits, and rune budgets:
  1. **First strokes** — Introduces rune drawing and basic gaps
  2. **Shifting script** — Adds hazards and moving platforms
  3. **Vanishing bridge** — Introduces timed bridge platforms that fade away
  4. **Shifting chambers** — Combines moving platforms and patrolling hazards
  5. **Master spell trial** — Combines moving platforms, patrolling hazards, and vanishing bridges
- Temporary player-drawn platforms, one-way platform landing, and jump physics
- Live HUD (stage, timer, score, remaining runes), Web Audio sound toggle, and win/lose progression overlays
- Responsive desktop and touch-ready layout with keyboard accessibility

## Development history
The repository contains 10 phases with 3 commits per phase (30 commits total). See [docs/PHASES.md](docs/PHASES.md) and [docs/commit-log.md](docs/commit-log.md).
