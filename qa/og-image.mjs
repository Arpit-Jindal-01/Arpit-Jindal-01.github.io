// Renders public/og-image.png (1200x630): the corridor as drawn on the home page, with the name
// and the positioning line set on the paper in the site's own fonts. Run against a served build:
//   URL=http://localhost:3012 node qa/og-image.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const URL = process.env.URL ?? "http://localhost:3012";
const LINE = "Full-stack developer who ships real products: SaaS, offline desktop systems and on-chain apps.";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
await page.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
await page.goto(URL + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.evaluate((line) => {
  document.querySelectorAll("[data-chrome], header, footer, nav").forEach((e) => (e.style.visibility = "hidden"));
  document.querySelectorAll("main p, main button").forEach((e) => (e.style.visibility = "hidden"));
  document.querySelectorAll("svg text").forEach((e) => /doodle/i.test(e.textContent) && (e.style.visibility = "hidden"));
  const card = document.createElement("div");
  card.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99;padding:26px 60px 34px;background:linear-gradient(to bottom,transparent,var(--paper) 30%);text-align:center;color:var(--graphite)";
  card.innerHTML = `<div style="font-family:var(--font-grotesk),sans-serif;font-weight:600;font-size:76px;letter-spacing:-0.03em;line-height:1">Arpit Jindal</div>
    <div style="margin-top:10px;font-family:var(--font-caveat),cursive;font-weight:600;font-size:34px;line-height:1.15;color:var(--terracotta-ink)">${line.replace("on-chain apps.", '<span style="white-space:nowrap">on-chain apps.</span>')}</div>`;
  document.body.append(card);
}, LINE);
await page.waitForTimeout(400);
await page.screenshot({ path: "public/og-image.png" });
// keep the card small: 256-colour PNG (pencil on paper loses nothing visible)
const { execFileSync } = await import("node:child_process");
execFileSync("python3", ["-c", "from PIL import Image; im=Image.open('public/og-image.png').convert('RGB'); im.quantize(256, method=2, dither=0).save('public/og-image.png', optimize=True)"]);
await browser.close();
console.log("wrote public/og-image.png");
