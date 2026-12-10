# Work room redesign: "the organised Invention Factory". Audit and plan (waiting for approval)

Wireframe: `plan-wireframe.png`. Current state: `../phase5/1440-rest.png`.

## 1. Audit: what is in the room now

| Object | Where it lives | Verdict |
|---|---|---|
| Hall: walls, floor boards, ceiling, perspective (VP 800,320) | `factory-art.ts` `hall` | **Keep** (thin the floor lines a little) |
| Windows + sunlight panes on the floor | `factory-art.ts` | **Keep** the right windows' light; the left wall becomes plain |
| 4 blueprint frames on the back wall, 2 scraps on the left wall | `blueprints`, `scraps` | **Remove** (the cabinet is the blueprint archive now) |
| Gantry, hook and chain | `gantry`, `hook` | **Remove** the hook/chain; keep a thin ceiling beam |
| 2 hanging lamps | `lamps` | **Keep 1**, over the inspection bench (lights the selected project) |
| Project Engine: body, 3 gears, gauge, stack, plate | `engine`, `GEARS`, `GAUGE` | **Simplify**: one large gear plus the gauge and plate, bigger and centred |
| 5 drive pipes across the floor | `PIPES` | **Remove 4**. One overhead pipe joins the engine to the cabinet |
| ACTIVATE ALL lever | `LEVER`, `activate()` | **Remove** (recommended). The engine runs when a drawer opens; see 3.4 |
| 5 installations + 3 bench prototypes (Phase 4–5) | `machines/*.tsx` | **Remove from the room**. Re-use their drawings small, as each drawer's miniature blueprint |
| Floor labels (8 tags + bench tag), handwritten callouts | `Factory.tsx` `.tag`, `.note` | **Remove** |
| Workbench | `bench` | **Simplify and move** to the left foreground: the inspection bench, nothing on it at rest |
| Banner "Ideas are easy…" | `.banner` | **Keep**: one strip above the engine, larger |
| Machine index list under the room | `MachineIndex.tsx` | **Remove** (the cabinet replaces it); eSim moves into the cabinet's footer |
| Phone stations | `Factory.tsx` `Stations` | **Replace** with the phone cabinet panel |
| Case study pages `/work/[slug]` | `app/work/[slug]` | **Restyle** as the engineering notebook (same URLs) |
| Reusable | `sketch.ts`, `draw.ts`, `kit.tsx`, watercolour filter, `cover()` transition, sound helpers, return-to-project logic | **Keep** |

## 2. Hierarchy and layout (desktop, same perspective)

1. **Project Engine**: the largest object, centred on the back wall, with one large gear and a soft lamp glow behind it. It is the only big shape in the middle of the room.
2. **Blueprint Cabinet**: in the right foreground, facing the viewer (not on the slanted wall) so every label is readable. It is about 60 % of the engine's visual weight. One pipe from the engine feeds it.
3. **Inspection Bench**: in the left foreground. Empty at rest; the selected blueprint slides onto it.
4. Secondary: window light, one lamp, the message strip. The middle of the floor stays empty.

## 3. The cabinet (data-driven)

- **Data:** one adapter, `workCatalog()`, maps `data/projects.ts` to the requested shape: id, title, shortDescription, category, illustration, technologies, overview, problem, solution, contribution, architecture, features, challenges, screenshots, githubUrl, liveUrl, featured. Nothing is invented. A missing field is simply not shown.
- **Layout by count:**
  - 1–3 projects: one column of tall drawers.
  - 4–8 projects: 2 columns × up to 4 rows.
  - More than 8: drawers are paged, 8 per page, with tabs "I · II · …" on the cabinet's top rail.
  - A category filter appears only above 16 projects.
  - The drawing of the cabinet stays the same size whatever the count.
- **Each drawer:**
  - A real `<button>` with number, short title, a small pencil symbol (book, campus, terminal, globe, clock…) and a pull handle as the "open me" cue.
  - Hover or focus: the drawer slides out about 8 px, it alone takes colour, and its one-line description appears on the label card.
  - Arrow keys move between drawers.
- **Click or Enter:**
  - The drawer opens and its miniature blueprint (the re-used machine drawing) lifts out and glides onto the bench.
  - The camera eases closer, the room dims to about 60 %, and the engine turns once.
  - The notebook unfolds beside the bench. Esc or "Back to workshop" closes it.
- **The lever (3.4):** I recommend removing it, so the cabinet is the only way to navigate. If you'd like to keep it, it gets one job: "Run the engine", a short purely decorative animation placed away from the cabinet.

## 4. Inspection: the engineering notebook

- `/work/[slug]` stays the shareable URL. The room becomes a shared `work/layout.tsx`, so it stays mounted while the notebook (the page) opens over it.
- Sections, in the same order for every project:
  - Overview
  - Problem
  - Solution
  - My contribution
  - Technologies
  - Architecture (small pencil flow)
  - Key features
  - Challenges & learnings
  - Screenshots, lazy-loaded
  - Links (only the verified GitHub and live links in the data)
- Layout: ruled paper, a margin line and handwritten section heads; body text in the site's sans at a readable size.
- "Back to workshop" is pinned at the top of the notebook. Back in the browser also works.
- Reduced motion: no glide or camera move. The notebook simply appears.

## 5. Phone

- The desktop room is not shrunk.
- A short engine close-up with the message strip sits on top. Below it is the cabinet as a stacked list of drawers (44 px+ tap targets).
- Tapping a drawer expands it in place: miniature blueprint, description and "Open the notebook →".
- The notebook opens as a full-screen sheet with "Back to workshop" pinned at the top.

## 6. Scalability QA (Phase 6)

- A test-only fixture of 10+ placeholder entries ("Sample project 09: placeholder text"), used only by `qa/work.mjs` through a query flag in dev. It is never shown on the live site and contains no invented project facts.

## 7. Sound (site-wide: `sound/sound.ts`, `corridor/footprints.ts`)

### Footsteps out of sync

- Prints and sounds are scheduled on two different clocks: GSAP on one, the Web Audio clock (plus output latency) on the other. The audio context may also only just be resuming.
- The gap between steps is 0.15 s, about 400 steps a minute. Nobody walks that fast, which is why the walk sounds artificial.
- **Fix:**
  - Use a real walking pace, about 0.5 s per step.
  - Schedule both prints and sounds from one start time, taken from the audio clock and allowing for `outputLatency`.
  - Begin the walk only once audio is running.

### Footsteps not real

- They are synthesised (a thump plus noise).
- **Fix:** use recorded CC0 footsteps on a wooden floor, 6–8 short one-shot samples, varied in pitch and level, under 300 KB in total, in `public/sound/`. This needs your OK to download.
- Candidate: Kenney "RPG Audio" (CC0; the page is tagged footstep/foley). Its file list and whether the steps are recorded can only be checked after downloading. If they aren't good, a CC0 wooden-floor set from another source instead. I'll name each file, its source and size before using it.

### Background music

The current music is a synthesised pad and music box. Options that suit the sketchbook world:

- **(a) Studio ambience, recommended:** quiet room tone, an occasional pencil scratch, a page turn, a slow wall-clock tick, faint rain on the window.
- **(b)** A slow felt-piano piece.
- **(c)** Both: (a) with a very quiet piano.

Each needs recorded CC0 files too: one loop of about 1 MB plus 4–6 one-shots.
