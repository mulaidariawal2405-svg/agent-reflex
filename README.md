# Agent Reflex

A VALORANT style aim trainer for the Cloud9 x JetBrains: Sky's The Limit
Hackathon 2026, Category 3 Mini Game. Built as a static site: HTML, CSS, and
vanilla JavaScript. No build step, no server, no API keys.

## What it is

Sixty seconds, one crosshair, and a field of shrinking targets. Click targets
before they vanish, hit the gold center for a headshot bonus, chain hits into
combos, and survive the speed ramp as you level up. Your results screen shows
score, accuracy, average reaction time, best combo, headshots, and a grade
from S to D. Your personal best is saved in your browser.

## How to play

1. Pick a difficulty (Rookie, Agent, or Radiant) and a round length
   (30, 60, or 90 seconds).
2. Press Start round and wait for the 3-2-1 countdown.
3. Click targets as they appear. The gold center is a headshot.
4. Do not click empty space: it counts as a miss and resets your combo.
5. Every 10 hits, targets get smaller and faster.
6. When the clock hits zero, check your grade and press Play again to beat it.

## Controls

- Mouse or touch: click or tap targets.
- Enter: start a round from the start screen.
- R: play again from the results screen.
- Esc: close the help dialog.
- Sound toggle: top right, on by default.

## Scoring

- Hit: 100 points.
- Headshot (gold center): 200 points.
- Combo bonus: plus 25 points per combo step above x1. The multiplier rises
  one step per 4 consecutive hits, capped at x5.
- Miss (clicking empty space): no points, combo resets to zero.
- Escaped target (not clicked in time): no points, combo resets to zero.
- Grade: S needs at least 20 hits, 90 percent accuracy, and 450 ms average
  reaction. A, B, C, and D step down from there.

## How to run locally

Open `index.html` in any modern browser, or serve the folder:

```bash
cd mini-game
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Files

- `index.html`: start screen, HUD, arena, results screen, help dialog.
- `style.css`: VALORANT inspired theme, responsive layout, target animations.
- `app.js`: game loop, spawning, scoring, levels, timer, results, localStorage
  best score.
- `DESIGN.md`: concept, judging fit, JetBrains tooling, testing, and what
  remains before submission.
- `.editorconfig`: code style used by the project (2 spaces, LF).
- `screenshots/`: start, gameplay, and results screenshots captured during
  the real browser playtest.

## JetBrains tooling

WebStorm 2026.3.1 (build WS-263.8311.213, free non-commercial license) was
used to verify this project on 2026-12-12: a headless code inspection of the
whole project with the Project Default profile, plus a formatter dry-run.
The inspection found an unused variable and a dead CSS rule, both fixed, and
a grammar nit, also fixed. The formatter changes were reviewed and not
applied because they were purely cosmetic reflows. JetBrains AI was not used.
See DESIGN.md for the full honest record.

## License

MIT. See LICENSE at the repo root.
