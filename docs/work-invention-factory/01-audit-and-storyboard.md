# Work room → THE INVENTION FACTORY · Phase 1 (audit) + Phase 2 (storyboard)

Status: **waiting for Arpit's approval.** Nothing in `src/` has been changed yet.
Visual storyboard: `storyboard.png` (source `storyboard.html`) in this folder.
Screenshots of the current state: `now-*.png` in this folder.

---

## Phase 1 — Audit

### 1. Current architecture (what exists)

| Piece | Where | Keep / reuse / replace |
| --- | --- | --- |
| Corridor, six doors, door-open animation, walk-back on return (`RETURN_KEY`) | `components/corridor/*` | **Keep untouched.** The Work door already hands off through `#door-veil`. |
| Page-turn hand-off into every room (`turnAway`, `turnOver`, `cover`) | `components/transitions/page-turn.ts`, `rooms/RoomArrival.tsx` | **Reuse as is** (step 1 of the arrival). |
| Room frame (kicker, h1, note, intro) | `rooms/RoomShell.tsx` | Reuse for the heading/landmark; the factory scene goes in `children`. |
| Pencil line helpers (seeded, SSR-stable) | `corridor/sketch.ts` (`stroke`, `retrace`, `poly`, `ellipse`, `hatch`), `rooms/draw.ts` (`rect`, `scribble`, `wave`, `curve`) | **Reuse** for every machine. Seeded → no hydration drift. |
| Region watercolour reveal | `corridor/Corridor.tsx` (`#…-watercolour` filter, masked `RegionWash`), `corridor/colour.ts` (`PIGMENT.wood/sun/terracotta`) | **Reuse the same filter recipe + pigments**, as the Contact elevator did (`contact/elevator-art.ts`). |
| Illustrated room pattern: 1200×720 SVG + HTML laid over it, phone recomposition, reduced motion | `rooms/contact/Elevator.tsx` + `elevator-art.ts` | **Template** for the factory (art module + client component + CSS module). |
| Sounds (off by default, Web Audio, no files) | `sound/sound.ts`: `whir`, `clunk`, `tick`, `ding`, `step` | **Reuse** `clunk` (lever), `whir` (engine), `tick` (each machine waking). No new audio files. |
| Work gallery wall, living frames, step-into-frame zoom | `work/Gallery.tsx`, `WallLife.tsx`, `Frame.tsx`, `ProjectArt.tsx` | **Replaced** in the room by the factory. `WallLife`'s step-in → `cover()` → route hand-off is the model for "inspect a machine". |
| Case study page `/work/[slug]` (11 sections already present) | `work/CaseStudy.tsx`, `Showcase.tsx`, `ShotViewer.tsx`, `Device.tsx`, `case.module.css` | **Keep the route and data; restyle as the engineer's notebook** (Phase 6). Showcase/ShotViewer/Device stay (real screenshots, a11y dialog, tabs). |
| Data | `data/projects.ts` (8 projects), `otherWork` | Read-only for machines. Small, additive fields only if needed (e.g. machine id). |
| QA | `qa/work.mjs` (gallery-specific), `matrix.mjs`, `rooms.mjs`, `doors.mjs` | `work.mjs` will be **deliberately rewritten** for the factory; the case-study half of it stays. The other three must keep passing. |

Other facts that shape the design:
- The project is **not a git repository**. Before Phase 3 touches `src/`, I'll tar a snapshot of the Work files into `_snapshots/` (as was done for the colour-reveal upgrade) so the gallery can be restored exactly.
- The **Toolbox room is already a "workshop"** (pegboard + a man at a desk). The factory must not read as a second Toolbox: Toolbox = small, personal, a desk and tools; Factory = a tall industrial hall, a gantry crane, one big machine, pipes, blueprints. No pegboard, no desk figure.
- The Next.js here is 16.4.6 with breaking changes. No Next code is written in Phases 1–2; I'll read `node_modules/next/dist/docs/` (routing, `Link`, `PageProps`, prefetch) before Phase 3/6 code.
- Cursor: per Arpit's later instruction the pencil cursor is being removed site-wide by another session; the factory adds no cursor behaviour and does not touch `PencilCursor.tsx` or the eraser.

### 2. Project content — verified against sources

All five projects in the brief exist in `data/projects.ts`, each sourced from its README/résumé (checked again today where noted).

| Machine | Project (data slug) | What the machine may show — **verified** | Must NOT show |
| --- | --- | --- | --- |
| A · Language Machine | **Wordoo** (`wordoo`). "READLE — The Quest for the Lost Words" is the in-game title (`Wordoo/wordoo/GAME_DESIGN.md`, `PROJECT_ARCHITECTURE…md`). | Book, letters in **English + Hindi** (two language packs), reading/letter exercises as motifs (the games include Letter Archer, Word Builder, Spelling Hive — design doc), Milo the fox is Arpit's own drawing. **Six playable** mini-games (repo README: "Only 6 of the 11 games are fully playable"). Team of 3; Arpit: visual world (48 pieces), docs, co-built. | "11 games" as shipped; any diagnosis claim (it is explicitly *not* diagnostic); user numbers. |
| B · Connection Machine | **Sangam** (`sangam`) | Campus network for **verified @iiitnr.edu.in students only**; feed, dares, matchmaking, real-time chat (Socket.IO); web + Android (Capacitor shell). Buildings/people are **illustration**, labelled as such in alt text. | User counts, downloads, a drawing of the real campus presented as a map. |
| C · Command Machine | **Copilot CLI for Beginners** (`copilot-cli`) | Typed example is the **real one**: `count number of folders` → `find . -maxdepth 1 -type d \| wc -l`; flow describe → suggest → explain → decide/run; `helper.sh`; DEV article. Note: Copilot CLI is GitHub's tool; workflow/script/article are Arpit's. | Any other invented command/output. |
| D · Earth Machine | **PrithviNet** (`prithvinet`) | Role-based dashboards (4 roles), map-based regional view of indicators (e.g. SO₂, oxygen), citizen report routed to the regional team, charts + PDF export; Python backend with a **data simulator**; "Academic prototype". Stations are labelled **prototype/simulated data**. | Real sensor network, real readings, live deployment. |
| E · Time Machine | **TimeLock Predictions** (`timelock`) | Soroban (Rust) contract: answer + stake **sealed until unlock time** (≥ 1 h), YES/NO locked, admin resolves after unlock, proportional claims, 5% fee; 10/10 contract tests; **Stellar testnet**; Freighter wallet. | Live demo link (the Pages demo 404s → repo link only), mainnet, volumes. |

The notebook (case study) needs no new copy: every one of the brief's 11 items maps to an existing, sourced field — name/fullName, `intro` (overview), `problem` (+`context`), `solution`, `contribution`, `stack`, `architecture` (drawn as the system diagram), `features`, `challenges` + `takeaways`, `shots` (real screenshots; Wordoo shows its artwork), `links` (only verified ones: TrackZa/Sangam live, public repos, DEV article; RMS none). Where a field is thin (e.g. one challenge), it stays thin — **no padding**. Any gap gets a visible editable placeholder in data, never invented text.

### 3. Decisions needed from Arpit

1. **Three verified projects aren't in the brief: TrackZa (your flagship), RMS, Midnight NFT Auction.** Today all 8 hang on the wall and `/work/[slug]` exists for all 8.
   - **(Recommended) Bench prototypes:** keep them as three smaller devices on the workbench (a ticket printer/board for TrackZa, a till/ledger for RMS, a sealed ballot box for Midnight), clickable, same notebook. The five machines stay the stars.
   - Five machines only: the three keep their `/work/…` pages but have no place in the room.
2. **Case study location.** **(Recommended)** Inspect animation happens in the room, then hands off (like today's step-in) to `/work/[slug]`, restyled as the notebook with the machine drawn beside it. Keeps deep links, SEO, the back button and the existing case-study QA. "Back to workshop" returns you to the room with the camera on that machine. Alternative: an overlay inside `/work` only (no per-project URLs).
3. **Name on the machine:** "Wordoo" with "READLE" as the small in-game subtitle (recommended), or "READLE" first.

---

## Phase 2 — Storyboard and layout

### Story beats (desktop / tablet)

1. **Door → room (existing).** Work door opens, page-turn lifts (`turnAway`).
2. **Camera in (≈0.8 s).** The scene starts at scale 1.08 centred on the engine and eases back to the full hall — the "walking in" move.
3. **Workshop draws itself (≈1.6 s, overlaps).** Hall structure first (stroke-dashoffset pencil reveal, same feel as the corridor intro), then machines, then pipes. Gears begin a slow idle (one CSS rotation per ~20–40 s; paused off-screen/hidden tab).
4. **Blueprints + notes.** Blueprint sheets pin onto the back wall; a handwritten line writes on a banner above the engine: *"Ideas are easy. Making them work is the interesting part."* Small pencil labels next to each machine.
5. **Rest state.** Everything graphite except a warm light pool on the floor; tiny environmental motion (idle gears, a hanging hook swaying on the gantry, one drip of steam). Nothing loops loudly.

### Composition (see `storyboard.png`)

One SVG scene `1600×900`, one-point perspective (vanishing point ~ (800, 330)), HTML hit areas and labels laid over it, exactly like the Contact elevator.

- **Centre, back:** THE PROJECT ENGINE — tall boiler-cabinet, big flywheel + gear train, a pressure dial; five drive pipes/shafts fan out to the machines along the floor and ceiling. **ACTIVATE ALL** lever stands at its right foot.
- **Back wall:** blueprint wall (4 pinned sheets, technical scribbles) + the message banner. Kept sparse.
- **Left near:** A · Language Machine (giant open book on a lectern, letter hopper/sorter above it).
- **Left mid:** B · Connection Machine (raised table with miniature buildings, nodes, threads).
- **Right mid:** D · Earth Machine (globe on a stand, three sensor posts on the floor).
- **Right near:** E · Time Machine (tall clock case against the wall, exposed gears, sealed drawer).
- **Foreground:** the workbench across the bottom; C · Command Machine (vintage terminal + mechanical keyboard) sits on it; the three bench prototypes beside it if decision 1 = yes.
- **Ceiling:** gantry crane beam on a rail, pipes, two hanging lamps (warm light).
- Hierarchy: Engine > five machines > workbench > blueprint wall > pipes/gantry. Lots of empty paper between them.

### Interaction (every state, every input)

| State | Mouse | Keyboard | Touch |
| --- | --- | --- | --- |
| Wake a machine | hover | focus (Tab) | tap once |
| Inspect a machine | click | Enter | tap "Inspect machine →" (or second tap) |
| ACTIVATE ALL | click/drag the lever | Space/Enter on the lever button | tap the lever |
| Leave | "Back to corridor" (existing header) | same | same |

- **Wake** = only that machine's region washes colour (terracotta/sun/wood from `PIGMENT`, through the shared watercolour filter, graphite lines stay on top), its motion plays, and its handwritten name + tagline appear:
  A letters lift out of the hopper and settle into a word; B threads light node-to-node, tiny figures step; C types the real `count number of folders` prompt and prints `find . -maxdepth 1 -type d | wc -l`; D globe turns, sensor posts blink and colour; E hands sweep, gears turn, the lock indicator ticks.
- **Inspect (≈1 s):** the scene transform moves to the machine (GSAP), the rest fades under a paper veil, the machine does its "open" move (book opens and letters fly into a blueprint grid; campus unfolds flat into a diagram; terminal zooms to its screen; globe flattens into a system plan; clock face swings open) → `cover()` → `/work/[slug]` notebook. With reduced motion: no camera, straight to the notebook.
- **ACTIVATE ALL (≈4 s, once per press, interruptible):** lever down + `clunk` → engine spins up + `whir` → a pulse travels each pipe A→E, each machine wakes in turn (`tick`) → the whole hall warms for ~1 s → colour fades back to graphite. The lever springs back. Reduced motion: everything washes in at once with a fade, no spinning.

### Case study → engineer's notebook (Phase 6)

Two-page spread on desktop: left page = the machine drawing (open state) + system diagram drawn from `architecture`; right page = the 11 sections as ruled-paper sections with pencil section tabs, technical callouts in the margin, real screenshots in taped-in frames (existing `Showcase`). Body text stays in the current readable sans at the current size; handwriting only for labels/annotations. "← Back to workshop" pinned top-left. Phone: one page, the machine as a header drawing.

### Phone (390×844) — recomposed

Not a shrunk hall. A vertical factory: engine close-up with a big lever at the top; one main pipe runs down the page; each machine is a full-width station redrawn at phone proportions, hanging off the pipe, with its name, tagline and a clear "Inspect machine →" button. Stations wake when they reach the middle of the screen (as the living frames do now) or on tap. ACTIVATE ALL sends the pulse down the pipe and wakes them all. No hover needed anywhere; tap targets ≥ 44 px.

### 1024×768

Same scene, composed tighter (a second "tall" layout like the corridor's `wide/tall` split): side walls cropped, labels move under each machine.

### Accessibility & performance (built in from Phase 3)

- Every machine is a real link (`<a href="/work/slug">`) with a proper name; the lever is a `<button aria-pressed>`; a visually quiet "machine index" list in the HTML gives a linear, screen-reader-friendly order. One `h1`.
- `prefers-reduced-motion`: no camera moves, no idle spin, no draw-in; colour reveals fade.
- Idle animation is CSS transforms only, paused when the tab is hidden or the scene is off-screen; GSAP only for one-shot sequences. No WebGL/Three.js. SVG kept lean (seeded, SSR-rendered, hatch clipped like the corridor).

### Phase plan after approval

3. Workshop hall + Project Engine + lever (lever only animates itself), arrival sequence, phone top section. Snapshot Work files first. → **stop**
4. One complete machine end to end (proposal: **E · Time Machine** — strongest metaphor, one screenshot, simple) incl. wake, inspect hand-off, notebook stub. → **stop**
5. Remaining four machines (+ bench prototypes if chosen). 6. Notebook case studies + navigation. 7. ACTIVATE ALL. 8. Phone, a11y, perf, full QA.
