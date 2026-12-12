// Frame timing of the door transitions (into a room and back), headed Chrome-ish timing via rAF.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const base = process.env.URL ?? "http://localhost:3002";
const b = await chromium.launch({ channel: "chrome", args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
const p = await ctx.newPage();
const startProbe = () =>
  p.evaluate(() => {
    window.__f = [];
    let last = performance.now();
    const loop = (t) => {
      window.__f.push(t - last);
      last = t;
      if (window.__f.length < 400) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
const report = async (label) => {
  const f = await p.evaluate(() => window.__f.slice(1));
  const sorted = [...f].sort((a, b) => a - b);
  const pct = (q) => sorted[Math.floor(q * (sorted.length - 1))].toFixed(1);
  const long = f.filter((x) => x > 34).length;
  console.log(`${label}: ${f.length} frames, median ${pct(0.5)} ms, p95 ${pct(0.95)} ms, worst ${Math.max(...f).toFixed(1)} ms, frames over 34 ms: ${long}`);
};
for (const slug of ["work", "contact"]) {
  await p.goto(base + "/");
  await p.waitForTimeout(800);
  const target = p.locator(`svg:visible a[data-door=${slug}] polygon`).first();
  await target.hover();
  await p.waitForTimeout(150); // click soon after hovering, like a person
  await startProbe();
  await target.click();
  await p.waitForURL(base + "/" + slug);
  await p.waitForTimeout(700);
  await report(`into ${slug}`);
  await startProbe();
  await p.getByRole("link", { name: /Back to corridor/ }).click();
  await p.waitForURL(base + "/");
  await p.waitForTimeout(1800);
  await report(`back from ${slug}`);
}
await b.close();
