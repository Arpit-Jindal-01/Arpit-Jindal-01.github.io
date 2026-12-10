# Work room upgrade: Spotlight, Project Transfer, Project Incubator

## Phase 1: audit (what exists today)

| Thing | Where | How it works now |
|---|---|---|
| Drawers | `studio/Studio.tsx` (`ul[data-cabinet]`), art in `studio-art.ts` (`drawerBox`, `drawerArt`) | HTML buttons laid over the 1600×900 SVG at each drawer's box; the drawer art, wash and symbol are SVG groups keyed by `data-for`. `cabinetLayout(n)` pages them 8 at a time. |
| Project data | `studio/catalog.ts` → `workCatalog()` maps `data/projects.ts` | One `CatalogItem` per project, incl. `illustration` (symbol id), `number`, `category`, links. |
| Project Engine | `studio-art.ts` `engine`, `gear`, `GAUGE` | Static pencil SVG; the gear is a `<g data-gear>` rotated by a GSAP ticker (`speed` ref, 6°/s idle, 70°/s burst on open). Chimney/pot at (800, 174–216). |
| Lamp | `studio-art.ts` `LAMP` (385, 628), `lamp`, `lampBeam` | Drawn inside the bench layer, low over the bench, always "on" (a beam polygon). |
| Pipe | `studio-art.ts` `pipe` | One double-line curve, engine right side (990, 340) → cabinet top (1200, 336). Not a path anything can follow. |
| Blueprint on the bench | `Studio.tsx` `Blueprint`, `[data-sheet]` | Drawer click → sheet flies from the drawer rect to the bench (GSAP `fromTo`). Esc/"Put it back" closes. |
| Room navigation | `components/transitions/page-turn.ts` `turnOver()` then `router.push(...)` (see `SiteHeader`) | Page-turn sheet `#door-veil`; arriving rooms call `turnAway()`. |
| Case studies | `/work/[slug]` via `<Link>`; return focus via sessionStorage `c2-work-drawer` | |

## Plan

1. **Spotlight (Phase 2).** The lamp becomes its own SVG group hung from the ceiling (shade at y≈300, clear of engine and cabinet), off at rest. On a selection: it swings a few degrees and settles, the bulb lights, a faint cone and a warm pool fall on the sheet. The rest of the room is dimmed by one masked overlay (a radial-gradient mask with the pool cut out: cheap) and the hall + engine layers get a small static blur (`filter: blur()` on two SVG groups, no backdrop-filter). The cabinet is only dimmed, never blurred, so its labels stay readable.
2. **Pipe + token (Phase 3–5).** Replace the single curve with: engine outlet → pipe → a vertical riser down the cabinet's side face, with a short inlet at every drawer row. One SVG path per drawer row is computed from geometry (`transferPath(row)`), so it works for any project/page from data. The token is the project's own `illustration` symbol in a small brass capsule, moved along the path with GSAP's ticker + `SVGPathElement.getPointAtLength` (no new dependency; MotionPathPlugin not needed).
3. **Sequence + state machine.** `idle → drawer-selected → machine-activating → project-transferring → drawer-receiving → project-presented` (+ `incubator-open`, `case-study-open`). One GSAP timeline per selection; a new selection kills it and starts from the current state, so transfers never overlap. Skip: clicking anywhere / pressing Enter again / the "Skip" chip jumps to `project-presented`; after the first full run in a session the sequence plays short (~1 s); reduced motion presents immediately.
4. **Incubator (Phase 6).** The chimney becomes a small pot with steam, a thin pipe to a hanging tag "IN THE MAKING". Data: `upcoming.ts` (empty by default → "Something interesting is brewing."). Click: pot rattles, a note unfolds with the three lines and START A CONVERSATION → `turnOver().then(() => router.push("/contact"))`. Upcoming entries never appear in the archive; moving one there is a data change in `projects.ts`.
5. **Phone.** No pipe-to-drawer flight across a tiny picture: the drawer list stays; on tap the engine close-up runs a short version (gear spin + token drops down a short pipe stub into the opened drawer), then the blueprint opens in place with a lamp-glow edge.

## Phase 2: done (spotlight)
- Lamp is its own SVG group hung from the ceiling (`LAMP` in studio-art.ts), shade at y 300–336, between the window and the engine; off at rest (grey bulb, no cone, no pool).
- On opening a drawer: lamp swings −2.4° → 1.4° → 0 around its ceiling anchor (GSAP `svgOrigin`, ~1 s), then `data-lit` turns on: warm bulb + glow, faint cone, pool on the bench, warm light on the sheet; outside, one masked tint dims the room and the hall + engine layers get a 1.1 px blur. The cabinet is dimmed only, never blurred.
- Switching projects: the light goes off, the lamp swings, the light comes back on the new sheet. Esc / Put it back: off. Reduced motion: no swing, light on at once. Phones: no spotlight yet (Phase 5 adapts it).
- Sheet now `SHEET` = (112, 372, 560×368); on 900–1279 px screens it hides the status line and all but 2 tech pills.
- QA: work 62/62, matrix 156/156, no console errors. Screenshots in phase2/.

## Phases 3–4: done (pipe + transfer + full sequence), waiting for approval
- Pipe (`PIPE`, `pipeArt(rowsY)` in studio-art.ts): out of the engine's right side at y 392 → elbow → a riser beside the cabinet with a small valve and feed at each drawer row. Drawn from the current page's rows, so it serves any number of projects.
- Route (`transferRoute(drawerBox)`): one SVG path per selection, from the outlet to the drawer's symbol; the token moves along it with `getTotalLength`/`getPointAtLength` (no new dependency).
- Token: a brass capsule carrying the project's own symbol (`illustration` from the catalog).
- States on `[data-studio][data-phase]`: idle → drawer-selected → machine-activating (gear to 95°/s, gauge needle swings, the orange working lamp by the outlet pulses) → project-transferring (~1.5 s) → drawer-receiving (token sinks in, drawer opens fully) → project-presented (sheet rises from the drawer, lamp swings and lights).
- Edge cases: another drawer mid-transfer cancels and restarts; same drawer again or the Skip button jumps to the end; Esc cancels (or puts the project back); rapid clicks leave one token and one drawer; leaving the room kills the timeline; after the first transfer in a visit the sequence runs at double speed; reduced motion and phones skip the transfer.
- Coming back from a notebook restores the bench (project on it, lamp on, focus on its drawer).
- Selection is also shown by a bold, underlined drawer label (not colour alone); a polite live region says "Fetching … from the archive…" / "… is on the bench."
- QA: work 69/69, matrix 156/156, rooms 156/156, doors 24/24.

## Add-on: Back to workshop
- In a project notebook (/work/<slug>) the header's back button says "← Back to workshop" ("← Workshop" under 420 px) and returns to the Work room with that project back on the bench; the breadcrumb and the bottom link do the same. The logo still goes to the corridor. (`work/BackToWorkshop.tsx`, `ui/SiteHeader.tsx`, `work/CaseStudy.tsx`.)

## Phase 5: phones
- Tap a drawer: a short run (~1.5 s): the token drops down a pipe beside the drawer list and into the drawer, then the blueprint opens in place with warm light; other drawers step back. Reduced motion: opens at once.
- The blueprint says "Drawer 04" (drawer order) so it no longer clashes with the notebook's "No." numbering.

## Phase 6: the incubator
- The engine's chimney has a lid; three wisps of steam, an occasional lid lift, a breathing warm light. A thin pipe runs to a hanging tag: "IN THE MAKING / Something interesting is brewing. / Look inside →" (or "NEXT PROJECT" + its title once `studio/upcoming.ts` has an entry; it is empty, nothing invented).
- Tag or pot click: the lid jumps, steam thickens, a note unfolds: "Something new is taking shape." / "Maybe the next project could be yours." / "LET'S BUILD SOMETHING TOGETHER." / START A CONVERSATION → page turn into /contact (turnOver + router.push, the site's own room change). Esc or Close folds it, focus back on the tag.
- Opening it mid-transfer stops the transfer; a project on the bench stays. Upcoming work never appears in the archive; to publish one, add it to data/projects.ts and remove it from upcoming.ts.
- The banner moved up 28 units (and in front of the ceiling lines) to leave room for the steam.

## Phase 7: QA
- work 80/80, matrix 156/156 (its back-link check now also accepts "Back to the workshop" on notebook pages), rooms 159/159, doors 24/24, `qa/work-edge.mjs` 10/10 (1024 and 2560 sequences and note fit, leaving mid-transfer, keyboard-only incubator, reduced motion on a phone). No console errors.
- Fixed in this pass: at 1024 the tag's words and the note's Close button overflowed; the tag now drops its middle line and the note grows with its content; the sheet's kicker shows only "Drawer NN" on 900–1279 px.

## Add-on: Start a conversation → floor 04
- The incubator's START A CONVERSATION sets sessionStorage `c2-contact-goto` = "04". On arrival the Contact elevator rides to floor 04 by itself (the normal ride, or straight there with reduced motion), the paper's label reads "pick up the paper to contact me", a line under "floor 04 · conversations" says "From the workshop? You're in the right place: pick up the paper to contact me.", and focus goes to the paper (phones scroll to it). A plain visit to /contact still starts in the lobby.
- Contact files touched (additive): `rooms/contact/Elevator.tsx` (GOTO_KEY, `invited`, one mount effect), `elevator.module.css` (.invite, .bigPaper[data-invite]).
- QA: work 81/81, matrix 156/156, rooms 162/162, doors 24/24.
