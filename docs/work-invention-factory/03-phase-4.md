# Phase 4 — E · The Time Machine (TimeLock Predictions), end to end (waiting for approval)

New: src/components/work/factory/machines/time-art.ts (drawing), machines/TimeMachine.tsx (SVG group, used in the hall and the phone station).
Changed: Factory.tsx (inspect sequence, notebook, return-to-machine, phone stations), factory.module.css, qa/work.mjs.

- The machine: a tall case clock against the right wall. Padlock in the face (answers sealed until unlock), gear train and pendulum behind a glazed trunk door, two chained drawers in the base (YES / NO, locked once staked), an "unlock" lamp.
- Hover / keyboard focus: only the clock takes colour (wood case, sunlit face, terracotta drawers, blinking lamp); hands sweep (hour hand at 1/12 speed), gears turn, pendulum swings; three handwritten callouts appear, taken from the verified project data:
  "answers & stakes sealed until the unlock time", "YES or NO: locked once staked", "Soroban · Stellar testnet". Leaving: it stops where it is.
- Inspect (click / Enter): camera walks up to the clock (≈1 s), the rest of the hall fades under paper, labels and lever hide; the face swings open on its hinge onto a small pencil diagram; an engineer's-notebook sheet unfolds beside it with the project name and tagline; the paper sheet covers the room and the existing case study turns in. Cmd/Ctrl/Shift-click still opens normally.
- Back from the case study (browser Back or the Work-room link): the room is there at once, already drawn, scrolled to the clock, which wakes for a moment.
- Phone: under the engine close-up, the clock has a station of its own (drawing + name, tagline, the three notes, a 44 px Inspect button). It wakes when it reaches the middle of the screen or on tap.
- Reduced motion: no hand/gear/pendulum motion, no camera walk-up: Inspect goes straight to the case study.
- The case study page itself is unchanged until Phase 6 (notebook restyle, "Back to workshop").

QA: work 66/66 (10 new Time Machine checks), matrix 156/156, rooms 124/124, doors 24/24; tsc clean; no console errors (the 404 line is the suite's deliberate unknown-project check).
