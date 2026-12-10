import { chromium } from "/Users/arpitjindal/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const base = "http://localhost:3002";
const b = await chromium.launch({ channel: "chrome" });
const out = [];
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const p = await ctx.newPage();
  for (const r of ["/", "/work", "/work/rms", "/about", "/journey", "/toolbox", "/achievements", "/contact", "/nope"]) {
    await p.goto(base + r); await p.waitForTimeout(900);
    const seen = new Set(); const bad = [];
    for (let i = 0; i < 70; i++) {
      await p.keyboard.press("Tab");
      const info = await p.evaluate(() => {
        const e = document.activeElement; if (!e || e === document.body) return null;
        const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
        const hdr = document.querySelector("body > header"); const hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
        const inHeader = hdr && hdr.contains(e);
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
        const label = (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
        return { label, ring, obscured: !inHeader && r.bottom <= hb + 2, offscreen: r.width === 0 || r.height === 0, tag: e.tagName };
      });
      if (!info) continue;
      const key = info.label + info.tag; if (seen.has(key)) break; seen.add(key);
      if (!info.ring) bad.push("no ring: " + info.label);
      if (info.obscured) bad.push("under header: " + info.label);
    }
    out.push(`${vp.width} ${r.padEnd(14)} ${seen.size} stops ${bad.length ? "\n    " + [...new Set(bad)].slice(0, 8).join("\n    ") : "ok"}`);
  }
  await ctx.close();
}
await b.close();
console.log(out.join("\n"));
