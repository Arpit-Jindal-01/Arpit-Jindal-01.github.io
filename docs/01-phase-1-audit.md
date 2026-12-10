# Concept 02 — The Illustrated Corridor · Phase 1 audit

## Workspace

| Item | State |
| --- | --- |
| `portfolio-concepts/concept-01-experimental-studio/` | Present, untouched (brief 01–06, project-docs, screenshots, implementation snapshot). |
| `~/VS Code/arpit-portfolio` (Concept 01 working copy) | Untouched. |
| `~/VS Code/Portfolio` (source of truth) | Read only. |
| This folder | Renamed from `concept-02/` → `concept-02-illustrated-corridor/`. A fresh Next.js 16 project, written from scratch. Nothing copied from Concept 01. |

## Toolchain decision

- Next.js 16.4.6 (App Router, Turbopack), React 19.3, TypeScript.
- **Plain CSS modules + CSS custom properties** (no Tailwind). Keeps it separate from Concept 01 and suits hand-tuned SVG work.
- Artwork: inline SVG, generated deterministically (seeded jitter) so each stroke looks hand-drawn but renders identically on server and client. Pencil grain via SVG `feTurbulence` + `feDisplacementMap`; paper via a tiny SVG noise texture.
- GSAP arrives in Phase 3 (intro) and Phase 4 (door transitions). Motion only if needed.
- No 3D, WebGL, Three.js, Blender or game engine.

## Reference (ITom) — what is borrowed and what is not

Borrowed **idea only**: a monochrome, hand-drawn pencil world used as navigation.
Not borrowed: their building façade, sign, cat, stickers, loader, layout, code, colours or type. Our scene is an interior corridor in one-point perspective with six doors, drawn from scratch.

## Content audit — facts checked against the sources

| Brief says | Sources say | Proposed handling |
| --- | --- | --- |
| Small **AJ** logo | You earlier asked for **APJ** on Concept 01's landing page | **Needs your call.** Phase 2 uses APJ on the corridor signage; easy to switch. |
| Product Management internship | Résumé: SIGMOYD (AI workflow automation), Oct–Dec 2025 — "Product, Content & Design Intern" | Use the résumé title unless you say otherwise. |
| Wordoo / READLE | Verified: READLE is the in-game title of Wordoo ("READLE — The Quest for the Lost Words") | OK. |
| Time Lock Prediction | Repo: "TimeLock Predictions", Stellar testnet; public demo URL returned 404 | Use "TimeLock Predictions", mark as testnet, no live link. |
| FastAPI | Verified in PrithviNet backend | OK in Toolbox. |
| Operating Systems, VS Code | Not evidenced as skills (OS is coursework at most) | Leave out unless you confirm. |
| Work room lists 5 projects | TrackZa, RMS and Midnight NFT Auction are also verified | **Needs your call:** add them as extra frames, or keep the 5. |
| CGPA 8.7 | In résumé/profile | Show only after you reconfirm it is current. |
| LinkedIn | Profile: `/in/arpit-jindal-748264389/`; résumé: `/in/arpit-jindal-dev/` | **Needs your call** — which is live. |
| Sound toggle | No sound asset exists | Phase 7: tiny synthesized pencil/door sounds (Web Audio), off by default — no downloaded assets. |
| Contact form | No backend in this concept | Labelled mailto fallback; no fake success state. |

Standing rules carried over: RMS keeps the "RMS" title; never `7_staff.png` / `8_salary_reminder.png`; portrait shown unaltered and never uploaded; no invented metrics, dates, rankings or URLs; no deploy/commit without permission.

## Corridor architecture (Phase 2 scope)

- One SVG scene, `viewBox 1600×900`, vanishing point at (800, 400).
- Back wall (the far opening) is a lit rectangle — later becomes the "Home/intro" direction.
- Floor boards and ceiling beams converge to the vanishing point; wainscot rail along both walls; hatching for shadow on floor edges and inside door frames.
- Six doors in true perspective (each a quad on its wall plane), three per side at depths that recede toward the vanishing point:
  - Left: WORK (nearest), JOURNEY, ACHIEVEMENTS (farthest)
  - Right: ABOUT (nearest), TOOLBOX, CONTACT (farthest)
- Each door: frame, panel insets, knob, plaque with the room name in Space Grotesk, and a Caveat pencil annotation.
- Mobile (portrait): the same corridor redrawn with a narrower `viewBox 600×1000` and a higher vanishing point so doors remain tappable; labels scale up. (Interaction is Phase 4; Phase 2 only lays them out.)

## Later phases (unchanged from your plan)

3 intro animation · 4 door hover/click/transition · 5 Work gallery room template · 6 remaining rooms + mobile · 7 perf/a11y/SEO.

## Decisions from Arpit (after Phase 2/3 review)

| Question | Answer |
| --- | --- |
| Logo | Keep **APJ**. |
| Work room | Add all verified projects: TrackZa, RMS and Midnight NFT Auction as well as the five in the brief. |
| LinkedIn | `/in/arpit-jindal-dev/` is the live profile. |
| SIGMOYD role | Use the résumé title: "Product, Content & Design Intern" (Oct–Dec 2025). |
| CGPA | 8.7 confirmed. |
| Toolbox | Leave out Operating Systems. **VS Code may be listed** (Arpit, later). |
| TimeLock Predictions | No live link (testnet only). |
| Intro | No handwritten name at the top and no pen animation; one signature at the foot of the sheet (Alex Brush, Arpit's pick), shown finished; APJ mark at the top of the sheet. |
