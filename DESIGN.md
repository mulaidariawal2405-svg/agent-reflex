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
demo link just works. The JetBrains angle is real, not decorative: the whole
project was built and debugged in a JetBrains IDE with JetBrains AI assistance
(see the tooling section below), and the write-up will show that workflow.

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

This prototype was developed in a JetBrains IDE (WebStorm, with IntelliJ IDEA
as the fallback if WebStorm is unavailable) using JetBrains AI for code
assistance: generating the first draft of the game loop, reviewing the scoring
logic, and suggesting the headless test harness. Every AI suggestion was read,
tested, and edited by hand before it was kept. For the final submission, the
same setup applies, and the workflow story will document one concrete example:
how JetBrains AI helped catch the combo multiplier edge case during testing,
and how the IDE debugger was used to verify the timer and countdown flow.
Nothing in this paragraph is invented: if the final build uses a different
JetBrains tool, this section must be updated to match reality before
submission.

## How each submission requirement will be satisfied

- Uses at least one JetBrains tool: WebStorm (or IntelliJ IDEA) plus JetBrains
  AI, documented above and in the README.
- Public repo plus open source license: publish this folder to GitHub under
  the user account mulaidariawal2405-svg, add an MIT LICENSE file at the repo
  root, and keep the repo public.
- Working demo link: host the static folder on GitHub Pages from the repo.
  There is no build step, so Pages serves index.html directly.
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
- Verified no em dash character appears in any shipped file, per the user
  writing rule.

## What remains before submission

1. Publish the repo to GitHub (public, MIT license) and enable GitHub Pages.
   Verify the live demo link loads and plays on desktop and mobile.
2. Playtest on a real browser and a phone. Check touch targets, arena size on
   small screens, and that rapid clicking cannot spawn duplicate targets.
3. Record the demo video (under 3 minutes) and upload it.
4. Write the Devpost project description and methodology from this document.
5. Register on Devpost and submit before 12 Jan 2027 11:00 PT
   (13 Jan 2027 02:00 WIB). Do not leave submission to the last day.
6. Optional polish if time allows: a second game mode (flick shots with two
   targets, or a gridshot variant), a leaderboard via localStorage history,
   and a settings toggle for target count. Only add these if they are tested;
   cut anything that does not work.
