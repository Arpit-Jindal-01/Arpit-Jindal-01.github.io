# About · The Room That Remembers — Phase 8 test report (10 Dec 2026)

Everything below was run against the dev server on :3002 in Chrome (Playwright). Screenshots: `phase8/` (11 viewports × chapters 01, 03, 04, 05).

## Responsiveness — 11 viewports
360×740, 375×667, 390×844, 430×932, 844×390 (phone landscape), 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080, 2560×1440.

| Check | Result |
|---|---|
| Room + paper roll fit the first screen, no scrolling | ✅ all, except phone landscape (by design, see fix 1) |
| No sideways scroll | ✅ all |
| Objects stay inside the room drawing | ✅ all |
| Tap areas don't overlap | ✅ all (after fix 3) |
| Console errors | none |

**Fixed**
1. **Phone landscape** squeezed the whole room into ~200 px of height (a thumbnail). Very short screens now drop the fit-to-height rule: the room uses the full width and you scroll; the heading is smaller there.
2. **Small tap targets** (certificates ~20 px on a 375 px phone): every object's tap area is now at least 32 px on screen, recalculated on resize.
3. The shelf models are too close together to grow without overlapping, so they keep their natural size and **the shelf's own note lists all five as links** (Wordoo, Sangam, RMS, PrithviNet, TimeLock) plus the Work room.

## Accessibility
| Check | Result |
|---|---|
| Keyboard: skip link → header → room objects → chapter tab → crank → page | ✅ logical order, every stop has a visible focus ring |
| Names: no unnamed buttons/links, all images have alt, `lang="en"` | ✅ |
| Headings: h1 About, h2 per chapter | ✅ |
| Chapters: real `tablist`/`tab`/`tabpanel`, ← → Home End, panel `aria-live` | ✅ |
| Notes: `role="dialog"`, focus moves to Close, Escape returns focus to the object | ✅ |
| Text contrast vs paper | ✅ 5.4 – 13 : 1 |
| Reduced motion | ✅ no draw-ins, no dust, instant chapter changes, pencil already resting, door goes straight to Contact |

**Fixed**
4. The room SVG was `aria-hidden` while holding 28 focusable objects. It is now a labelled group ("The room. Things in it can be looked at closer."); only the current chapter's objects are exposed, as buttons; decoration is hidden.
5. Chapters you're not on were faded to 55 % opacity (below readable contrast). They now use softer graphite at full opacity.
6. The hint said "tap" on desktop too: now "look closer at anything in the room".

## Animation
Frame timing measured with `requestAnimationFrame` during the full opening and each chapter change:

| | Opening | → ch03 | → ch04 | → ch05 (incl. pencil) | Idle |
|---|---|---|---|---|---|
| Desktop 1440 | 16.7 ms median, 0 frames > 50 ms | same | same | same | same |
| Phone 390, CPU slowed ×4 | 16.7 ms median, 1 frame > 50 ms | 0 | 0 | 0 | 0 |

**Fixed**
7. The 11 dust motes kept drifting with the room scrolled out of view; they now pause off screen.

## Content accuracy
Every fact in the room's notes, roll pins, wall labels and chapter pages was checked against `src/data/personal.ts` and `projects.ts` (résumé, certificates, repositories): dates, ranks (Top 8 of 500+; 4th of 80 finalists, 200+ registered), titles (Product, Content & Design Intern), CGPA 8.7, 2025 – 2029, 110+ tests, 48 illustrations, Food Costa 1 – 13 Nov 2026 and in use since 13 Nov. ✅ All match; nothing invented.

All 13 internal links in the room return 200: /work/{trackza, sangam, rms, wordoo, prithvinet, timelock, midnight-nft-auction}, /work, /achievements, /toolbox, /contact, /about, and the pencil portrait.

**For Arpit to review** (written by Claude at your request, marked `draft: true` in `src/data/about-story.ts`): "How it started", "What it taught me", the "unfinished ideas" note and "Next". They make no factual claims beyond the data, but they speak for you, so please read them.

## QA suites
- `qa/rooms.mjs`: **162 / 162** (new checks: room is a labelled group with buttons; ≥ 32 px tap areas on phone).
- `qa/matrix.mjs`: **156 / 156**. (One earlier run crashed in the corridor door step while another session was editing corridor files; it passed on the re-run. After Phase 7 the Work pages had failed; they pass now.)

## Not done / known
- Nothing is committed.
- The dev-only Next.js "N" badge overlaps the left spool on phones; it isn't in production builds.
- Old `Study.tsx` / `study.module.css` are still in `src` (unused); snapshot is in `_snapshots/about-study/`. Safe to delete once you approve.
