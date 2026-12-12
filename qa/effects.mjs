// Effects 3–5 and the doodle board, together: page turns, lighting, door personalities, the board.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const shot = (p, n, clip) => p.screenshot({ path: path.join(here, "screens", `fx-${n}.png`), ...(clip ? { clip } : {}) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });
const SLUGS = ["work", "journey", "achievements", "about", "toolbox", "contact"];

async function fresh(opts = {}, pre) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  if (pre) await ctx.addInitScript(pre);
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/");
  await page.waitForTimeout(1000);
  return { ctx, page };
}
const doorAt = (page, slug) =>
  page.evaluate((slug) => {
    const r = [...document.querySelectorAll(`a[data-door=${slug}] polygon`)].find((x) => x.getBoundingClientRect().width > 0).getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, slug);
const park = async (page) => {
  const r = await page.locator('header a[aria-label^="APJ"]').boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 2 });
  await page.waitForTimeout(700);
};
// how visible each door's personality is right now
const extras = (page) =>
  page.evaluate(() => {
    const vis = (q) => [...document.querySelectorAll(q)].filter((e) => e.closest("svg").getBoundingClientRect().width > 0);
    const op = (e) => (e ? parseFloat(getComputedStyle(e).opacity) : -1);
    return {
      work: op(vis("[data-door-art=work] [class*=xThumbs]")[0]),
      workLeaf: getComputedStyle(vis("[data-door-art=work] [data-leaf-body]")[0]).fill,
      about: op(vis("[data-door-art=about] [class*=xDesk]")[0]),
      aboutLight: op(vis("[data-door-art=about] [data-room-light]")[0]),
      journey: parseFloat(getComputedStyle(vis("[data-door-art=journey] [class*=xLine]")[0]).strokeDashoffset),
      toolbox: op(vis("[data-door-art=toolbox] [class*=xIcon]:not([class*=xIcons])")[2]),
      achievements: op(vis("[data-door-art=achievements] [class*=xCertFill]")[0]),
      star: parseFloat(getComputedStyle(vis("[data-door-art=achievements] [class*=xStar]")[0]).strokeDashoffset),
      contact: op(vis("[data-door-art=contact] [class*=xEnvelope]")[0]),
      note: op(vis("[data-door-art=contact] [class*=xNote]")[0]),
    };
  });
// the Work door's leaf, tinted terracotta: red clearly above blue
const warmLeaf = (c) => {
  const n = (c.match(/[\d.]+/g) || []).map(Number);
  const [r, , b] = c.startsWith("color(") ? n.map((v) => v * 255) : n;
  return r - b > 25;
};
const ON = {
  work: (x) => x.work > 0.9 && warmLeaf(x.workLeaf),
  about: (x) => x.about > 0.9 && x.aboutLight > 0.6,
  journey: (x) => x.journey < 0.05,
  toolbox: (x) => x.toolbox > 0.8,
  achievements: (x) => x.achievements > 0.6 && x.star < 0.05,
  contact: (x) => x.contact > 0.9 && x.note > 0.9,
};
const OFF = {
  work: (x) => x.work < 0.05,
  about: (x) => x.about < 0.05,
  journey: (x) => x.journey > 0.95,
  toolbox: (x) => x.toolbox < 0.05,
  achievements: (x) => x.achievements < 0.05,
  contact: (x) => x.contact < 0.05,
};

// ---- door personalities: each door, alone ----
{
  const { ctx, page } = await fresh();
  await park(page);
  const rest = await extras(page);
  check("at rest every door is plain pencil", SLUGS.every((s) => OFF[s](rest)), JSON.stringify(rest));
  for (const s of SLUGS) {
    const c = await doorAt(page, s);
    await page.mouse.move(c[0], c[1], { steps: 4 });
    await page.waitForTimeout(1300);
    const x = await extras(page);
    const others = SLUGS.filter((o) => o !== s && !OFF[o](x));
    check(`${s}: its own hover personality, and only its own`, ON[s](x) && others.length === 0, others.length ? `also on: ${others}` : JSON.stringify(x));
    const lit = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-door-art][data-active]")].map((g) => g.dataset.doorArt))]);
    const note = await page.evaluate((s) => {
      const t = [...document.querySelectorAll(`[data-note-for=${s}] [data-note=ink]`)].find((e) => e.closest("svg").getBoundingClientRect().width > 0);
      return { text: t?.textContent, clip: t && getComputedStyle(t).clipPath };
    }, s);
    check(`${s}: the door lights and its note is inked as before`, lit.join() === s && /-2%/.test(note.clip ?? ""), `${lit} · “${note.text}”`);
    const r = await page.evaluate((s) => {
      const b = [...document.querySelectorAll(`[data-door-art=${s}]`)].find((e) => e.closest("svg").getBoundingClientRect().width > 0).getBoundingClientRect();
      return { x: b.x - 120, y: b.y - 120, width: b.width + 240, height: b.height + 200 };
    }, s);
    await shot(page, `door-${s}`, { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(r.width, 1440 - Math.max(0, r.x)), height: Math.min(r.height, 900 - Math.max(0, r.y)) });
  }
  const notes = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-note=pencil]")].map((t) => t.textContent))]);
  check("door notes read as in the brief", ["Things I've built", "A little about me", "Where it started", "Tools of my trade", "Milestones", "Let's connect"].every((n) => notes.includes(n)), notes.join(" | "));
  await park(page);
  const after = await extras(page);
  check("leaving a door puts its personality away", SLUGS.every((s) => OFF[s](after)), JSON.stringify(after));
  await ctx.close();
}

// ---- clicking: each door plays its send-off, opens, turns the page, and comes back ----
for (const s of SLUGS) {
  const { ctx, page } = await fresh();
  const c = await doorAt(page, s);
  await page.mouse.move(c[0], c[1], { steps: 3 });
  await page.waitForTimeout(700);
  await page.mouse.click(c[0], c[1]);
  await page.waitForTimeout(330);
  const go = await page.evaluate((s) => [...document.querySelectorAll(`[data-door-art=${s}]`)].some((g) => g.hasAttribute("data-go")), s);
  const sendOff = await page.evaluate((s) => {
    const vis = (q) => [...document.querySelectorAll(q)].filter((e) => e.closest("svg").getBoundingClientRect().width > 0);
    const g = vis(`[data-door-art=${s}]`)[0];
    if (s === "journey") return getComputedStyle(g.querySelector("[class*=xLine]")).stroke;
    if (s === "toolbox") return getComputedStyle(g.querySelector("[class*=xIcon]:not([class*=xIcons])")).transform;
    if (s === "contact") return getComputedStyle(g.querySelector("[class*=xEnvFlapOpen]")).opacity;
    if (s === "achievements") return getComputedStyle(g.querySelector("[class*=xCertFill]")).opacity;
    if (s === "about") return getComputedStyle(g.querySelector("[data-room-light]")).opacity;
    return "ok";
  }, s);
  const sendOk = { journey: /183, 120, 91/.test(sendOff), toolbox: sendOff !== "none", contact: sendOff === "1", achievements: parseFloat(sendOff) > 0.85, about: parseFloat(sendOff) > 0.9, work: true }[s];
  check(`${s}: click plays its own send-off before the door opens`, go && sendOk, `${sendOff}`);
  // the page turn on arrival
  const turn = page.evaluate(
    () =>
      new Promise((res) => {
        const seen = [];
        const t0 = performance.now();
        const tick = () => {
          const v = document.getElementById("door-veil");
          if (v) {
            const m = getComputedStyle(v).transform;
            if (m !== "none") {
              const d = new DOMMatrix(m);
              seen.push({ ry: Math.round((Math.asin(Math.max(-1, Math.min(1, -d.m13))) * 180) / Math.PI), op: +getComputedStyle(v).opacity, path: location.pathname });
            }
          }
          if (performance.now() - t0 < 4000) requestAnimationFrame(tick);
          else res(seen);
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.waitForURL("**/" + s, { timeout: 6000 }).catch(() => {});
  const seen = await turn.catch(() => []);
  const inRoom = seen.filter((x) => x.path === "/" + s);
  check(`${s}: the room arrives by a sketchbook page turning away`, page.url().endsWith("/" + s) && inRoom.some((x) => Math.abs(x.ry) > 20 && x.op > 0.5), `${inRoom.length} turning frames, up to ${Math.max(0, ...inRoom.map((x) => Math.abs(x.ry)))}°`);
  await page.waitForTimeout(600);
  const veil = await page.evaluate(() => {
    const v = document.getElementById("door-veil");
    return v ? { op: getComputedStyle(v).opacity, pe: getComputedStyle(v).pointerEvents } : null;
  });
  check(`${s}: the page is gone and never takes the mouse`, !veil || (veil.op === "0" && veil.pe === "none"), JSON.stringify(veil));
  if (s === "work" || s === "contact") {
    // back: a page turns over the room, then the corridor walks out of the doorway
    const back = page.getByRole("link", { name: /back to corridor/i });
    await back.click();
    await page.waitForTimeout(350);
    const mid = await page.evaluate(() => {
      const v = document.getElementById("door-veil");
      const d = new DOMMatrix(getComputedStyle(v).transform);
      return { path: location.pathname, op: +getComputedStyle(v).opacity, turned: Math.abs(d.m13) > 0.05 };
    });
    check(`${s}: Back to corridor turns a page back over the room first`, mid.path === "/" + s && mid.op === 1 && mid.turned, JSON.stringify(mid));
    await page.waitForURL(base + "/", { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(250);
    const out = await page.evaluate(() => document.getElementById("corridor-stage").style.transform);
    check(`${s}: …then the corridor walks out of the doorway`, /scale|matrix/.test(out), out);
    await page.waitForTimeout(1800);
    const settled = await page.evaluate(() => ({
      veil: getComputedStyle(document.getElementById("door-veil")).opacity,
      go: document.querySelectorAll("[data-go]").length,
      lit: document.querySelectorAll("[data-door-art][data-active]").length,
    }));
    check(`${s}: back in the corridor, ready for another door`, settled.veil === "0" && settled.go === 0 && settled.lit === 0, JSON.stringify(settled));
  }
  await ctx.close();
}

// ---- browser back and direct links ----
{
  const { ctx, page } = await fresh();
  const c = await doorAt(page, "toolbox");
  await page.mouse.move(c[0], c[1], { steps: 3 });
  await page.mouse.click(c[0], c[1]);
  await page.waitForURL("**/toolbox");
  await page.waitForTimeout(1500);
  await page.goBack();
  await page.waitForURL(base + "/");
  await page.waitForTimeout(2200);
  const ok = await page.evaluate(() => ({ veil: getComputedStyle(document.getElementById("door-veil")).opacity, doors: document.querySelectorAll("a[data-door]").length }));
  check("browser Back from a room lands in the corridor, nothing left covering it", ok.veil === "0" && ok.doors === 12, JSON.stringify(ok));
  await page.goForward();
  await page.waitForURL("**/toolbox");
  await page.waitForTimeout(800);
  check("browser Forward returns to the room", (await page.locator("h1").innerText()).length > 0);
  await page.goto(base + "/journey");
  await page.waitForTimeout(900);
  const direct = await page.evaluate(() => ({ veil: document.getElementById("door-veil") ? getComputedStyle(document.getElementById("door-veil")).opacity : "none", h1: document.querySelector("h1")?.textContent }));
  check("a direct link to a room opens it straight away", direct.veil === "none" || direct.veil === "0", JSON.stringify(direct));
  await ctx.close();
}

// ---- reduced motion: no page turn, a short fade ----
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  const c = await doorAt(page, "about");
  await page.mouse.move(c[0], c[1], { steps: 2 });
  await page.mouse.click(c[0], c[1]);
  await page.waitForURL("**/about");
  await page.waitForTimeout(100);
  const t = await page.evaluate(() => getComputedStyle(document.getElementById("door-veil")).transform);
  check("reduced motion: no page turn", t === "none", t);
  await page.getByRole("link", { name: /back to corridor/i }).click();
  await page.waitForURL(base + "/", { timeout: 3000 }).catch(() => {});
  check("reduced motion: Back to corridor goes straight back", page.url() === base + "/");
  await ctx.close();
}

// ---- lighting ----
{
  const { ctx, page } = await fresh();
  const time = () => page.evaluate(() => ({ time: document.documentElement.dataset.time, light: document.documentElement.dataset.light }));
  check("default light is the warm afternoon", JSON.stringify(await time()) === '{"time":"afternoon","light":"afternoon"}', JSON.stringify(await time()));
  const toggle = page.locator("[data-light-control] button");
  await toggle.click();
  check("the light control opens a short list", (await page.locator("#light-choices input").count()) === 5 && (await toggle.getAttribute("aria-expanded")) === "true");
  const area = { x: 200, y: 150, width: 1040, height: 650 };
  const lum = async () => {
    const b = await page.screenshot({ clip: area });
    return page.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const c = new OffscreenCanvas(img.width, img.height);
      const x = c.getContext("2d");
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height).data;
      let s = 0, r = 0, bl = 0;
      for (let i = 0; i < d.length; i += 4) { s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; r += d[i]; bl += d[i + 2]; }
      const n = d.length / 4;
      return { l: s / n, warm: (r - bl) / n };
    }, b.toString("base64"));
  };
  await park(page);
  const L = { afternoon: await lum() };
  for (const t of ["sunset", "evening", "night"]) {
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await page.locator(`#light-choices input[value=${t}]`).check();
    await park(page);
    await page.waitForTimeout(2600);
    L[t] = await lum();
    await shot(page, `light-${t}`);
  }
  check("sunset is warmer than afternoon", L.sunset.warm > L.afternoon.warm + 3, `${L.afternoon.warm.toFixed(1)} → ${L.sunset.warm.toFixed(1)}`);
  check("evening and night are progressively darker", L.afternoon.l > L.evening.l && L.evening.l > L.night.l, `${L.afternoon.l.toFixed(0)} / ${L.evening.l.toFixed(0)} / ${L.night.l.toFixed(0)}`);
  check("night is cooler than afternoon", L.night.warm < L.afternoon.warm - 4, `${L.afternoon.warm.toFixed(1)} → ${L.night.warm.toFixed(1)}`);
  check("night stays readable, not black (mean luminance > 120)", L.night.l > 120, L.night.l.toFixed(0));
  // notes stay legible at night (the names are painted on the doors, so they take the evening light like the doors do)
  const signs = await page.evaluate(() => {
    const out = [];
    for (const t of document.querySelectorAll("[data-note-for] text")) {
      if (t.closest("svg").getBoundingClientRect().width === 0) continue;
      const above = t.closest("svg").querySelector("[data-layer=time]");
      out.push(!!(above.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING));
    }
    return out;
  });
  check("night: door notes sit above the darkness", signs.length > 0 && signs.every(Boolean), `${signs.filter(Boolean).length}/${signs.length}`);
  const glow = await page.evaluate(() => [...document.querySelectorAll("[data-night-door]")].filter((g) => g.closest("svg").getBoundingClientRect().width > 0).map((g) => g.dataset.nightDoor + ":" + getComputedStyle(g).opacity));
  check("night: warm light from selected doors", glow.length === 3 && glow.every((g) => g.endsWith(":1")), glow.join(" "));
  // colour reveal still works in the dark
  await page.mouse.move(700, 780);
  await page.mouse.move(760, 790, { steps: 4 });
  await page.waitForTimeout(800);
  const wash = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-region-wash]")].filter((g) => parseFloat(getComputedStyle(g).opacity) > 0.5).map((g) => g.dataset.regionWash))]);
  check("night: hovering still colours a region in", wash.length === 1, wash.join());
  const c = await doorAt(page, "work");
  await page.mouse.move(c[0], c[1], { steps: 4 });
  await page.waitForTimeout(900);
  check("night: doors still light and show their personality", ON.work(await extras(page)));
  await shot(page, "light-night-door");
  // remembered across rooms and visits
  await page.mouse.click(c[0], c[1]);
  await page.waitForURL("**/work");
  await page.waitForTimeout(800);
  check("the light is remembered in rooms", (await time()).time === "night");
  await page.goto(base + "/");
  await page.waitForTimeout(500);
  check("…and on the next visit, applied before first paint", (await time()).time === "night");
  const ctl = await page.locator("[data-light-control] button").innerText();
  check("the control shows the chosen light", /night/.test(ctl), ctl);
  // auto follows the clock
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  await page.locator("#light-choices input[value=auto]").check();
  const auto = await page.evaluate(() => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const want = h >= 6 && h < 16.5 ? "afternoon" : h < 18.75 && h >= 16.5 ? "sunset" : h < 21 && h >= 18.75 ? "evening" : "night";
    return { want, got: document.documentElement.dataset.time };
  });
  check("auto follows the visitor's clock", auto.want === auto.got, JSON.stringify(auto));
  // keyboard
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  check("Escape closes the list and returns focus", (await toggle.getAttribute("aria-expanded")) === "false" && (await page.evaluate(() => !!document.activeElement?.closest("[data-light-control]"))));
  await toggle.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  check("keyboard: arrows move through the choices", (await time()).light !== "auto", JSON.stringify(await time()));
  await page.evaluate(() => localStorage.removeItem("c2-light"));
  await ctx.close();
}

// ---- the doodle board ----
{
  const { ctx, page } = await fresh();
  const easel = await page.evaluate(() => {
    const e = [...document.querySelectorAll("[data-easel]")].find((x) => x.getBoundingClientRect().width > 0);
    const r = e.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height * 0.3, w: r.width, h: r.height, top: document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.3)?.closest("[data-easel]") === e };
  });
  check("an easel stands at the end of the corridor, clickable", easel.top && easel.w > 24 && easel.h > 24, JSON.stringify(easel));
  await page.mouse.move(easel.x, easel.y, { steps: 3 });
  await page.waitForTimeout(200);
  check("the easel shows the normal hand pointer (the pencil waits for the sheet)", (await page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [easel.x, easel.y])) === "pointer" && !(await page.evaluate(() => document.documentElement.hasAttribute("data-pencil"))));
  await page.mouse.click(easel.x, easel.y);
  await page.waitForTimeout(500);
  const open = await page.evaluate(() => ({
    shown: !document.querySelector("[data-doodle]").hidden,
    inert: document.querySelector("main").inert,
    focus: document.activeElement?.dataset.doodleTool,
    tool: document.documentElement.dataset.tool,
  }));
  check("clicking the easel opens the board; the page behind is inert; focus on the pencil", open.shown && open.inert && open.focus === "pencil" && open.tool === "draw", JSON.stringify(open));
  const cv = await page.locator("[data-doodle-canvas]").boundingBox();
  const inked = () =>
    page.evaluate(() => {
      const c = document.querySelector("[data-doodle-canvas]");
      const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
      return n;
    });
  const draw = async (pts) => {
    await page.mouse.move(cv.x + pts[0][0] * cv.width, cv.y + pts[0][1] * cv.height);
    await page.mouse.down();
    for (const [x, y] of pts.slice(1)) await page.mouse.move(cv.x + x * cv.width, cv.y + y * cv.height, { steps: 4 });
    await page.mouse.up();
  };
  // a little house
  await draw([[0.3, 0.7], [0.3, 0.4], [0.5, 0.2], [0.7, 0.4], [0.7, 0.7], [0.3, 0.7]]);
  await draw([[0.45, 0.7], [0.45, 0.55], [0.55, 0.55], [0.55, 0.7]]);
  const a = await inked();
  check("the pencil draws", a > 2000, `${a} px of graphite`);
  const trail = await page.evaluate(() => {
    const c = document.querySelector("[data-pencil-trail]");
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 16) if (d[i]) n++;
    return n;
  });
  check("no cursor trail on the board (only the drawing)", trail === 0, `${trail}`);
  await shot(page, "doodle-drawn");
  await page.locator("[data-doodle-tool=eraser]").click();
  check("switching to the eraser puts it in hand", (await page.evaluate(() => document.documentElement.dataset.tool)) === "eraser");
  await draw([[0.25, 0.55], [0.75, 0.55]]);
  const b = await inked();
  check("the eraser rubs out", b < a, `${a} → ${b}`);
  await page.locator("[data-doodle-undo]").click();
  const u = await inked();
  check("undo brings it back", u === a, `${b} → ${u}`);
  await page.locator("[data-doodle-clear]").click();
  check("clear sheet empties it", (await inked()) === 0);
  await page.locator("[data-doodle-undo]").click();
  check("…and undo restores the drawing", (await inked()) === a);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const closed = await page.evaluate(() => ({
    hidden: document.querySelector("[data-doodle]").hidden,
    inert: document.querySelector("main").inert,
    focus: document.activeElement?.hasAttribute("data-easel"),
    tool: document.documentElement.dataset.tool ?? null,
    saved: (localStorage.getItem("c2-doodle") ?? "").slice(0, 22),
    thumb: [...document.querySelectorAll("[data-doodle-thumb]")].every((i) => (i.getAttribute("href") ?? "").startsWith("data:image/png")),
  }));
  check("Escape closes, focus back on the easel, the page usable again", closed.hidden && !closed.inert && closed.focus && closed.tool === null, JSON.stringify(closed));
  check("the doodle is kept and shows on the easel", closed.saved === "data:image/png;base64," && closed.thumb, JSON.stringify(closed));
  await shot(page, "doodle-easel", { x: easel.x - 120, y: easel.y - 100, width: 240, height: 220 });
  await page.reload();
  await page.waitForTimeout(900);
  check("…still there after a reload", await page.evaluate(() => [...document.querySelectorAll("[data-doodle-thumb]")].every((i) => (i.getAttribute("href") ?? "").startsWith("data:image/png"))));
  // keyboard opens it
  await page.evaluate(() => [...document.querySelectorAll("[data-easel]")].find((x) => x.getBoundingClientRect().width > 0).focus());
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement.querySelector("[class*=ring]")).opacity);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  check("keyboard: the easel shows a focus ring and Enter opens the board", ring === "1" && !(await page.evaluate(() => document.querySelector("[data-doodle]").hidden)), ring);
  const saved = await page.evaluate(() => {
    const c = document.querySelector("[data-doodle-canvas]");
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
    return n;
  });
  check("reopening shows the saved doodle", saved > 1000, `${saved}`);
  await page.locator("[data-doodle-clear]").click();
  await page.locator("[data-doodle-done]").click();
  await page.waitForTimeout(200);
  check("clearing and Done removes the saved doodle", (await page.evaluate(() => localStorage.getItem("c2-doodle"))) === null);
  // a click outside closes it
  await page.evaluate(() => [...document.querySelectorAll("[data-easel]")].find((x) => x.getBoundingClientRect().width > 0).focus());
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  await page.mouse.click(10, 450);
  await page.waitForTimeout(200);
  check("a click outside the sheet closes it", await page.evaluate(() => document.querySelector("[data-doodle]").hidden));
  await ctx.close();
}

// ---- the board on a phone ----
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const e = await page.evaluate(() => {
    const el = [...document.querySelectorAll("[data-easel]")].find((x) => x.getBoundingClientRect().width > 0);
    const r = el.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height * 0.3, r.width, r.height];
  });
  await page.touchscreen.tap(e[0], e[1]);
  await page.waitForTimeout(500);
  const shown = await page.evaluate(() => !document.querySelector("[data-doodle]").hidden);
  const fit = await page.evaluate(() => {
    const s = document.querySelector("[data-doodle] [role=dialog]").getBoundingClientRect();
    return s.left >= 0 && s.right <= innerWidth && s.top >= 0 && s.bottom <= innerHeight;
  });
  check("phone: tapping the easel opens a board that fits the screen", shown && fit, `easel ${Math.round(e[2])}×${Math.round(e[3])}`);
  const cv = await page.locator("[data-doodle-canvas]").boundingBox();
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  await touch("touchStart", cv.x + cv.width * 0.2, cv.y + cv.height * 0.5);
  for (let i = 1; i <= 20; i++) await touch("touchMove", cv.x + cv.width * (0.2 + i * 0.03), cv.y + cv.height * (0.5 + Math.sin(i / 3) * 0.2));
  await touch("touchEnd");
  await page.waitForTimeout(200);
  const n = await page.evaluate(() => {
    const c = document.querySelector("[data-doodle-canvas]");
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let k = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 20) k++;
    return k;
  });
  check("phone: a finger draws, the page does not scroll", n > 500 && (await page.evaluate(() => scrollY)) === 0, `${n}`);
  await shot(page, "doodle-phone");
  await page.locator("[data-doodle-done]").tap();
  await page.evaluate(() => localStorage.removeItem("c2-doodle"));
  await ctx.close();
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((x) => x.startsWith("PASS")).length}/${results.length} passed`);
