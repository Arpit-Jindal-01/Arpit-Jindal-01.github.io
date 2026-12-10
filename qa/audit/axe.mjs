import { chromium } from "/Users/arpitjindal/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import fs from "fs";
const axeSrc = fs.readFileSync((process.env.AXE_PATH || "node_modules/axe-core/axe.min.js"), "utf8");
const base = process.argv[2] || "http://localhost:3002";
const b = await chromium.launch({ channel: "chrome" });
const found = new Map();
async function scan(p, label) {
  await p.addScriptTag({ content: axeSrc });
  const r = await p.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(" ") + " :: " + (n.failureSummary || "").split("\n").slice(1, 2).join(" ").slice(0, 150)) })));
  for (const v of r) {
    const k = v.id;
    if (!found.has(k)) found.set(k, { ...v, where: new Set() });
    found.get(k).where.add(label);
    for (const n of v.nodes) found.get(k).nodes.includes(n) || found.get(k).nodes.push(n);
  }
}
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const tag = vp.width < 500 ? "m" : "d";
  // intro
  let ctx = await b.newContext({ viewport: vp });
  let p = await ctx.newPage();
  await p.goto(base + "/"); await p.waitForTimeout(6500); await scan(p, tag + " intro");
  await ctx.close();
  ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  p = await ctx.newPage();
  for (const r of ["/", "/work", "/work/trackza", "/work/sangam", "/work/rms", "/work/wordoo", "/work/prithvinet", "/work/midnight-nft-auction", "/work/timelock", "/work/copilot-cli", "/journey", "/contact", "/nope"]) {
    await p.goto(base + r); await p.waitForTimeout(900);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(600);
    await scan(p, tag + " " + r);
  }
  await p.goto(base + "/about"); await p.waitForTimeout(800);
  for (const o of ["Photo", "Notebook", "Laptop", "Books", "Wall notes", "Plant", "Mug"]) { await p.getByRole("button", { name: new RegExp("^" + o) }).first().click(); await p.waitForTimeout(300); await scan(p, tag + " about " + o); }
  await p.goto(base + "/toolbox"); await p.waitForTimeout(800); await scan(p, tag + " toolbox idle");
  for (const t of ["React", "Illustration", "Vite"]) { await p.getByRole("button", { name: t, exact: true }).click(); await p.waitForTimeout(3800); await scan(p, tag + " toolbox " + t); }
  await p.goto(base + "/achievements"); await p.waitForTimeout(1500); await scan(p, tag + " achievements");
  await p.locator("#trophy-card").getByRole("button", { name: /See the certificate/ }).click(); await p.waitForTimeout(600); await scan(p, tag + " achievements dialog");
  await p.keyboard.press("Escape");
  await p.goto(base + "/work/rms"); await p.waitForTimeout(800);
  const zoom = p.locator("main button[aria-haspopup=dialog]").first();
  if (await zoom.count()) { await zoom.click(); await p.waitForTimeout(500); await scan(p, tag + " rms lightbox"); }
  await p.goto(base + "/"); await p.waitForTimeout(800);
  const menu = p.getByRole("button", { name: /menu/i }).first();
  if (await menu.count()) { await menu.click(); await p.waitForTimeout(500); await scan(p, tag + " menu open"); }
  await ctx.close();
}
await b.close();
for (const [k, v] of found) { console.log(`\n[${v.impact}] ${k}: ${v.help}\n  on: ${[...v.where].slice(0, 8).join(" | ")}${v.where.size > 8 ? " …+" + (v.where.size - 8) : ""}`); for (const n of v.nodes.filter(n=>!/markerNo|noUrl/.test(n)).slice(0, 12)) console.log("   - " + n); }
console.log(found.size ? `\n${found.size} rule(s) violated` : "no axe violations");
