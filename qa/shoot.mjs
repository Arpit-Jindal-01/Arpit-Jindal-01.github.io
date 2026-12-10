import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const url = process.env.URL ?? "http://localhost:3002/";
const sizes = [
  ["desktop-1440", 1440, 900],
  ["desktop-1920", 1920, 1080],
  ["laptop-1280", 1280, 720],
  ["tablet-portrait", 768, 1024],
  ["mobile-390", 390, 844],
];
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
for (const [name, w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(here, "screens", `${name}.png`) });
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join("\n") : "no console errors");
