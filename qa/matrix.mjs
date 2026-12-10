// Stage 5: every screen size and input type. Layout fit, doors reachable, colour, a room trip and back,
// every room's layout, the intro sheet fitting, and console errors. Screenshots to screens/mx-*.png.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const browser = await chromium.launch({ channel: "chrome" });

const SLUGS = ["work", "journey", "achievements", "about", "toolbox", "contact"];
const ROUTES = ["/work", "/work/rms", "/work/trackza", "/journey", "/achievements", "/about", "/toolbox", "/contact", "/nope"];
const touch = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const DEVICES = [
  ["desktop-2560", { viewport: { width: 2560, height: 1440 } }],
  ["desktop-1920", { viewport: { width: 1920, height: 1080 } }],
  ["desktop-1440", { viewport: { width: 1440, height: 900 } }],
  ["laptop-1280", { viewport: { width: 1280, height: 720 } }],
  ["laptop-1024", { viewport: { width: 1024, height: 768 } }],
  ["ipad-landscape", { viewport: { width: 1024, height: 768 }, ...touch }],
  ["ipad-portrait", { viewport: { width: 768, height: 1024 }, ...touch }],
  ["phone-430", { viewport: { width: 430, height: 932 }, ...touch, deviceScaleFactor: 3 }],
  ["phone-390", { viewport: { width: 390, height: 844 }, ...touch, deviceScaleFactor: 3 }],
  ["phone-375-se", { viewport: { width: 375, height: 667 }, ...touch }],
  ["phone-360", { viewport: { width: 360, height: 740 }, ...touch, deviceScaleFactor: 3 }],
  ["phone-landscape", { viewport: { width: 844, height: 390 }, ...touch, deviceScaleFactor: 3 }],
];

const lit = (page) =>
  page.evaluate(() => ({
    regions: [...new Set([...document.querySelectorAll("[data-region-wash]")].filter((g) => parseFloat(getComputedStyle(g).opacity) > 0.02).map((g) => g.dataset.regionWash))],
    doors: [...new Set([...document.querySelectorAll("[data-door-art][data-active]")].map((g) => g.dataset.doorArt))],
  }));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const ONLY = process.env.ONLY?.split(",");
for (const [name, opts] of DEVICES.filter(([n]) => !ONLY || ONLY.includes(n))) {
  const isTouch = !!opts.hasTouch;
  const errs = [];
  const watch = (p) => {
    p.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && errs.push(m.text()));
    p.on("pageerror", (e) => errs.push(e.message + " @ " + (e.stack ?? "").split("\n").slice(1, 3).map((l) => l.trim()).join(" < ")));
  };

  // ---- the intro sheet ----
  {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    watch(page);
    await page.goto(base + "/");
    await page.waitForTimeout(4200);
    const fit = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("[data-intro-sheet] button")].find((b) => /enter my world/i.test(b.textContent));
      const sig = document.querySelector("[data-a=signature]");
      const inView = (e) => { const r = e.getBoundingClientRect(); return r.top >= 14 && r.bottom <= innerHeight - 14 && r.left >= 14 && r.right <= innerWidth - 14; };
      const h1 = document.querySelector("[data-intro-sheet] h1, #intro-title");
      return { btn: btn && inView(btn), sig: sig && inView(sig), h1: h1 && inView(h1), hit: btn && document.elementFromPoint(btn.getBoundingClientRect().x + 10, btn.getBoundingClientRect().y + 10)?.closest("button") === btn };
    });
    check(`${name}: intro — headline, signature and Enter button all inside the drawn border`, fit.btn && fit.sig && fit.h1 && fit.hit, JSON.stringify(fit));
    check(`${name}: intro — no sideways scroll`, (await overflow(page)) <= 0, `${await overflow(page)} px`);
    await page.screenshot({ path: path.join(here, "screens", `mx-${name}-intro.png`) });
    await ctx.close();
  }

  // ---- the corridor ----
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  watch(page);
  await page.goto(base + "/");
  await page.waitForTimeout(1000);
  check(`${name}: corridor — no sideways scroll`, (await overflow(page)) <= 0, `${await overflow(page)} px`);
  const doors = await page.evaluate((slugs) =>
    slugs.map((slug) => {
      const a = [...document.querySelectorAll(`a[data-door=${slug}]`)].find((x) => x.getBoundingClientRect().width > 0);
      if (!a) return { slug, ok: false, why: "not drawn" };
      // the doorway itself (first polygon, the casing) and the handwritten label tag both have to hit the link
      const parts = [a.querySelector("polygon"), a.querySelector("rect")].filter(Boolean);
      const miss = [];
      for (const part of parts) {
        const r = part.getBoundingClientRect();
        const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        if (!(cx > 0 && cx < innerWidth && cy > 0 && cy < innerHeight && top?.closest("a") === a)) miss.push(part.tagName + "→" + top?.tagName + "." + (top?.closest("[data-region]")?.dataset.region ?? ""));
      }
      // the link is the doorway and its sign together; the sign tag is the bigger target on phones
      const sizes = parts.map((p) => { const b = p.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; });
      const best = sizes.reduce((a, b) => (Math.min(...b) > Math.min(...a) ? b : a));
      return { slug, ok: miss.length === 0, w: best[0], h: best[1], why: miss.join(",") };
    }), SLUGS);
  const bad = doors.filter((d) => !d.ok);
  check(`${name}: all six doors on screen and clickable at their centre`, bad.length === 0, bad.map((d) => `${d.slug}:${d.why}`).join(" "));
  const small = doors.filter((d) => d.ok && Math.min(d.w, d.h) < 24);
  check(`${name}: door targets at least 24 px`, small.length === 0, doors.map((d) => `${d.slug} ${d.w}×${d.h}`).join(", "));
  const headerOk = await page.evaluate(() => {
    const h = document.querySelector("body > header");
    if (!h) return "no header";
    const links = [...h.querySelectorAll("a,button")].filter((x) => x.getBoundingClientRect().width > 0);
    const offscreen = links.filter((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; });
    return offscreen.length ? offscreen.map((x) => x.textContent.trim()).join(",") : "ok";
  });
  check(`${name}: header controls fit`, headerOk === "ok", headerOk);
  await page.screenshot({ path: path.join(here, "screens", `mx-${name}-corridor.png`) });

  // colour a region (floor, end wall, or whatever is under the low middle of the screen)
  const pt = await page.evaluate(() => {
    const g = [...document.querySelectorAll("[data-region=floor] polygon, [data-region=floor] path")].find((p) => p.getBoundingClientRect().width > 0);
    const r = g.getBoundingClientRect();
    for (let y = r.bottom - 4; y > r.top; y -= 6) {
      const x = r.x + r.width / 2;
      if (y < innerHeight - 4 && document.elementFromPoint(x, y)?.closest("[data-region]")?.dataset.region === "floor") return [x, y];
    }
    return null;
  });
  if (!pt) check(`${name}: floor reachable`, false, "no floor point on screen");
  else {
    if (isTouch) await page.touchscreen.tap(...pt);
    else { await page.mouse.move(pt[0] - 30, pt[1] - 10); await page.mouse.move(pt[0], pt[1], { steps: 4 }); }
    await page.waitForTimeout(800);
    const l = await lit(page);
    check(`${name}: ${isTouch ? "tapping" : "hovering"} the floor colours only the floor`, l.regions.join() === "floor" && l.doors.length === 0, JSON.stringify(l));
    await page.screenshot({ path: path.join(here, "screens", `mx-${name}-floor.png`) });
  }

  // a door: light it, go in, come back
  const slug = isTouch ? "contact" : "journey";
  const c = await page.evaluate((slug) => {
    const r = [...document.querySelectorAll(`a[data-door=${slug}] polygon`)].find((x) => x.getBoundingClientRect().width > 0).getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, slug);
  if (isTouch) await page.touchscreen.tap(...c);
  else await page.mouse.move(c[0], c[1], { steps: 4 });
  await page.waitForTimeout(800);
  const l2 = await lit(page);
  check(`${name}: the ${slug} door lights and the floor lets go`, l2.doors.join() === slug && l2.regions.length === 0, JSON.stringify(l2));
  await page.screenshot({ path: path.join(here, "screens", `mx-${name}-door.png`) });
  if (isTouch) await page.touchscreen.tap(...c);
  else await page.mouse.click(...c);
  await page.waitForURL("**/" + slug, { timeout: 5000 }).catch(() => {});
  check(`${name}: the door opens the ${slug} room`, page.url().endsWith("/" + slug), page.url());
  await page.waitForTimeout(900);
  check(`${name}: ${slug} room — no sideways scroll`, (await overflow(page)) <= 0, `${await overflow(page)} px`);
  await page.screenshot({ path: path.join(here, "screens", `mx-${name}-${slug}.png`) });
  const back = page.getByRole("link", { name: /back to corridor/i });
  if (isTouch) await back.tap(); else await back.click();
  await page.waitForURL(base + "/", { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(1800);
  check(`${name}: back in the corridor, all graphite`, page.url() === base + "/" && JSON.stringify(await lit(page)) === '{"regions":[],"doors":[]}', JSON.stringify(await lit(page)));

  // every room: fits, has a heading, its way back reachable (Back to corridor; Back to workshop in a project notebook)
  const roomIssues = [];
  for (const r of ROUTES) {
    await page.goto(base + r);
    await page.waitForTimeout(700);
    const o = await overflow(page);
    const info = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      const back = [...document.querySelectorAll("a")].find((a) => /back to (corridor|the workshop)/i.test(a.textContent + (a.getAttribute("aria-label") ?? "")));
      const br = back?.getBoundingClientRect();
      // text pushed outside its box (clipped headings etc.)
      const clipped = [...document.querySelectorAll("main h1, main h2, main h3, main p, main li, main a, main button")]
        .filter((e) => e.getBoundingClientRect().width > 1 && !e.closest(".sr-only") && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== "visible")
        .map((e) => e.tagName + ":" + e.textContent.trim().slice(0, 24));
      return { h1: !!h1 && h1.getBoundingClientRect().width > 0, back: !!br && br.width > 0 && br.top >= 0 && br.bottom <= innerHeight, clipped };
    });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    const o2 = await overflow(page);
    if (o > 0 || o2 > 0) roomIssues.push(`${r} overflow ${Math.max(o, o2)}px`);
    if (!info.h1) roomIssues.push(`${r} no visible h1`);
    if (!info.back) roomIssues.push(`${r} back link not on screen`);
    if (info.clipped.length) roomIssues.push(`${r} clipped ${info.clipped.slice(0, 3).join("|")}`);
    await page.screenshot({ path: path.join(here, "screens", `mx-${name}-room${r.replace(/\W+/g, "_")}.png`), fullPage: false });
  }
  check(`${name}: every room fits, has its heading and Back to corridor`, roomIssues.length === 0, roomIssues.join("; "));
  check(`${name}: no console errors`, errs.length === 0, errs.slice(0, 3).join(" | "));
  await ctx.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((x) => x.startsWith("PASS")).length}/${results.length} passed`);
