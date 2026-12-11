# Agent Reflex, Design Document

## Concept

Agent Reflex is a VALORANT style aim trainer that runs entirely in the browser.
A round lasts 30, 60, or 90 seconds. Targets pop up at random positions in an
arena and shrink until they vanish. The player clicks them to score. The
glowing gold center of each target is a headshot zone worth double points.
Consecutive hits build a combo multiplier up to x5. Clicking empty space counts
as a miss and resets the combo. Every 10 hits the game levels up: targets get
smaller, faster, and shorter lived.

A round ends with a results screen showing final score, targets hit, accuracy,
average reaction time in milliseconds, best combo, headshots, and a grade from
S to D. The personal best is saved in localStorage and shown on the start
screen. Play again and quit are one click away, so there is never a dead end.

## Why this concept

I chose an aim trainer over a last-hit trainer for three reasons.

1. It is instantly playable. No game knowledge is needed beyond "click the
   target". A judge can understand it in five seconds and finish a full round
   in one minute, which fits a demo video under three minutes with room to
   spare.
2. It is honestly measurable. Score, accuracy, reaction time, combo, and
   headshots are all real numbers produced by real play, not scripted values.
   The grading formula uses accuracy and reaction time together, so a high
   grade means genuinely good play.
3. It is tied to VALORANT, the Cloud9 home turf. Reaction training is what
   VALORANT players actually do between matches, and the red, dark navy, and
   gold visual language echoes the game without copying any asset. All art is
   original CSS, so there is no copyright risk.

## Why it fits Category 3 and the judging spirit

Category 3 is a mini game, so the entry is judged as a game: is it fun on the
first play, does it work, and can a stranger pick it up with no help. Agent
Reflex answers all three. The start screen teaches the rules in three short
cards. The game has a clear loop, rising difficulty, and a payoff screen. It
runs as a static site with no server, no API key, and no install step, so the
demo link just works. The JetBrains tool usage is documented honestly in the
tooling section below: the game code was verified with WebStorm code
inspection and a WebStorm formatter check, and the findings were acted on.

## Game systems

- Spawning: one target at a time on a difficulty based interval, random
  position inside the arena, never clipped by the edges.
- Shrinking: each target scales down over its lifetime, then escapes. An
  escaped target breaks the combo, which punishes slow aim without ending the
  round.
- Scoring: hit 100 points, headshot 200, plus 25 points per combo step above
  x1. Combo multiplier is 1 plus one step per 4 consecutive hits, capped at
  x5.
- Levels: every 10 hits, spawn interval, target lifetime, and target size all
  shrink by 7 percent. Difficulty compounds, so long rounds get tense.
- Feedback: floating point popups, a feedback line for level ups and headshots,
  a live HUD (score, time, combo, accuracy, level, hits), a time bar, and
  optional WebAudio bleeps with a mute toggle. No sound files are needed.
- Persistence: best score, accuracy, reaction time, and difficulty are saved
  in localStorage under the key `agentReflexBest`.

## Difficulty settings

- Rookie: large targets (86px), 1500 ms lifetime, 950 ms spawn interval.
- Agent: balanced (68px, 1150 ms, 780 ms). The default.
- Radiant: small targets (54px), 900 ms lifetime, 620 ms spawn interval.

## JetBrains tool usage

Tool: WebStorm 2026.3.1, build WS-263.8311.213, free non-commercial license,
downloaded from jetbrains.com, SHA-256 verified, installed in the build VM on
2026-12-12. This is the one JetBrains tool used for this entry.

What was actually done with it, all headless through the WebStorm command
line tools, on 2026-12-12:

1. Code inspection: `bin/inspect.sh` on the project folder with the Project
   Default profile. It completed with no errors and reported real findings,
   which were acted on: an unused local variable `startSize` in app.js was
   removed; the CSS rule `.target.shrinking` was dead because no code ever
   added the class, so the spawn code now adds the class and the transition
   actually applies; a grammar nit ("fan made" in the footer) was fixed to
   "fan-made". The remaining findings were reviewed and deliberately kept:
   `var` throughout (the code is intentionally ES5 style), a 0.5px
   letter-spacing (valid CSS), the `webkitAudioContext` fallback (a real
   prefixed API), and the local `$` helper flagged as a jQuery selector
   (no jQuery is used). The full inspection report is not shipped; the
   findings and decisions above are the complete record.
2. Formatter check: `bin/format.sh` in dry-run mode reported all three code
   files as needing reformatting. A trial run on copies showed the changes
   were purely cosmetic reflows (expanding one-line blocks, un-aligning the
   DIFFICULTY config table). They were not applied, because they add no
   value and make the config table harder to read. The project documents its
   style in `.editorconfig` (2 spaces, LF), which the formatter respected
   for indentation.

What was NOT used: JetBrains AI was not used for this project. No JetBrains
AI suggestion, completion, or chat was involved in writing, reviewing, or
testing the code. The game logic was written and tested with Node syntax
checks and Playwright browser playtests, listed under Testing below.

## How each submission requirement will be satisfied

- Uses at least one JetBrains tool: done. WebStorm 2026.3.1, documented
  honestly in the tooling section above. JetBrains AI was not used.
- Public repo plus open source license: done.
  https://github.com/mulaidariawal2405-svg/agent-reflex, public, MIT LICENSE
  at the repo root.
- Working demo link: done. https://mulaidariawal2405-svg.github.io/agent-reflex/
  served by GitHub Pages from the repo. There is no build step, so Pages
  serves index.html directly. Verified live on 2026-12-12: HTTP 200, served
  files byte-identical to the repo (SHA-256 checked), and the exact live
  bytes passed the full 16-check browser playtest.
- Description plus methodology write-up: expand this DESIGN.md into the
  Devpost project description, covering concept, mechanics, tooling, and
  testing.
- Demo video under 3 minutes: record one 60 second round plus the results
  screen, with a short voiceover or captions. Video is a separate task, not
  part of this prototype.
- All materials in English: all user facing text in the game, README, and
  DESIGN.md is already in English.

## Testing done for this prototype

- `node --check app.js` passes, no syntax errors.
- A Node DOM shim harness (`/tmp/test-game.js`, not shipped) drove the real
  app.js end to end: start screen, 3-2-1 countdown, target spawn, center
  headshot click scoring 200 points, empty arena click counting as a miss and
  dropping accuracy to 50 percent, timer ending the round, results screen with
  correct final score, accuracy, and headshot count, personal best saved to
  localStorage, play again starting a second round, and quit returning to the
  start screen. All 16 assertions passed.
- A script cross-checked all 34 element IDs referenced by app.js against
  index.html. None are missing.
- Real browser playtest, 2026-12-12, headless Chromium via Playwright
  (script `/tmp/playtest-agent-reflex.mjs`, not shipped): opened index.html,
  played a full 30 second Rookie round by clicking real targets, plus one
  deliberate miss. 16 of 16 checks passed, zero console errors: start screen,
  help modal open and close, game screen, miss drops accuracy, 35 target
  clicks, score 9600, results screen Grade S with 35 hits, 97 percent
  accuracy, 75-85 ms average reaction, combo x5, 35 headshots, personal best
  saved to localStorage, play again starts a fresh round, quit returns to the
  start screen with the best line. Screenshots in `screenshots/` (start,
  gameplay, results) were captured during this playtest. The playtest was
  re-run after the WebStorm inspection fixes and passed 16 of 16 again.
- Live demo verification, 2026-12-12: GitHub Pages build status "built", the
  live URL returns HTTP 200, and the served index.html, app.js, and style.css
  are byte-identical to the repo (SHA-256 compared). The exact live bytes
  were then served over local HTTP and passed the same 16-check browser
  playtest. Note: headless Chromium in this VM cannot open the live URL
  directly because the VM egress proxy refuses its CONNECT tunnel
  (ERR_TUNNEL_CONNECTION_FAILED); curl through the same proxy loads the
  site fine, so this is a VM limitation, not a site problem.
- WebStorm code inspection, 2026-12-12, see the tooling section above for
  the findings and fixes.
- Verified no em dash character appears in any shipped file, per the user
  writing rule.

## What remains before submission

1. Done: repo published to GitHub (public, MIT license) and GitHub Pages
   enabled. Live demo link verified on 2026-12-12.
2. Done: playtested on a real browser (headless Chromium, 16 of 16 checks,
   screenshots in `screenshots/`). Phone playtest not done yet: touch
   targets and arena size on small screens still need a real mobile check.
3. Record the demo video (under 3 minutes) and upload it.
4. Write the Devpost project description and methodology from this document.
5. Register on Devpost and submit before 12 Jan 2027 11:00 PT
   (13 Jan 2027 02:00 WIB). Do not leave submission to the last day.
6. Optional polish if time allows: a second game mode (flick shots with two
   targets, or a gridshot variant), a leaderboard via localStorage history,
   and a settings toggle for target count. Only add these if they are tested;
   cut anything that does not work.
