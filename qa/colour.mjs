// Colour reveal, stage 2: all six doors.
const DOORS = ["work", "journey", "achievements", "about", "toolbox", "contact"];
const LEFT = new Set(["work", "journey", "achievements"]);
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  await page.waitForTimeout(700);
  return { ctx, page };
}

// visible wash state of a door, in whichever drawing is on screen
const wash = (page, slug) =>
  page.evaluate((s) => {
    const g = [...document.querySelectorAll(`[data-door-art=${s}]`)].find((x) => x.getBoundingClientRect().width > 0);
    const w = g?.querySelector("[data-wash]");
    if (!w) return null;
    const cs = getComputedStyle(w);
    return { opacity: parseFloat(cs.opacity), visibility: cs.visibility, active: g.hasAttribute("data-active") };
  }, slug);
const activeCount = (page) =>
  page.evaluate(() => [...document.querySelectorAll("[data-door-art][data-active]")].filter((g) => g.getBoundingClientRect().width > 0).length);
const doorBox = (page, slug) =>
  page.evaluate((s) => {
    const g = [...document.querySelectorAll(`[data-door-art=${s}]`)].find((x) => x.getBoundingClientRect().width > 0);
    const b = g.getBoundingClientRect();
    return { x: Math.max(0, b.x - 30), y: Math.max(0, b.y - 30), width: b.width + 60, height: b.height + 60 };
  }, slug);
const hitCentre = (page, slug) =>
  page.evaluate((s) => {
    const a = [...document.querySelectorAll(`a[data-door=${s}] polygon`)].find((p) => p.getBoundingClientRect().width > 0);
    const b = a.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, slug);

// Colour leaking onto a region: pixels that gained real saturation (chroma up by more than 18/255).
// Pure re-rasterisation of grey pencil lines does not count; any wash bleeding in does.
const colourGain = (page, a, b) =>
  page.evaluate(async ([u1, u2]) => {
    const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
    const [i1, i2] = await Promise.all([load(u1), load(u2)]);
    const c = document.createElement("canvas");
    c.width = i1.width; c.height = i1.height;
    const x = c.getContext("2d");
    x.drawImage(i1, 0, 0); const d1 = x.getImageData(0, 0, c.width, c.height).data;
    x.drawImage(i2, 0, 0); const d2 = x.getImageData(0, 0, c.width, c.height).data;
    const chroma = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
    let n = 0;
    for (let i = 0; i < d1.length; i += 4) if (chroma(d2, i) - chroma(d1, i) > 18) n++;
    return n;
  }, ["data:image/png;base64," + a.toString("base64"), "data:image/png;base64," + b.toString("base64")]);

// 1. desktop hover
{
  const { ctx, page } = await fresh();
  check("all six doors have a colour layer", await page.evaluate(() =>
    [...document.querySelectorAll("[data-door-art]")].every((d) => d.querySelector("[data-wash]"))));
  check("all six start monochrome", (await Promise.all(DOORS.map((d) => wash(page, d)))).every((w) => w.opacity === 0 && w.visibility === "hidden"));
  const w0 = await wash(page, "work");
  check("starts monochrome (wash hidden)", w0 && w0.opacity === 0 && w0.visibility === "hidden", JSON.stringify(w0));
  const box = await doorBox(page, "work");
  const aboutBox = await doorBox(page, "about");
  await page.screenshot({ path: path.join(here, "screens", "colour-01-work-grey.png"), clip: box });
  const aboutBefore = await page.screenshot({ clip: aboutBox });
  await page.screenshot({ path: path.join(here, "screens", "colour-00-corridor.png") });

  const c = await hitCentre(page, "work");
  await page.mouse.move(c.x, c.y);
  await page.waitForTimeout(250);
  const mid = await wash(page, "work");
  check("colour comes in gradually (mid-fade after 250ms)", mid.opacity > 0.05 && mid.opacity < 0.98, `opacity ${mid.opacity.toFixed(2)}`);
  await page.waitForTimeout(700);
  const w1 = await wash(page, "work");
  check("hover reveals the colour", w1.opacity === 1 && w1.visibility === "visible");
  check("only one region is active", (await activeCount(page)) === 1);
  check("wash follows the leaf as it swings ajar", await page.evaluate(() => {
    const g = [...document.querySelectorAll("[data-door-art=work]")].find((x) => x.getBoundingClientRect().width > 0);
    return g.querySelector("[data-wash-leaf]").getAttribute("points") === g.querySelector("[data-leaf-body]").getAttribute("points");
  }));
  check("graphite lines stay above the colour", await page.evaluate(() => {
    const g = [...document.querySelectorAll("[data-door-art=work]")].find((x) => x.getBoundingClientRect().width > 0);
    const w = g.querySelector(":scope > g[data-wash]");
    const heavy = [...g.children].find((c) => c.matches("path") && c.getAttribute("class")?.includes("doorHeavy"));
    return w && heavy && (w.compareDocumentPosition(heavy) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  }));
  await page.screenshot({ path: path.join(here, "screens", "colour-02-work-coloured.png"), clip: box });
  await page.screenshot({ path: path.join(here, "screens", "colour-03-corridor-hover.png") });
  const aboutAfter = await page.screenshot({ clip: aboutBox });
  const nd = await colourGain(page, aboutBefore, aboutAfter);
  check("no colour leaks onto the facing door", nd === 0, `${nd} px gained colour`);

  await page.mouse.move(720, 880);
  await page.waitForTimeout(900);
  const w2 = await wash(page, "work");
  check("leaving returns it to graphite", w2.opacity === 0 && w2.visibility === "hidden");
  await ctx.close();
}

// 1b. every door on its own
{
  const { ctx, page } = await fresh();
  await page.screenshot({ path: path.join(here, "screens", "colour-10-all-grey.png") });
  for (const slug of DOORS) {
    const other = LEFT.has(slug) ? "about" : "work"; // a door on the opposite wall
    const otherBox = await doorBox(page, other);
    const before = await page.screenshot({ clip: otherBox });
    const ownBox = await doorBox(page, slug);
    const ownBefore = await page.screenshot({ clip: ownBox });
    const c = await hitCentre(page, slug);
    await page.mouse.move(c.x, c.y);
    await page.waitForTimeout(900);
    const states = await Promise.all(DOORS.map(async (d) => [d, (await wash(page, d)).opacity]));
    const lit = states.filter(([, o]) => o > 0).map(([d]) => d);
    check(`${slug}: hover colours this door and no other`, lit.length === 1 && lit[0] === slug, lit.join(","));
    const own = await colourGain(page, ownBefore, await page.screenshot({ clip: ownBox }));
    check(`${slug}: the door itself visibly gains colour`, own > 2000, `${own} px`);
    await page.screenshot({ path: path.join(here, "screens", `colour-11-${slug}.png`), clip: await doorBox(page, slug) });
    const n = await colourGain(page, before, await page.screenshot({ clip: otherBox }));
    check(`${slug}: no colour leaks onto the facing door`, n === 0, `${n} px gained colour`);
    await page.mouse.move(720, 880);
    await page.waitForTimeout(900);
    check(`${slug}: back to graphite on leave`, (await wash(page, slug)).opacity === 0);
  }
  // sweeping straight from one door to its neighbour never leaves two coloured
  const a = await hitCentre(page, "work");
  const b = await hitCentre(page, "journey");
  await page.mouse.move(a.x, a.y);
  await page.waitForTimeout(700);
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.waitForTimeout(700);
  const lit = [];
  for (const d of DOORS) if (((await wash(page, d))?.opacity ?? 0) > 0) lit.push(d); // only the wall you face is on screen
  check("moving between neighbours hands the colour over", lit.length === 1 && lit[0] === "journey", lit.join(","));
  await ctx.close();
}

// 2. keyboard
{
  const { ctx, page } = await fresh();
  let ok = false;
  for (let i = 0; i < 12 && !ok; i++) {
    await page.keyboard.press("Tab");
    ok = await page.evaluate(() => document.activeElement?.getAttribute("data-door") === "work");
  }
  check("WORK door is focusable", ok);
  await page.waitForTimeout(800);
  check("focus reveals the colour", (await wash(page, "work")).opacity === 1);
  check("focus ring visible", await page.evaluate(() => {
    const r = document.activeElement.querySelector("polygon[class*=ring]");
    return r && parseFloat(getComputedStyle(r).opacity) === 1;
  }));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/work", { timeout: 6000 }).catch(() => {});
  check("Enter still opens the door", page.url().endsWith("/work"), page.url());
  await ctx.close();
}

// 3. phone: tap to colour, tap again to enter
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const c = await hitCentre(page, "work");
  await page.touchscreen.tap(c.x, c.y);
  await page.waitForTimeout(900);
  check("first tap colours the door", (await wash(page, "work")).opacity === 1);
  check("first tap does not navigate", page.url() === base + "/", page.url());
  await page.screenshot({ path: path.join(here, "screens", "colour-04-phone-tapped.png") });
  await page.touchscreen.tap(195, 800);
  await page.waitForTimeout(900);
  check("tapping elsewhere returns it to graphite", (await wash(page, "work")).opacity === 0);
  await page.touchscreen.tap(c.x, c.y);
  await page.waitForTimeout(500);
  await page.touchscreen.tap(c.x, c.y);
  await page.waitForURL("**/work", { timeout: 6000 }).catch(() => {});
  check("second tap opens the room", page.url().endsWith("/work"), page.url());
  await ctx.close();
}
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const w = await hitCentre(page, "work");
  const t = await hitCentre(page, "journey"); // both on the wall a phone faces first
  await page.touchscreen.tap(w.x, w.y);
  await page.waitForTimeout(800);
  await page.touchscreen.tap(t.x, t.y);
  await page.waitForTimeout(900);
  const lit = [];
  for (const d of DOORS) if (((await wash(page, d))?.opacity ?? 0) > 0) lit.push(d); // only the wall you face is on screen
  check("phone: tapping another door moves the colour there", lit.length === 1 && lit[0] === "journey" && page.url() === base + "/", lit.join(","));
  await page.screenshot({ path: path.join(here, "screens", "colour-12-phone-journey.png") });
  await ctx.close();
}

// 4. reduced motion
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  const c = await hitCentre(page, "work");
  await page.mouse.move(c.x, c.y);
  await page.waitForTimeout(800);
  check("reduced motion: colour still revealed (fade only, no movement)", (await wash(page, "work")).opacity === 1);
  await ctx.close();
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
