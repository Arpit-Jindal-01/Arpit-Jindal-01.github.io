# Redesign Phase 3: visual cleanup (waiting for approval)

New: `src/components/work/studio/{catalog.ts, studio-art.ts, Studio.tsx, studio.module.css}`; `app/work/page.tsx` now renders `<Studio />`.
Old Factory/machines files are kept but no longer used (their drawings become the drawers' miniature blueprints in Phase 4).

- Room: back wall, floor (fewer, lighter boards), one column per side, one window (left wall) with its light on the floor, ceiling joists. Gone: machines, floor labels, callouts, wall blueprints, scraps, gantry/hook, 4 of 5 pipes, lever, second lamp, Machine Index.
- ① Project Engine: larger, centred, one 22-tooth gear, a gauge, a readable plate; the only object washed in colour at rest, with a warm glow behind it.
- ② Blueprint Cabinet: a plan chest in the right foreground, facing you: "Blueprint archive" rail, wide shallow drawers (number, title, pencil symbol, cup pull). Rendered from `workCatalog()`; `cabinetLayout(n)` keeps 4–8 drawers a page and pages beyond 8 (tabs appear on the rail). Hover/focus: the drawer slides out and takes colour. For now each drawer links straight to its case study (Phase 4 makes it open).
- ③ Inspection Bench: left foreground, empty, under one lamp whose light falls on it.
- Phone: message strip, engine close-up, then the cabinet as a panel of 8 stacked drawers (symbol, number, title, one-line description; 56 px+ targets).
- Drawer titles: "NFT Auction" is the short title for Midnight NFT Auction; "Copilot CLI", "TimeLock" likewise.
- Footsteps (site-wide): pace 0.15 s → 0.42 s a step (4–6 steps); each footstep sound is now fired by its own print's animation, so sound and print can't drift apart. Recorded samples and new music wait for download permission.

QA: work 53/53 (rewritten for the studio), matrix 156/156, rooms 128/128, doors 24/24; no console errors (the 404 is the suite's unknown-project check).
