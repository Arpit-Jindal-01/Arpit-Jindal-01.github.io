# Phase 7 audits

Run from a folder where `lighthouse`, `chrome-launcher` and `axe-core` are installed
(`npm i lighthouse axe-core` in any scratch folder), against a production build:

```bash
npx next build && npx next start -p 3012
```

- `lh.mjs [routes…]`: Lighthouse, mobile and desktop, every route on port 3012
  (set `CHROME_PATH` to Google Chrome).
- `axe.mjs [base]`: axe-core (WCAG 2.2 AA + best practice) on every page and interactive state.
  Set `AXE_PATH` to `axe-core/axe.min.js` if it isn't in `./node_modules`.
- `kb.mjs`: tabs through every page, reporting focus without a visible ring or hidden under the header.
