# Redesign Phase 4: the cabinet opens (waiting for approval)

- Drawers are buttons (aria-expanded, aria-controls). Hover/focus: the drawer slides out, takes colour, and a label slip under the chest shows category + one-line description.
- Click / Enter: the drawer pulls further out, the engine's gear spins up briefly, and the project's blueprint flies from the drawer onto the inspection bench (GSAP, 0.75 s). The sheet shows the project's machine drawing (reused from the factory), number, category, full name, description, up to 4 technologies, status, "Open the notebook →" and "Put it back".
- Only one drawer open at a time; opening another swaps the sheet. Esc or Put it back closes it and returns focus to the drawer. ↑ ↓ Home End move between drawers.
- Reduced motion: the sheet just appears; no gear spin-up.
- Phone: tapping a drawer opens its blueprint in place under it (drawing, details, 44 px Open the notebook button).
- "Also on the desk: eSim Tool Manager…" footnote under the studio.
- Fixed: the return-to-drawer effect re-ran on every render (default catalog was rebuilt each time) and erased the remembered drawer; the catalog is now built once.
- The notebook itself is still the existing case-study page; Phase 5 turns it into the inspection view.

QA: work 62/62, matrix 156/156, rooms 128/128, doors 24/24 (rooms/doors run after the Phase 4 changes), no console errors.
