// The pointer: the normal system cursor everywhere, and the pencil only over the doodle board's
// drawing sheet. (The site-wide pencil and the corridor eraser were removed on Arpit's request.)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const shot = (p, n, clip) => p.screenshot({ path: path.join(here, "screens", `cursor-${n}.png`), ...(clip ? { clip } : {}) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
}
const pen = (page) =>
  page.evaluate(() => {
    const el = document.querySelector("[data-pencil-cursor]");
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return {
      on: document.documentElement.hasAttribute("data-pencil"),
      shown: el.hasAttribute("data-shown"),
      opacity: parseFloat(getComputedStyle(el).opacity),
      display: getComputedStyle(el).display,
      state: el.dataset.state,
      pressed: el.hasAttribute("data-pressed"),
      x: m.e,
      y: m.f,
      angle: (Math.atan2(m.b, m.a) * 180) / Math.PI,
      ring: parseFloat(getComputedStyle(el.querySelector("svg path")).strokeDashoffset),
      bodyCursor: getComputedStyle(document.body).cursor,
      pe: getComputedStyle(el).pointerEvents + "/" + getComputedStyle(document.querySelector("[data-pencil-trail]")).pointerEvents,
    };
  });
const easel = (page) =>
  page.evaluate(() => {
    const e = [...document.querySelectorAll("[data-easel]")].find((x) => x.getBoundingClientRect().width > 0);
    const r = e.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height * 0.3 };
  });

// ---- the corridor: plain cursor ----
{
  const { ctx, page } = await fresh();
  await page.goto(base + "/");
  await page.waitForTimeout(2500);
  for (const [x, y] of [[300, 300], [700, 450], [1100, 380]]) await page.mouse.move(x, y, { steps: 6 });
  await page.waitForTimeout(200);
  let p = await pen(page);
  check("moving over the corridor keeps the normal cursor (no pencil)", !p.on && !p.shown && p.bodyCursor !== "none", JSON.stringify(p));
  const door = await page.evaluate(() => {
    const d = [...document.querySelectorAll("a[data-door]")].find((x) => x.getBoundingClientRect().width > 0);
    const r = d.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.move(door.x, door.y, { steps: 4 });
  await page.waitForTimeout(150);
  p = await pen(page);
  const cur = await page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [door.x, door.y]);
  check("over a door: the normal hand pointer, no pencil", !p.on && cur === "pointer", cur);
  check("the corridor eraser is gone", (await page.locator("[class*=eraserButton], [class*=eraserTools]").count()) === 0);
  await page.mouse.down();
  await page.mouse.up();
  check("clicking leaves no pencil tick", !(await pen(page)).on);

  // ---- the doodle board: the pencil comes out ----
  const e = await easel(page);
  await page.mouse.move(e.x, e.y, { steps: 3 });
  await page.mouse.click(e.x, e.y);
  await page.waitForTimeout(700);
  const cv = await page.evaluate(() => { const r = document.querySelector("[data-doodle-canvas]").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await page.mouse.move(cv.x + cv.w * 0.4, cv.y + cv.h * 0.5, { steps: 5 });
  await page.waitForTimeout(250);
  p = await pen(page);
  check("over the doodle board's sheet the pencil appears and hides the system cursor", p.on && p.shown && p.opacity > 0.9 && p.pe === "none/none", JSON.stringify(p));
  check("…with its tip on the mouse", Math.abs(p.x - (cv.x + cv.w * 0.4)) < 3 && Math.abs(p.y - (cv.y + cv.h * 0.5)) < 3, `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  await page.mouse.down();
  await page.mouse.move(cv.x + cv.w * 0.6, cv.y + cv.h * 0.55, { steps: 8 });
  await page.mouse.up();
  check("drawing on the board still works", await page.evaluate(() => { const c = document.querySelector("[data-doodle-canvas]"); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 40) n++; return n > 20; }));
  await shot(page, "board", { x: cv.x - 40, y: cv.y - 40, width: cv.w + 80, height: Math.min(cv.h + 80, 820 - cv.y) });
  const done = await page.evaluate(() => { const r = document.querySelector("[data-doodle-done]").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.move(done.x, done.y, { steps: 5 });
  await page.waitForTimeout(150);
  p = await pen(page);
  check("off the sheet (on the board's buttons) the normal cursor is back", !p.on && !p.shown, JSON.stringify(p));
  await page.mouse.click(done.x, done.y);
  await page.waitForTimeout(400);
  await page.mouse.move(400, 400, { steps: 4 });
  check("with the board closed the corridor has the normal cursor again", !(await pen(page)).on);
  await ctx.close();
}

// ---- rooms: plain cursor ----
for (const room of ["/about", "/work", "/contact"]) {
  const { ctx, page } = await fresh();
  await page.goto(base + room);
  await page.waitForTimeout(1500);
  for (const [x, y] of [[300, 300], [800, 500]]) await page.mouse.move(x, y, { steps: 5 });
  await page.waitForTimeout(150);
  const p = await pen(page);
  check(`${room}: the normal cursor, no pencil`, !p.on && !p.shown && p.bodyCursor !== "none", JSON.stringify(p));
  await ctx.close();
}

// ---- touch: never a pencil ----
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(base + "/");
  await page.waitForTimeout(1500);
  await page.touchscreen.tap(200, 400);
  await page.waitForTimeout(200);
  check("touch: no pencil", !(await pen(page)).on);
  await ctx.close();
}

await browser.close();
const fails = results.filter((r) => r.startsWith("FAIL"));
console.log(results.join("\n"));
check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(errors.length ? "FAIL  no console errors  — " + errors.slice(0, 3).join(" | ") : "PASS  no console errors");
console.log(`\n${results.length - fails.length - (errors.length ? 1 : 0)}/${results.length} passed`);
