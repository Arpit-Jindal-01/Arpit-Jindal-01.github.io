# Phase 3 — workshop hall + Project Engine (waiting for approval)

Decisions applied: TrackZa, RMS, Midnight = bench prototypes (Arpit, 9 Dec); case studies stay at /work/[slug] (Phase 6 restyle); "Wordoo" label.

Built (new files in src/components/work/factory/): factory-art.ts (seeded pencil drawing, 1600×900, one-point perspective),
Factory.tsx (arrival, idle gears, lever, hover colour), factory.module.css, machines.ts (8 machines → real slugs),
MachineIndex.tsx + index.module.css (inventory list = keyboard/screen-reader/phone route). src/app/work/page.tsx now renders them.
Old gallery files (Gallery, WallLife, Frame, ProjectArt, gallery.module.css) are no longer used but not deleted.
Backup of the pre-factory Work room: ../../../_snapshots/concept-02-work-room-before-factory-2026-12-09.tar.gz (+ .sha256).

- Arrival: page turn → view pulls back from the engine (scale 1.12 → 1) → hall, gantry, pipes, engine, bench, lever draw in → message writes on a paper strip hung from the gantry.
- Idle: gears turn slowly (GSAP ticker, only while on screen and tab visible); the crane hook sways.
- Hover/focus a machine's place: only its floor bay and its drive pipe take colour; its label turns terracotta.
- ACTIVATE ALL: lever thrown (clunk), engine spins up (whir), gauge rises, engine + blueprints wash in, a pulse runs down each pipe A→E (tick), winds down, lever springs back. Announced via a live region; aria-pressed while running.
- Machines are dashed chalk "bays" for now (Phases 4–5 build them); each already links to its case study.
- Phone: message strip above an engine close-up with the lever; floor bays hidden, the machine index is the way in.
- Reduced motion: no draw-in, camera, sway or gear spin; lever still works (colour fades in/out).

QA: qa/work.mjs rewritten for the factory (56/56), matrix 156/156, rooms 124/124, doors 24/24, no console errors (the one 404 line is the suite's deliberate unknown-project check), tsc clean.
Screenshots: phase3/*.png.
