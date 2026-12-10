# About → THE ROOM THAT REMEMBERS — Phase 1 audit + Phase 2 storyboard

Status: **waiting for Arpit's approval.** No `src/` file has been changed yet.
Files: `storyboard.png` (rendered from `storyboard.html`), `now-d1440.png`, `now-d1024.png`, `now-m390.png` (the room as it is today).

---

## Phase 1 — audit

### What the About room is today
- Route `src/app/about/page.tsx` → `RoomShell` (arrival page-turn, kicker "Room · right wall", title "About", note "A little about me", lede) → `Study`.
- `src/components/rooms/about/Study.tsx` (383 lines) + `study.module.css` (366 lines): one 1200×720 SVG study drawn with the shared pencil kit (`seeded`, `stroke`, `poly`, `ellipse`, `hatch` from `corridor/sketch.ts`; `rect`, `scribble`, `leaf`, `wave`, `curve` from `rooms/draw.ts`).
- 7 objects (photo, notebook, laptop, books, wall notes, plant, mug), each with its own line/shade/accent paths. Invisible `<button>` hot-zones over the drawing (`aria-hidden`, pointer only) + a row of chips (the keyboard/screen-reader route) + a sketched side panel (`#study-panel`, `aria-live`).
- Colour: picking an object fades a flat terracotta `accent` fill to 22 %. It does **not** use the corridor's watercolour wash (`data-region-wash` + `#…-watercolour` filter, `PIGMENT` in `corridor/colour.ts`) — the new room will.
- Motion: CSS `stroke-dashoffset` draw-in on load, staggered by `--i`; shade/scrawl fade. Reduced motion → drawn at once (checked by `qa/rooms.mjs`). No GSAP in this room yet.
- Phone: the same desktop drawing shrunk to 390 px wide (objects ~20 px tall — too small to tap), chips scroll sideways, panel below. This is the "just shrinks" problem the brief names.
- QA: `qa/rooms.mjs` has 9 About checks tied to the current markup (`#study-panel`, "Hi, I'm Arpit", portrait alt text, Notebook chip `aria-pressed`, laptop click, Off-the-clock facts, chips by keyboard, chip ≥ 44 px on phone, reduced motion). `qa/matrix.mjs` only loads `/about` with the others. These will be **deliberately rewritten** for the new room in Phase 8.
- Small existing glitch (not About-only, not mine to fix): the paper background tone changes at the first viewport height (visible as a band in `now-d1440.png` at y≈900). Listed as a follow-up.

### Verified content available (all from `src/data/personal.ts`, `projects.ts`, certificates)
| Use | Fact | Source |
|---|---|---|
| Intro | Full-stack developer, second-year CSE, IIIT Naya Raipur; builds end to end; Raipur, India | `profile` |
| Campus | B.Tech CSE, IIIT Naya Raipur, 2025 – 2029, CGPA 8.7 / 10; fundamentals DSA · OOP · DBMS | `education` |
| Campus | Technical Head, Money Matters Club (Sep 2026 –); Web Development Club member (Sep 2026) | `beyond`, `journey` |
| Builder | "What I like building" ×3, areas ×6, principles ×4, toolbox drawers | `building`, `areas`, `principles`, `drawers` |
| Builder | 8 projects with honest role + status (TrackZa *Live demo*, Sangam *Live download page*, RMS *In daily use*, Wordoo *Team project*, PrithviNet *Academic prototype*, Midnight *Prototype*, TimeLock *Stellar testnet*, Copilot CLI *Published article*) | `projects.ts` |
| Challenges | Jigyasa · Iris'26, IIM Indore, 16–18 Jan 2026, top 8 of 500+ (rank from résumé; certificate = participation) | `achievements` |
| Challenges | Digital India Talk Show · IndiaAI Impact Summit 2026, 29 Jan 2026, volunteer | `achievements` |
| Challenges | Rise In bootcamp technical bounty; graduation certificate 8 Feb 2026 | `achievements` |
| Challenges | HackBIOS 3.0 (2K26), SSTC Bhilai, 9–10 Oct 2026, team Kavach, 4th of 80 finalists (rank from résumé) | `achievements` |
| Challenges | Food Costa, first client, RMS built 1–13 Nov 2026, in daily use | `achievements` |
| Challenges | **SIGMOYD**, Oct – Dec 2025, *Product, Content & Design Intern* | résumé / `journey` |

**Correction to the brief:** the brief says "Product Management internship at Sigmoyd". The résumé (and the profile audit, item 36) says **Product, Content & Design Intern at SIGMOYD**. The room will use the résumé wording unless you tell me otherwise.

### Missing — will be clearly labelled editable placeholders (please fill in)
All in one new data block (`src/data/about-story.ts`), each marked `placeholder: true` and shown in the room as a dashed "Arpit to write" note, so nothing is invented:
1. **Ch01 — how it started.** 2–3 sentences in your words: what first made you curious about computers / building / drawing. (No childhood story will be written for you.)
2. **Ch01 — the handwritten note** on the desk: one line you'd write to yourself (optional; otherwise the note shows the brief's line "Every journey starts with curiosity").
3. **Ch02 — current semester** (I'd guess "Semester 3", Dec 2026 — please confirm) and keep CGPA 8.7 or update it.
4. **Ch02 — a campus moment** worth a milestone marker beyond "started 2025" and "joined clubs Sep 2026" (optional).
5. **Ch04 — lessons.** One honest line per challenge, e.g. what HackBIOS or Jigyasa taught you, and 1–3 "unfinished ideas" for the desk. Optional; if empty, those notes stay blank pages.
6. **Ch05 — what's next.** Current interests, areas you want to explore, and what you're looking for. The profile audit's "open to software engineering internships and roles" was never confirmed — confirm or rewrite.
7. **Portrait** (see decision B below).

---

## Phase 2 — storyboard (see `storyboard.png`)

### The room
One 1200×720 room seen straight on, drawn in the existing pencil kit: back wall, floor, a window on the left wall (the light source), a closed door on the right wall, a desk + chair in the centre, a small bookshelf right of the desk. Each chapter adds, swaps or removes objects inside that same frame; nothing else changes. Desktop keeps today's two-column frame (room left, sketched "chapter page" right), so the header, `RoomShell` and the page-turn arrival stay as they are.

### Opening (Phase 3)
The room is nearly empty (desk, chair, window, blank wall, 3 loose papers, empty shelf), warm light. The line *"A person is not built in a day. They're built by everything that happens along the way."* writes itself in Caveat on the blank wall (stroke reveal). ~1.2 s pause, the sentence lifts to a smaller note, and Chapter 01's objects draw themselves in stroke by stroke (GSAP timeline over `stroke-dashoffset`). Skippable by any click/key; skipped entirely with reduced motion.

### Five chapters (Phase 4) — same room, different state
| | Light | Objects that appear | Clickable → reveals |
|---|---|---|---|
| **01 The beginning** | low warm sun from the window, long beam, dust motes | stack of books + notebook, 2 early sketches pinned, handwritten note | note → intro (verified); notebook → "how it started" [placeholder]; sketches → you draw (Wordoo, verified) |
| **02 The campus** | cooler, higher sun, straighter shadows | framed IIIT Naya Raipur building *sketch* (generic, labelled "sketch", not a claimed likeness), a pencilled path climbing the wall with milestone pins, academic notes | frame → B.Tech CSE · 2025–29; notebook → CGPA + semester [editable]; notes → DSA/OOP/DBMS; pins → 2025 start, Sep 2026 clubs |
| **03 The builder** | evening desk-lamp glow added | laptop opens, code + architecture sketches unfold on the wall, small prototype models on the shelf | laptop → what I like building + areas; wall diagram → how I work (principles); each prototype → `/work/<slug>` with its honest status; shelf → Toolbox |
| **04 The challenges** | fullest, warm and busy | certificate frames on the wall, medal + small trophy on the shelf, hackathon notes, team-Kavach sketch, a pile of unfinished ideas | each frame → its verified line (rank source stated, as in Achievements); SIGMOYD → internship; ideas → lessons [placeholder] |
| **05 What's next** | the door swings open, light pours in from it; walls thin out | unfinished staircase into blank paper, sketches running off the edges, open notebook with blank pages | notebook → interests & ambitions [placeholder]; doorway → Contact. Final line: **THIS STORY IS STILL BEING WRITTEN.** |

Colour: everything stays graphite; an explored object takes the corridor's watercolour wash (same filter + `PIGMENT` wood/sun/terracotta) and **keeps** it for the visit, so the room visibly fills with colour the more you explore. Pencil lines sit above the colour.

### Signature interaction — the Living Timeline: "the paper roll" (Phase 5)
A long roll of drawing paper runs along the skirting under the desk, wound between two spools with a crank on the right. Chapter names and milestone pins are drawn on the paper. **Drag the paper, turn the crank, click a notch or a pin, or use ← →** — it snaps to the five notches and the room turns to that chapter: objects un-draw / draw in, the light polygon tweens, notes re-write, the chapter page turns. Pins (IIIT-NR, clubs, TimeLock, Sangam, TrackZa, SIGMOYD, Jigyasa, HackBIOS, Food Costa) jump to their chapter and open that object. Underneath it is a real `tablist` for keyboard and screen readers. Hint on first visit: *"drag the paper, or turn the crank →"*.
*Alternative if you prefer:* a rotating wall dial/wheel by the window (more striking, harder to use one-handed on a phone).

### Phone (390 × 844)
A **portrait** composition of the same room (own viewBox: wall stacked above desk, shelf tucked beside it), objects with ≥ 44 px tap halos, a bottom sheet for notes, and the paper roll docked at the bottom as five big notches you can tap or swipe. Not the desktop drawing shrunk.

### Motion budget
GSAP + SVG + CSS only, no WebGL. Stroke draw-ins, light polygon tween, ≤ 12 dust motes (CSS, paused off-screen), page-turn on the chapter page, roll inertia + snap. Idle = still. `prefers-reduced-motion`: chapters swap instantly with a short cross-fade, no dust, no draw-ins.

### Files I'll touch (only)
`src/app/about/page.tsx`, `src/components/rooms/about/**` (new `Remembers.tsx`, `room-art.ts`, `PaperRoll.tsx`, CSS), new `src/data/about-story.ts` (chapter copy + placeholders), and the About blocks of `qa/rooms.mjs` (+ a new `qa/about.mjs`). `Study.tsx` is snapshotted to `_snapshots/about-study/` before Phase 3 (this folder isn't a git repo). Nothing in the corridor, doors, Work, Contact or the cursor.

---

## Decisions for Arpit
- **A. Timeline mechanism:** the paper roll with crank (recommended) or a rotating wall wheel.
- **B. Portrait:** the brief says "not a profile-picture page". Options: (1) drop the photo from About entirely (recommended for the concept; it stays elsewhere if used), (2) keep your real photo as a small taped snapshot on the Ch01 wall. No generated or redrawn likeness either way.
- **C. SIGMOYD title:** résumé wording "Product, Content & Design Intern" (recommended) vs "Product Management Intern".
- **D. Placeholders 1–6 above:** fill them now, or let me build with visible placeholders and fill later.
