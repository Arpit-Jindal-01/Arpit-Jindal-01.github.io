import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const base = "http://localhost:3002", out = process.argv[2] ?? new URL("./screens/", import.meta.url).pathname;
const b = await chromium.launch({ channel: "chrome" });
const errs = [];
let fails = 0;
const ok = (c, m, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${m}${x ? "  — " + x : ""}`); if (!c) fails++; };
const mk = async (vp, o = {}) => {
  const ctx = await b.newContext({ viewport: vp, ...o });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const p = await ctx.newPage();
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  return p;
};
const phase = (p) => p.evaluate(() => document.querySelector("[data-studio]")?.dataset.phase);
// 1024 and 2560: the full sequence lands, the sheet's actions fit
for (const [w, h] of [[1024, 768], [2560, 1440]]) {
  const p = await mk({ width: w, height: h });
  await p.goto(base + "/work", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await p.locator("[data-cabinet] [data-drawer=copilot-cli]").click();
  await p.waitForSelector("[data-studio][data-phase=project-presented]", { timeout: 6000 });
  await p.waitForTimeout(1400);
  const f = await p.evaluate(() => { const s = document.querySelector("[data-sheet]").getBoundingClientRect(); const a = document.querySelector("[data-open-notebook]").getBoundingClientRect(); return { inside: a.bottom <= s.bottom + 1 && a.right <= s.right + 1, lit: document.querySelector("[data-studio]").hasAttribute("data-lit"), over: document.documentElement.scrollWidth - innerWidth }; });
  ok(f.inside && f.lit && f.over <= 0, `${w}: transfer lands, lamp on, sheet fits, no sideways scroll`, JSON.stringify(f));
  await p.screenshot({ path: `${out}/${w}-presented.png` });
  await p.locator("[data-studio] > div [data-incubator-tag]").click();
  await p.waitForTimeout(2600);
  const n = await p.evaluate(() => {
    const r = document.querySelector("[data-note-desk]").getBoundingClientRect();
    const t = document.querySelector("[data-studio] > div [data-incubator-tag]");
    const tr = t.getBoundingClientRect();
    const kids = [...t.children].filter((e) => e.checkVisibility()).every((e) => { const k = e.getBoundingClientRect(); return k.top >= tr.top - 1 && k.bottom <= tr.bottom + 1 && k.right <= tr.right + 1; });
    return { buttons: [...document.querySelectorAll("[data-note-desk] button")].every((g) => { const b = g.getBoundingClientRect(); return b.bottom <= r.bottom + 1 && b.right <= r.right + 1; }), tag: kids };
  });
  ok(n.buttons && n.tag, `${w}: the note's buttons sit inside it and the tag's words inside the tag`, JSON.stringify(n));
  await p.screenshot({ path: `${out}/${w}-note.png` });
  await p.close();
}
// leaving the room mid-transfer: no errors, the next visit starts clean
{
  const p = await mk({ width: 1440, height: 900 });
  await p.goto(base + "/work", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await p.locator("[data-cabinet] [data-drawer=trackza]").click();
  await p.waitForTimeout(700);
  await p.getByRole("link", { name: "Back to corridor" }).click();
  await p.waitForURL(base + "/", { timeout: 6000 });
  await p.waitForTimeout(1200);
  await p.goto(base + "/work");
  await p.waitForTimeout(1200);
  ok((await phase(p)) === "idle", "leaving mid-transfer, then coming back: the workshop is idle");
  // keyboard only: Tab to the incubator tag, Enter opens the note, Tab reaches Start a conversation
  let at = false;
  for (let k = 0; k < 25 && !at; k++) { await p.keyboard.press("Tab"); at = await p.evaluate(() => document.activeElement?.hasAttribute("data-incubator-tag") && document.activeElement.checkVisibility()); }
  ok(at, "keyboard reaches the incubator tag");
  ok(await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== "none"), "the tag shows a visible focus ring");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(2600);
  let start = false;
  for (let k = 0; k < 4 && !start; k++) { await p.keyboard.press("Tab"); start = await p.evaluate(() => document.activeElement?.hasAttribute("data-start-conversation")); }
  ok(start, "Tab moves from the note's heading to Start a conversation");
  await p.close();
}
// reduced motion on a phone: no transfer, no steam drift, blueprint at once
{
  const p = await mk({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await p.goto(base + "/work", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  await p.locator("[data-phone-cabinet] [data-drawer=rms]").tap();
  await p.waitForTimeout(120);
  const r = await p.evaluate(() => ({ phase: document.querySelector("[data-studio]").dataset.phase, open: !document.querySelector("#st-ph-rms").hidden, steam: getComputedStyle(document.querySelector("[data-pot] path[class*=wisp]")).animationName, lid: getComputedStyle(document.querySelector("[data-lid] > g")).animationName }));
  ok(r.phase === "project-presented" && r.open && r.steam === "none" && r.lid === "none", "reduced motion (phone): the blueprint opens at once; steam and lid stand still", JSON.stringify(r));
  ok((await p.locator("img[src*=staff], img[src*=salary]").count()) === 0, "no staff or salary images");
  await p.close();
}
console.log([...new Set(errs)].join("\n") || "no console errors");
await b.close();
process.exit(fails ? 1 : 0);
