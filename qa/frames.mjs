// Captures frames of the door transition (into Work and back) into a contact strip.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const base = process.env.URL ?? "http://localhost:3002";
const out = fileURLToPath(new URL("./screens/", import.meta.url));
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
const p = await ctx.newPage();
await p.goto(base + "/");
await p.waitForTimeout(800);
const d = p.locator("svg:visible a[data-door=work] polygon").first();
await d.hover();
await p.waitForTimeout(150);
const shots = [];
await d.click();
for (const t of [200, 450, 700, 950, 1200]) {
  await p.waitForTimeout(t - (shots.length ? [200, 450, 700, 950, 1200][shots.length - 1] : 0));
  const f = `${out}t4-in-${t}.png`;
  await p.screenshot({ path: f });
  shots.push(f);
}
await p.waitForURL(base + "/work");
await p.waitForTimeout(600);
await p.getByRole("link", { name: /Back to corridor/ }).click();
await p.waitForURL(base + "/");
let prev = 0;
for (const t of [150, 450, 800]) {
  await p.waitForTimeout(t - prev);
  prev = t;
  await p.screenshot({ path: `${out}t4-back-${t}.png` });
}
await b.close();
