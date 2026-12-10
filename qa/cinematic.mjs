// Stage 4: the intro (A–C) and the cinematic door sequence (D–F), desktop, phone and reduced motion.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const shot = (p, n) => p.screenshot({ path: path.join(here, "screens", `cine-${n}.png`) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}, skipIntro = false) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  if (skipIntro) await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  return { ctx, page };
}
const lit = (page) =>
  page.evaluate(() => ({
    regions: [...new Set([...document.querySelectorAll("[data-region-wash]")].filter((g) => parseFloat(getComputedStyle(g).opacity) > 0.02).map((g) => g.dataset.regionWash))],
    doors: [...new Set([...document.querySelectorAll("[data-door-art][data-active]")].map((g) => g.dataset.doorArt))],
  }));
const doorCentre = (page, slug) =>
  page.evaluate((slug) => {
    const b = [...document.querySelectorAll(`a[data-door=${slug}] polygon`)].find((p) => p.getBoundingClientRect().width > 0).getBoundingClientRect();
    return [b.x + b.width / 2, b.y + b.height / 2];
  }, slug);

// ---- A–C: the intro, desktop ----
{
  const { ctx, page } = await fresh();
  await page.waitForTimeout(500);
  const border = await page.evaluate(() => [...document.querySelectorAll("[data-a^=border]")].map((r) => parseFloat(getComputedStyle(r).strokeDashoffset)));
  check("A: the border is drawing itself early on", border.length === 2 && border[0] > 0 && border[0] < 1, border.join(","));
  await page.waitForTimeout(1600);
  const done = await page.evaluate(() => [...document.querySelectorAll("[data-a^=border]")].map((r) => parseFloat(getComputedStyle(r).strokeDashoffset)));
  check("A: the border finishes", done.every((v) => v === 0), done.join(","));
  await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-a=signature]")).opacity === "1", null, { timeout: 15000 });
  await page.waitForTimeout(500);
  const mid = await page.evaluate(() => getComputedStyle(document.querySelector("[data-a=signature-ink]")).clipPath);
  check("A: the name is being written left to right", /inset\(-40% (?!-4%)/.test(mid), mid);
  await page.waitForTimeout(1900);
  const sig = await page.evaluate(() => ({
    clip: getComputedStyle(document.querySelector("[data-a=signature-ink]")).clipPath,
    swash: parseFloat(getComputedStyle(document.querySelector("[data-a=flourish]")).strokeDashoffset),
  }));
  check("A: the name is written in full, swash drawn", /^inset\(-40% -4%( -40% -4%)?\)$/.test(sig.clip) && sig.swash === 0, JSON.stringify(sig));
  await shot(page, "A-sheet");

  // the mouse rests where the button was: nothing may colour itself in when the corridor appears
  const btn = page.getByRole("button", { name: /enter my world/i });
  await page.evaluate(() => {
    window.__f = [];
    let last = performance.now();
    const tick = (t) => {
      window.__f.push(t - last);
      last = t;
      if (window.__f.length < 240) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await btn.click();
  await page.waitForTimeout(1100);
  const drawing = await page.evaluate(() => [...document.querySelectorAll("path[data-draw]")].filter((p) => p.getBoundingClientRect().width > 0).map((p) => parseFloat(p.style.strokeDashoffset)));
  check("B: the corridor is being pencilled in", drawing.some((v) => v > 0.02 && v < 0.98), `${drawing.filter((v) => v > 0.02 && v < 0.98).length} lines mid-stroke`);
  await shot(page, "B-drawing");
  await page.waitForTimeout(1300);
  const sun = await page.evaluate(() => {
    const g = [...document.querySelectorAll("[data-layer=sun]")].find((x) => x.getBoundingClientRect().width > 0);
    return { op: parseFloat(getComputedStyle(g).opacity), dust: document.querySelectorAll("[data-layer=dust] circle").length };
  });
  check("C: sunlight is coming in", sun.op > 0.2, JSON.stringify(sun));
  check("C: graphite dust in the beam", sun.dust > 10, `${sun.dust} specks`);
  await shot(page, "C-sun");
  const f = await page.evaluate(() => window.__f);
  const s = [...f].sort((a, b) => a - b);
  results.push(`INFO  enter frame times (headless): median ${s[s.length >> 1].toFixed(1)} ms, p95 ${s[Math.floor(s.length * 0.95)].toFixed(1)} ms`);
  await page.waitForTimeout(9000);
  const rest = await page.evaluate(() => ({
    dust: document.querySelectorAll("[data-layer=dust] circle").length,
    dashes: [...document.querySelectorAll("path[data-draw]")].filter((p) => p.style.strokeDasharray || p.hasAttribute("pathLength")).length,
    sun: [...document.querySelectorAll("[data-layer=sun]")].every((g) => !g.style.transform && !g.style.opacity),
    stage: document.getElementById("corridor-stage").style.transform,
  }));
  check("C: the dust settles and is gone (no loop)", rest.dust === 0, `${rest.dust} left`);
  check("B: drawing aids removed once drawn", rest.dashes === 0 && !rest.stage, JSON.stringify(rest));
  check("C: sunlight at rest", rest.sun);
  check("resting mouse coloured nothing after the intro", (await lit(page)).regions.length === 0, JSON.stringify(await lit(page)));
  await page.mouse.move(700, 820, { steps: 4 });
  await page.waitForTimeout(800);
  check("moving the mouse afterwards does colour", (await lit(page)).regions.length > 0, JSON.stringify(await lit(page)));
  await shot(page, "C-rest");
  await ctx.close();
}

// ---- D–F: door, room, back ----
{
  const { ctx, page } = await fresh({}, true);
  await page.waitForTimeout(900);
  const c = await doorCentre(page, "work");
  await page.mouse.move(c[0], c[1], { steps: 3 });
  await page.waitForTimeout(900);
  const d = await page.evaluate(() => {
    const vis = (q) => [...document.querySelectorAll(q)].filter((e) => e.closest("svg").getBoundingClientRect().width > 0);
    const ink = (slug) => getComputedStyle(vis(`[data-room=${slug}] [data-note=ink]`)[0]).clipPath;
    return {
      inkWork: ink("work"),
      inkAbout: ink("about"),
      light: parseFloat(getComputedStyle(vis("[data-door-art=work] [data-room-light]")[0]).opacity),
      arrow: parseFloat(getComputedStyle(vis("[data-door-art=work] [data-arrow]")[0]).strokeDashoffset),
    };
  });
  check("D: the lit door's label is written over in ink", /^inset\(-30% -2%( -30% -2%)?\)$/.test(d.inkWork), d.inkWork);
  check("D: other labels stay pencil", d.inkAbout.includes("100%"), d.inkAbout);
  check("D: light glows behind the lit door", d.light > 0.5, String(d.light));
  check("D: terracotta arrow drawn on the floor", d.arrow === 0);
  await shot(page, "D-hover");

  const trace = page.evaluate(
    () =>
      new Promise((res) => {
        const out = [];
        const t0 = performance.now();
        const tick = () => {
          const v = document.getElementById("door-veil");
          if (v) {
            const cs = getComputedStyle(v);
            out.push({ op: +cs.opacity, bg: cs.backgroundColor, glow: v.firstElementChild ? +getComputedStyle(v.firstElementChild).opacity : 0 });
          }
          if (performance.now() - t0 < 4500 && location.pathname === "/") requestAnimationFrame(tick);
          else res(out);
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.mouse.click(c[0], c[1]);
  await page.waitForTimeout(650);
  await shot(page, "E-portal");
  const tr = await trace;
  const grey = tr.filter((x) => x.op > 0.5 && /rgba\(.*, 0(\.\d+)?\)$/.test(x.bg));
  check("E: warm light fills the doorway", Math.max(...tr.map((x) => x.glow)) > 0.9);
  check("E: no see-through grey frame in the hand-off", grey.length === 0, grey.slice(0, 2).map((x) => x.bg).join(" "));
  await page.waitForURL("**/work");
  await page.waitForTimeout(900);
  check("E: the room arrives", (await page.locator("h1").innerText()).toLowerCase().includes("work"));
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(500);
  const back = page.getByRole("link", { name: /back to corridor/i });
  check("F: Back to corridor stays on screen after scrolling", await back.evaluate((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; }));
  await back.click();
  await page.waitForURL(base + "/");
  await page.waitForTimeout(250);
  const reversing = await page.evaluate(() => document.getElementById("corridor-stage").style.transform);
  check("F: the camera steps back out of the doorway", /scale|matrix/.test(reversing), reversing);
  await page.waitForTimeout(1600);
  check("F: the corridor is back in graphite", JSON.stringify(await lit(page)) === '{"regions":[],"doors":[]}', JSON.stringify(await lit(page)));
  check("F: the door closed again", await page.evaluate(() => {
    const leaf = [...document.querySelectorAll("[data-door-art=work] [data-leaf-body]")].find((p) => p.closest("svg").getBoundingClientRect().width > 0);
    const spill = leaf.closest("[data-door-art]").querySelector("[data-spill]");
    return parseFloat(spill.style.opacity || "0") < 0.01;
  }));
  await shot(page, "F-back");
  await ctx.close();
}

// ---- phone: intro, two taps into a room, back ----
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: /enter my world/i }).tap();
  await page.waitForTimeout(1200);
  await shot(page, "phone-B");
  await page.waitForTimeout(4500);
  check("phone: intro lands in the corridor", (await page.locator("[data-intro-sheet]").count()) === 0);
  check("phone: nothing coloured by the tap on Enter", (await lit(page)).regions.length === 0, JSON.stringify(await lit(page)));
  await shot(page, "phone-C");
  const c = await doorCentre(page, "toolbox");
  await page.touchscreen.tap(...c);
  await page.waitForTimeout(700);
  check("phone: first tap lights the door", (await lit(page)).doors.join() === "toolbox");
  await page.touchscreen.tap(...c);
  await page.waitForURL("**/toolbox");
  await page.waitForTimeout(800);
  const back = page.getByRole("link", { name: /back to corridor/i });
  check("phone: Back to corridor visible in the room", await back.isVisible());
  await back.tap();
  await page.waitForURL(base + "/");
  await page.waitForTimeout(1800);
  check("phone: back in graphite", JSON.stringify(await lit(page)) === '{"regions":[],"doors":[]}', JSON.stringify(await lit(page)));
  await ctx.close();
}

// ---- reduced motion: everything there at once, no dust, no camera move ----
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.waitForTimeout(300);
  const a = await page.evaluate(() => ({
    border: [...document.querySelectorAll("[data-a^=border]")].map((r) => parseFloat(getComputedStyle(r).strokeDashoffset)),
    sig: getComputedStyle(document.querySelector("[data-a=signature]")).opacity,
  }));
  check("reduced motion: border and name already there", a.border.every((v) => v === 0) && a.sig === "1", JSON.stringify(a));
  await page.getByRole("button", { name: /enter my world/i }).click();
  await page.waitForTimeout(700);
  check("reduced motion: no dust, no drawing", await page.evaluate(() =>
    document.querySelectorAll("[data-layer=dust] circle").length === 0 && [...document.querySelectorAll("path[data-draw]")].every((p) => !p.style.strokeDasharray)));
  const c = await doorCentre(page, "about");
  await page.mouse.move(c[0], c[1], { steps: 3 });
  await page.waitForTimeout(700);
  check("reduced motion: hover still lights the door", (await lit(page)).doors.join() === "about");
  await page.mouse.click(c[0], c[1]);
  await page.waitForURL("**/about");
  check("reduced motion: door still opens the room", true);
  await ctx.close();
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
const r = results.filter((x) => !x.startsWith("INFO"));
console.log(`\n${r.filter((x) => x.startsWith("PASS")).length}/${r.length} passed`);
