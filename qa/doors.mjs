import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const shot = (p, n) => p.screenshot({ path: path.join(here, "screens", `doors-${n}.png`) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}, skipIntro = true) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  if (skipIntro) await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
}
const leafPoints = (page, slug) =>
  page.evaluate((s) => [...document.querySelectorAll(`[data-door-art=${s}] [data-leaf-body]`)].map((p) => p.getAttribute("points")).join("|"), slug);

// 1. hover, focus, keyboard open, back
{
  const { ctx, page } = await fresh();
  await page.goto(base + "/");
  await page.waitForTimeout(600);
  check("no intro when already seen", (await page.locator("[data-intro-sheet]").count()) === 0);
  await shot(page, "01-corridor");
  const closed = await leafPoints(page, "work");
  const workSign = page.locator(".wide-unused, svg:visible a[data-door=work] rect").first();
  await workSign.hover();
  await page.waitForTimeout(700);
  await shot(page, "02-hover-work");
  check("hover marks the door active", await page.evaluate(() => [...document.querySelectorAll("[data-door-art=work]")].some((g) => g.hasAttribute("data-active"))));
  check("hover draws the floor arrow", await page.evaluate(() => {
    const a = [...document.querySelectorAll("[data-door-art=work] [data-arrow]")].find((p) => p.getBoundingClientRect().width > 0);
    return a && parseFloat(getComputedStyle(a).strokeDashoffset) === 0;
  }));
  check("hover opens the door ajar", (await leafPoints(page, "work")) !== closed);
  await page.mouse.move(720, 880);
  await page.waitForTimeout(600);
  check("leaving closes it again", (await leafPoints(page, "work")) === closed);

  // keyboard
  let found = false;
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement?.getAttribute("data-door") === "work")) { found = true; break; }
  }
  check("Tab reaches the Work door", found);
  await page.waitForTimeout(500);
  await shot(page, "03-focus-work");
  const order = [];
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => document.activeElement?.getAttribute("data-door")));
  }
  check("door tab order", order.join(",") === "journey,achievements,about,toolbox,contact", order.join(","));
  for (let i = 0; i < 5; i++) await page.keyboard.press("Shift+Tab");
  const t0 = Date.now();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(450);
  await shot(page, "04-opening-0.45s");
  await page.waitForTimeout(500);
  await shot(page, "05-opening-0.95s");
  await page.waitForURL(base + "/work", { timeout: 6000 });
  results.push(`INFO  door → room took ${Date.now() - t0} ms`);
  await page.waitForTimeout(800);
  check("Work room heading", (await page.locator("h1").innerText()) === "Work");
  // the page turn takes about a second; then the sheet must be gone
  await page.waitForFunction(() => (document.getElementById("door-veil")?.style.opacity ?? "0") === "0", null, { timeout: 2500 }).catch(() => {});
  check("veil lifted in the room", await page.evaluate(() => (document.getElementById("door-veil")?.style.opacity ?? "0") === "0"));
  check("back-to-corridor visible", await page.getByRole("link", { name: /Back to corridor/ }).isVisible());
  await shot(page, "06-work-room");

  await page.getByRole("link", { name: /Back to corridor/ }).click();
  await page.waitForURL(base + "/", { timeout: 6000 });
  await page.waitForTimeout(350);
  await shot(page, "07-return-0.35s");
  await page.waitForTimeout(2000);
  await shot(page, "08-return-done");
  check("return: camera settled", await page.evaluate(() => !document.getElementById("corridor-stage").style.transform));
  check("return: door closed again", (await leafPoints(page, "work")) === closed);
  check("return: no intro", (await page.locator("[data-intro-sheet]").count()) === 0);

  // mouse click on a far door
  await page.locator("svg:visible a[data-door=contact] rect").first().click();
  await page.waitForURL(base + "/contact", { timeout: 6000 });
  check("click on Contact sign opens Contact", (await page.locator("h1").innerText()) === "Contact");

  // menu
  await page.getByRole("button", { name: "Menu" }).click();
  await page.waitForTimeout(200);
  check("menu focuses first link", await page.evaluate(() => document.activeElement?.textContent?.includes("Corridor")));
  await shot(page, "09-menu");
  await page.keyboard.press("Escape");
  check("Esc closes menu, focus back on button", await page.evaluate(() => document.activeElement?.getAttribute("aria-controls") === "site-menu" && document.getElementById("site-menu").hidden));
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: /Toolbox/ }).click();
  await page.waitForURL(base + "/toolbox", { timeout: 6000 });
  await page.waitForTimeout(300);
  check("menu navigates to Toolbox and closes", await page.locator("#site-menu").isHidden());
  const pdf = await page.request.get(base + "/Arpit-Jindal-Resume.pdf");
  check("résumé PDF served", pdf.status() === 200 && (pdf.headers()["content-type"] ?? "").includes("pdf"));
  await ctx.close();
}

// 2. direct room visit: no intro, header visible
{
  const { ctx, page } = await fresh({}, false);
  await page.goto(base + "/about");
  await page.waitForTimeout(500);
  check("direct /about: no intro", (await page.locator("[data-intro-sheet]").count()) === 0);
  check("direct /about: header visible", await page.evaluate(() => getComputedStyle(document.querySelector("header")).opacity === "1"));
  await ctx.close();
}

// 3. reduced motion
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(base + "/");
  await page.waitForTimeout(400);
  const t0 = Date.now();
  await page.locator("svg:visible a[data-door=journey] rect").first().click();
  await page.waitForURL(base + "/journey", { timeout: 3000 });
  const ms = Date.now() - t0;
  check("reduced motion: quick fade into room", ms < 1200, `${ms} ms`);
  await ctx.close();
}

// 4. mobile
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(base + "/");
  await page.waitForTimeout(500);
  await shot(page, "10-mobile-corridor");
  const box = await page.locator("svg:visible a[data-door=toolbox] rect").first().boundingBox();
  check("mobile: sign tap target ≥ 44px tall", box && box.height >= 44, box ? `${Math.round(box.width)}×${Math.round(box.height)}` : "");
  // touch: the first tap colours the door in, the second opens it
  await page.locator("svg:visible a[data-door=toolbox] rect").first().tap();
  await page.waitForTimeout(700);
  check("mobile: first tap stays in the corridor", page.url() === base + "/", page.url());
  await page.locator("svg:visible a[data-door=toolbox] rect").first().tap();
  await page.waitForTimeout(700);
  await shot(page, "11-mobile-opening");
  await page.waitForURL(base + "/toolbox", { timeout: 6000 });
  await page.waitForTimeout(700);
  await shot(page, "12-mobile-room");
  check("mobile: Toolbox opened", (await page.locator("h1").innerText()) === "Toolbox");
  await ctx.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(errors.length ? "CONSOLE:\n" + [...new Set(errors)].join("\n") : "no console errors or warnings");
