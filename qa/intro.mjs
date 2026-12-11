import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const url = process.env.URL ?? "http://localhost:3002/";
const shot = (p, n) => p.screenshot({ path: path.join(here, "screens", `intro-${n}.png`) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
}

// 1. full intro + enter, desktop
{
  const { ctx, page } = await fresh();
  await page.goto(url);
  await page.waitForTimeout(1300);
  await shot(page, "01-opening");
  await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-a=signature]")).opacity === "1", null, { timeout: 15000 });
  await shot(page, "02-drawn");
  check("signature shown once, at the bottom", (await page.locator("[aria-label='Signed, Arpit Jindal']").count()) === 1);
  check("no pen and no top name", (await page.locator("[data-hw-pen], [data-hw]").count()) === 0);
  const dialog = page.getByRole("dialog", { name: /Full-stack developer who ships real products/ });
  check("intro dialog visible", await dialog.isVisible());
  check("headline text", (await page.locator("#intro-title").innerText()).replace(/\s+/g, " ").trim() === "Full-stack developer who ships real products:");
  await page.getByRole("button", { name: /enter my world/i }).click();
  await page.waitForTimeout(700);
  await shot(page, "03-enter-0.7s");
  await page.waitForTimeout(800);
  await shot(page, "04-enter-1.5s");
  await page.waitForTimeout(2600);
  await shot(page, "05-corridor");
  check("intro removed after enter", (await page.locator("[data-intro-sheet]").count()) === 0);
  check("focus on corridor heading", await page.evaluate(() => document.activeElement?.id === "corridor-title"));
  check("stage transform cleared", await page.evaluate(() => !document.getElementById("corridor-stage").style.transform));
  // the signs are the last thing to swing in; give them until they settle rather than one fixed instant
  const rest = await page
    .waitForFunction(() => [...document.querySelectorAll("[data-layer=sign]")].every((g) => getComputedStyle(g).opacity === "1"), null, { timeout: 3000 })
    .then(() => true, () => false);
  check("signs at rest", rest);
  // returning in the same tab skips the intro
  await page.reload();
  await page.waitForTimeout(400);
  check("reload in same session skips intro", (await page.locator("[data-intro-sheet]").count()) === 0 || !(await page.locator("[data-intro-sheet]").isVisible()));
  await shot(page, "06-return-visit");
  // replay
  await page.getByRole("button", { name: /replay intro/i }).click();
  await page.waitForTimeout(600);
  check("replay brings the intro back", await page.locator("[data-intro-sheet]").isVisible());
  await ctx.close();
}

// 2. skip button
{
  const { ctx, page } = await fresh();
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Skip intro" }).click();
  await page.waitForTimeout(700);
  check("skip button reaches the corridor", (await page.locator("[data-intro-sheet]").count()) === 0);
  await ctx.close();
}

// 3. escape key
{
  const { ctx, page } = await fresh();
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  check("Escape skips", (await page.locator("[data-intro-sheet]").count()) === 0);
  await ctx.close();
}

// 4. keyboard: Tab reaches Skip then Enter my world
{
  const { ctx, page } = await fresh();
  await page.goto(url);
  await page.waitForTimeout(4500);
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
  await page.keyboard.press("Tab");
  const second = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check("tab order: skip, then enter", /Skip/.test(first ?? "") && /ENTER MY WORLD/.test(second ?? ""), `${first} | ${second}`);
  const t0 = Date.now();
  await page.keyboard.press("Enter");
  await page.locator("[data-intro-sheet]").waitFor({ state: "detached", timeout: 8000 }).catch(() => {});
  results.push(`INFO  enter transition took ${Date.now() - t0} ms`);
  check("keyboard Enter enters", (await page.locator("[data-intro-sheet]").count()) === 0);
  await ctx.close();
}

// 5. reduced motion: everything visible immediately, enter is a quick fade
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.waitForTimeout(150);
  await shot(page, "07-reduced-motion");
  check("reduced motion: signature visible at once", await page.evaluate(() => getComputedStyle(document.querySelector("[data-a=signature]")).opacity === "1"));
  const op = await page.evaluate(() => getComputedStyle(document.querySelector("[data-a=word]")).opacity);
  check("reduced motion: headline visible at once", op === "1", `opacity ${op}`);
  await page.getByRole("button", { name: /enter my world/i }).click();
  await page.waitForTimeout(600);
  check("reduced motion: enter within 0.6s", (await page.locator("[data-intro-sheet]").count()) === 0);
  await ctx.close();
}

// 6. mobile intro + transition
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(url);
  await page.waitForTimeout(6500);
  await shot(page, "08-mobile-drawn");
  await page.getByRole("button", { name: /enter my world/i }).tap();
  await page.waitForTimeout(1300);
  await shot(page, "09-mobile-enter");
  await page.waitForTimeout(3000);
  await shot(page, "10-mobile-corridor");
  check("mobile: enter reaches corridor", (await page.locator("[data-intro-sheet]").count()) === 0);
  await ctx.close();
}

await browser.close();
console.log(results.join("\n"));
console.log(errors.length ? "CONSOLE:\n" + [...new Set(errors)].join("\n") : "no console errors or warnings");
