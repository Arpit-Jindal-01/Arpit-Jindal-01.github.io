// Colour reveal, stage 3: walls, ceiling, floor, end wall, window, rug, frames, lamps and plant.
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
  await page.waitForTimeout(800);
  return { ctx, page };
}
const SVG = `#corridor-stage svg[data-cam]`;
const visibleSvg = (page) =>
  page.evaluate((sel) => [...document.querySelectorAll(sel)].findIndex((s) => s.getBoundingClientRect().width > 0), SVG);
const regionIds = (page) =>
  page.evaluate((sel) => {
    const svg = [...document.querySelectorAll(sel)].find((s) => s.getBoundingClientRect().width > 0);
    return [...svg.querySelectorAll("[data-region]")].map((g) => g.dataset.region);
  }, SVG);
const lit = (page) =>
  page.evaluate((sel) => {
    const svg = [...document.querySelectorAll(sel)].find((s) => s.getBoundingClientRect().width > 0);
    const regions = [...svg.querySelectorAll("[data-region-wash]")].filter((g) => parseFloat(getComputedStyle(g).opacity) > 0.02).map((g) => g.dataset.regionWash);
    const doors = [...svg.querySelectorAll("[data-door-art][data-active]")].map((g) => g.dataset.doorArt);
    return { regions, doors };
  }, SVG);
// a point on screen where this region (and nothing above it) is under the pointer
const pointIn = (page, id) =>
  page.evaluate(([sel, id]) => {
    const svg = [...document.querySelectorAll(sel)].find((s) => s.getBoundingClientRect().width > 0);
    const g = svg.querySelector(`[data-region="${id}"]`);
    const boxes = [...g.querySelectorAll("polygon")].map((p) => p.getBoundingClientRect());
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const b of boxes)
      for (let i = 0; i < 600; i++) {
        const x = b.x + rnd() * b.width;
        const y = b.y + rnd() * b.height;
        if (x < 1 || y < 70 || x > innerWidth - 1 || y > innerHeight - 70) continue;
        // a couple of pixels clear of the edge all round: the real pointer lands on whole pixels
        const at = (dx, dy) => document.elementFromPoint(x + dx, y + dy)?.closest("[data-region]")?.dataset.region === id;
        if (at(0, 0) && at(-2, -2) && at(2, -2) && at(-2, 2) && at(2, 2)) return [x, y];
      }
    return null;
  }, [SVG, id]);
const chromaGain = (page, a, b) =>
  page.evaluate(async ([u1, u2]) => {
    const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
    const [i1, i2] = await Promise.all([load(u1), load(u2)]);
    const c = document.createElement("canvas");
    c.width = i1.width; c.height = i1.height;
    const x = c.getContext("2d");
    x.drawImage(i1, 0, 0); const d1 = x.getImageData(0, 0, c.width, c.height).data;
    x.drawImage(i2, 0, 0); const d2 = x.getImageData(0, 0, c.width, c.height).data;
    const ch = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
    let n = 0;
    for (let i = 0; i < d1.length; i += 4) if (ch(d2, i) - ch(d1, i) > 18) n++;
    return n;
  }, ["data:image/png;base64," + a.toString("base64"), "data:image/png;base64," + b.toString("base64")]);
// a small square (2·half px) at the centre of a polygon in the visible drawing; perspective shapes are
// slanted, so their bounding boxes would take in the surfaces around them
const boxOf = (page, selector, half = 8) =>
  page.evaluate(([sel, q, k]) => {
    const svg = [...document.querySelectorAll(sel)].find((s) => s.getBoundingClientRect().width > 0);
    const poly = svg.querySelector(q);
    const m = poly.getScreenCTM();
    const ps = [...poly.points].map((p) => [p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f]);
    const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length;
    const cy = ps.reduce((a, p) => a + p[1], 0) / ps.length;
    return { x: cx - k, y: cy - k, width: 2 * k, height: 2 * k };
  }, [SVG, selector, half]);
const away = async (page) => {
  // rest the pointer on the header logo: on the page, but over no region or door
  const at = await page.evaluate(() => {
    const a = [...document.querySelectorAll("header a")].find((e) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && b.top >= 0 && b.left >= 0;
    });
    const b = a.getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2];
  });
  await page.mouse.move(at[0], at[1], { steps: 3 });
  await page.waitForTimeout(900);
};

for (const [name, vp] of [["desktop", { width: 1440, height: 900 }], ["portrait", { width: 820, height: 1180 }]]) {
  const { ctx, page } = await fresh({ viewport: vp });
  const ids = await regionIds(page);
  check(`${name}: regions present`, ids.length >= 12, ids.join(" "));
  check(`${name}: all start in graphite`, (await lit(page)).regions.length === 0);
  for (const id of ids) {
    let pt = await pointIn(page, id);
    // portrait faces one wall at a time: what is behind you is reached by turning round
    if (!pt && name === "portrait") {
      await page.getByRole("button", { name: /Turn around/ }).click();
      await page.waitForTimeout(800);
      pt = await pointIn(page, id);
    }
    if (!pt) {
      check(`${name}: ${id} reachable by pointer`, false);
      continue;
    }
    await page.mouse.move(pt[0], pt[1]);
    await page.waitForTimeout(850);
    const l = await lit(page);
    check(`${name}: ${id} colours alone`, l.regions.length === 1 && l.regions[0] === id && l.doors.length === 0, JSON.stringify(l));
    if (name === "desktop") await page.screenshot({ path: path.join(here, "screens", `regions-${id}.png`) });
  }
  await away(page);
  check(`${name}: leaving returns everything to graphite`, (await lit(page)).regions.length === 0);
  await ctx.close();
}

// no spill: things in front keep their own look while the surface behind is coloured
{
  const { ctx, page } = await fresh();
  const cases = [
    ["floor", '[data-region="rug"] polygon', 20, "rug"],
    ["wall-left", '[data-door-art="work"] [data-leaf-body]', 20, "WORK door leaf"],
    ["end-wall", '[data-region="window"] polygon', 20, "window glass"],
    ["end-wall", '[data-region="plant"] polygon', 5, "plant pot"],
  ];
  for (const [id, q, inset, what] of cases) {
    const clip = await boxOf(page, q, inset);
    const before = await page.screenshot({ clip });
    const pt = await pointIn(page, id);
    await page.mouse.move(pt[0], pt[1]);
    await page.waitForTimeout(850);
    const n = await chromaGain(page, before, await page.screenshot({ clip }));
    check(`colouring the ${id} leaves the ${what} alone`, n === 0, `${n} px gained colour`);
    await away(page);
  }
  // control: the region itself does gain colour
  // the end wall faces the camera, so its box is exact; sample open wall left of the window and below its sill
  const clip = await page.evaluate((sel) => {
    const svg = [...document.querySelectorAll(sel)].find((s) => s.getBoundingClientRect().width > 0);
    const b = svg.querySelector('[data-region="end-wall"] polygon').getBoundingClientRect();
    return { x: b.x + b.width * 0.12 - 30, y: b.y + b.height * 0.82 - 30, width: 60, height: 60 };
  }, SVG);
  const before = await page.screenshot({ clip });
  const pt = await pointIn(page, "end-wall");
  await page.mouse.move(pt[0], pt[1]);
  await page.waitForTimeout(850);
  const n = await chromaGain(page, before, await page.screenshot({ clip }));
  check("control: the end wall itself gains colour", n > 1500, `${n} px of 3600`);

  // hand-over between a region and a door
  const door = await page.evaluate(() => {
    const a = [...document.querySelectorAll("a[data-door=work] polygon")].find((p) => p.getBoundingClientRect().width > 0);
    const b = a.getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2];
  });
  const wall = await pointIn(page, "wall-left");
  await page.mouse.move(wall[0], wall[1]);
  await page.waitForTimeout(700);
  await page.mouse.move(door[0], door[1], { steps: 5 });
  await page.waitForTimeout(800);
  let l = await lit(page);
  check("wall → door: the door takes the colour, the wall lets go", l.regions.length === 0 && l.doors.join() === "work", JSON.stringify(l));
  await page.mouse.move(wall[0], wall[1], { steps: 5 });
  await page.waitForTimeout(800);
  l = await lit(page);
  check("door → wall: the wall takes it back", l.regions.join() === "wall-left" && l.doors.length === 0, JSON.stringify(l));
  await ctx.close();
}

// keyboard: one tab stop after the doors, arrows move, focus outline visible
{
  const { ctx, page } = await fresh();
  let tabs = 0;
  let onPill = false;
  for (; tabs < 20 && !onPill; tabs++) {
    await page.keyboard.press("Tab");
    onPill = await page.evaluate(() => !!document.activeElement?.closest('[role="toolbar"]'));
  }
  check("keyboard: the colour pill is reachable by Tab", onPill, `${tabs} tabs`);
  const doorsFirst = await page.evaluate(() => {
    const links = [...document.querySelectorAll("a[data-door]")].filter((a) => a.getBoundingClientRect().width > 0);
    const bar = document.activeElement.closest('[role="toolbar"]');
    return links.every((a) => a.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  check("keyboard: doors come before the pill in tab order", doorsFirst);
  await page.waitForTimeout(800);
  const first = await page.evaluate(() => document.activeElement.textContent);
  let l = await lit(page);
  check("keyboard: focus colours the first region", l.regions.length === 1, `${first} → ${l.regions}`);
  check("keyboard: focused region is outlined", await page.evaluate(() => {
    const svg = [...document.querySelectorAll("#corridor-stage svg[data-cam]")].find((s) => s.getBoundingClientRect().width > 0);
    const r = svg.querySelector("[data-region][data-focus] polygon[class*=regionRing]");
    return !!r && parseFloat(getComputedStyle(r).opacity) === 1;
  }));
  check("keyboard: pill shows the region's name", await page.evaluate(() => document.activeElement.getBoundingClientRect().width > 40));
  await page.screenshot({ path: path.join(here, "screens", "regions-keyboard.png") });
  const was = l.regions[0];
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(800);
  l = await lit(page);
  check("keyboard: arrow moves the colour on", l.regions.length === 1 && l.regions[0] !== was, `${was} → ${l.regions}`);
  check("keyboard: one tab stop only", await page.evaluate(() =>
    [...document.activeElement.closest('[role="toolbar"]').querySelectorAll("button")].filter((b) => b.tabIndex === 0).length === 1));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(800);
  check("keyboard: Enter turns the colour off", (await lit(page)).regions.length === 0 &&
    (await page.evaluate(() => document.activeElement.getAttribute("aria-pressed"))) === "false");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(800);
  check("keyboard: Enter turns it back on", (await lit(page)).regions.length === 1);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(800);
  check("keyboard: leaving the pill returns to graphite", (await lit(page)).regions.length === 0);
  await ctx.close();
}

// phone: tap to colour, tap again to let go, tap another to switch; doors and regions share one colour
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const floor = await pointIn(page, "floor");
  const wall = await pointIn(page, "wall-left"); // the wall a phone faces first
  await page.touchscreen.tap(...floor);
  await page.waitForTimeout(850);
  check("phone: tap colours the floor", (await lit(page)).regions.join() === "floor");
  await page.screenshot({ path: path.join(here, "screens", "regions-phone-floor.png") });
  await page.touchscreen.tap(...floor);
  await page.waitForTimeout(850);
  check("phone: second tap lets it go", (await lit(page)).regions.length === 0);
  await page.touchscreen.tap(...floor);
  await page.waitForTimeout(500);
  await page.touchscreen.tap(...wall);
  await page.waitForTimeout(850);
  check("phone: tapping another region switches", (await lit(page)).regions.join() === "wall-left");
  const door = await page.evaluate(() => {
    const a = [...document.querySelectorAll("a[data-door=achievements] polygon")].find((p) => p.getBoundingClientRect().width > 0);
    const b = a.getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2];
  });
  await page.touchscreen.tap(...door);
  await page.waitForTimeout(850);
  let l = await lit(page);
  check("phone: tapping a door moves the colour to it", l.regions.length === 0 && l.doors.join() === "achievements" && page.url() === base + "/", JSON.stringify(l));
  await page.touchscreen.tap(...floor);
  await page.waitForTimeout(850);
  l = await lit(page);
  check("phone: tapping a region takes it back from the door", l.regions.join() === "floor" && l.doors.length === 0, JSON.stringify(l));
  check("phone: nothing navigated", page.url() === base + "/", page.url());
  await ctx.close();
}

// reduced motion
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  const pt = await pointIn(page, "ceiling");
  await page.mouse.move(pt[0], pt[1]);
  await page.waitForTimeout(850);
  check("reduced motion: regions still colour in", (await lit(page)).regions.join() === "ceiling");
  await ctx.close();
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
