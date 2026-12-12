// Music, effects and room ambience: off until asked, one copy of the music, two remembered
// volumes, rooms that crossfade, effects only on interactions and always under the music.
// URL=http://localhost:PORT node qa/audio.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const base = process.env.URL ?? "http://localhost:3002";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=user-gesture-required"] });

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const sounds = [];
  page.on("request", (r) => r.url().includes("/sounds/") && sounds.push(new URL(r.url()).pathname));
  return { ctx, page, sounds };
}
const S = (page, expr) => page.evaluate(`window.__c2Sound.${expr}`);
/** sample the three buses every 50 ms for `ms`: [{music, fx, amb}] in dB */
const sample = (page, ms) =>
  page.evaluate(async (ms) => {
    const out = [];
    for (let t = 0; t < ms; t += 50) {
      out.push(window.__c2Sound.levels());
      await new Promise((r) => setTimeout(r, 50));
    }
    return out;
  }, ms);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const max = (a) => Math.max(...a);
const db = (x) => (Number.isFinite(x) ? x.toFixed(1) : String(x));
const door = async (page, slug) => {
  const c = await page.evaluate((slug) => {
    const r = [...document.querySelectorAll(`a[data-door=${slug}] polygon`)].find((x) => x.getBoundingClientRect().width > 0).getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, slug);
  await page.mouse.move(c[0], c[1], { steps: 3 });
  await page.waitForTimeout(400);
  await page.mouse.click(c[0], c[1]);
};
const via = async (page, name, url) => {
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#site-menu").getByRole("link", { name }).first().click();
  await page.waitForURL(url);
};

// ---- desktop: the whole round ----
{
  const { ctx, page, sounds } = await fresh();
  await page.goto(base + "/");
  await page.waitForTimeout(1200);
  check("sound is off by default, and nothing is downloaded or played", (await page.locator("[data-sound-toggle]").getAttribute("aria-pressed")) === "false" && (await S(page, "state()")) === "none" && sounds.length === 0, sounds.join(" "));
  // a click that isn't the toggle doesn't start anything
  await page.mouse.click(40, 600);
  await page.waitForTimeout(300);
  check("…and a click elsewhere doesn't start it", (await S(page, "state()")) === "none" && !(await S(page, "playing()")));

  await page.locator("[data-sound-toggle]").click();
  await page.waitForFunction(() => window.__c2Sound.musicVoices() === 1, null, { timeout: 15000 });
  const on = { playing: await S(page, "playing()"), state: await S(page, "state()"), room: await S(page, "ambience()"), saved: await page.evaluate(() => localStorage.getItem("c2-sound")) };
  check("the toggle starts the music and the corridor's ambience", on.playing && on.state === "running" && on.room === "corridor" && on.saved === "on", JSON.stringify(on));
  check("the music is Arpit's chosen track, the footsteps his recording", sounds.includes("/sounds/music-beyond-the-silence.mp3") && sounds.includes("/sounds/footsteps-hallway.mp3") && sounds.length === 2, sounds.join(" "));
  const size = await page.evaluate(async () => (await fetch("/sounds/music-beyond-the-silence.mp3")).arrayBuffer().then((b) => b.byteLength));
  check("the music file is compressed (under 2.5 MB)", size < 2.5e6, `${(size / 1e6).toFixed(2)} MB`);

  // hear it: music over the room, effects silent while nothing is done
  await page.waitForTimeout(4500); // past the 3 s fade-in and the room's 2.5 s fade
  page.evaluate(() => (window.__c2Sound.log.length = 0));
  const idle = await sample(page, 6000);
  const mMed = median(idle.map((l) => l.music));
  const aMed = median(idle.map((l) => l.amb));
  check("the music is playing at a background level", mMed > -45 && mMed < -12, `median ${db(mMed)} dB`);
  check("the room's ambience is there, well under the music", aMed > -90 && aMed < mMed - 10, `ambience ${db(aMed)} dB vs music ${db(mMed)} dB`);
  const idleFx = max(idle.map((l) => l.fx));
  const idleLog = (await S(page, "log.slice()")).filter((x) => !x.startsWith("ambience"));
  check("no effect plays while nothing is done", idleFx < -90 && idleLog.length === 0, `fx peak ${db(idleFx)} dB, log [${idleLog}]`);

  // effects come with an interaction, and stay under the music
  await door(page, "work");
  const walk = await sample(page, 2200);
  const heard = await S(page, "log.slice()");
  const fxPeak = max(walk.map((l) => l.fx));
  const mPeak = max(walk.map((l) => l.music));
  check("choosing a door: footsteps, the latch and the creak", heard.filter((x) => x === "step").length >= 4 && heard.includes("latch") && heard.includes("creak"), heard.join(" "));
  check("effects are quieter than the music", fxPeak > -60 && fxPeak < mPeak, `loudest effect ${db(fxPeak)} dB, loudest music ${db(mPeak)} dB`);

  // the room changes: the ambience crossfades
  await page.waitForURL("**/work");
  let both = 0;
  for (let i = 0; i < 30; i++) {
    both = Math.max(both, await S(page, "beds()"));
    await page.waitForTimeout(100);
  }
  check("in the Work room its own ambience fades in as the corridor's fades out", (await S(page, "ambience()")) === "work" && both === 2, `beds at once: ${both}`);
  await page.waitForTimeout(1500);
  check("…and then only one room is heard", (await S(page, "beds()")) === 1);
  check("the music carried on without a second copy", (await S(page, "playing()")) && (await S(page, "musicVoices()")) === 1);

  for (const [name, url, room] of [
    [/About/, "**/about", "about"],
    [/Contact/, "**/contact", "contact"],
    [/Journey/, "**/journey", "about"],
    [/Quick view/, "**/quick", "none"],
    [/Corridor/, base + "/", "corridor"],
  ]) {
    await via(page, name, url);
    await page.waitForTimeout(3200); // the 2.5 s crossfade
    const lv = await sample(page, 2000);
    const amb = median(lv.map((l) => l.amb));
    const mus = median(lv.map((l) => l.music));
    const quiet = room === "none" ? amb < -90 : amb > -90 && amb < -45 && amb < mus - 8;
    check(`${url.replace("**", "").replace(base, "") || "/"}: the ${room === "none" ? "quick view is quiet (no ambience)" : room + " ambience, light and under the music"}`, (await S(page, "ambience()")) === room && (await S(page, "musicVoices()")) === 1 && quiet, `${await S(page, "ambience()")}: ${db(amb)} dB, music ${db(mus)} dB`);
  }

  // quick on/off/on: never two copies of the music
  const t = page.locator("[data-sound-toggle]");
  let most = 0;
  await t.click();
  await t.click();
  for (let i = 0; i < 20; i++) {
    most = Math.max(most, await S(page, "musicVoices()"));
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1500);
  check("off and straight back on: the music crossfades, never doubles", most <= 2 && (await S(page, "musicVoices()")) === 1 && (await S(page, "playing()")), `most at once ${most}`);

  // the volume panel, in the Journey room, whose tags turn over with a paper sound
  await via(page, /Journey/, "**/journey");
  await page.waitForTimeout(1000);
  const tag = page.locator("main button[aria-pressed]").first();
  const paperPeak = async () => {
    const s = sample(page, 800);
    await page.waitForTimeout(60);
    await tag.click();
    return max((await s).map((l) => l.fx));
  };
  const loud = await paperPeak();
  const lv = page.locator("[data-sound-levels]");
  check("there is a volume control beside the toggle, closed", (await lv.getAttribute("aria-expanded")) === "false" && (await page.getByRole("button", { name: /sound/i }).count()) === 1);
  await lv.click();
  check("it opens two labelled sliders: music and effects", (await lv.getAttribute("aria-expanded")) === "true" && (await page.getByRole("slider", { name: "Music" }).isVisible()) && (await page.getByRole("slider", { name: "Effects" }).isVisible()));
  await page.locator("[data-volume=fx]").fill("30");
  await page.waitForTimeout(400);
  const g = await S(page, "busGain()");
  const soft = await paperPeak();
  // (an idle bus's gain.value isn't refreshed by Chrome, so the effects are measured by ear: a real paper sound)
  check("the effects slider turns the effects and the room down, and is remembered", loud - soft > 5 && soft > -90 && Math.abs(g.amb - 0.3 * 0.3) < 0.01 && (await page.evaluate(() => localStorage.getItem("c2-sound-fx"))) === "0.3", `paper ${db(loud)} dB at 70%, ${db(soft)} dB at 30%; room gain ${g.amb.toFixed(3)}`);
  check("clicking elsewhere closed the panel", (await lv.getAttribute("aria-expanded")) === "false");
  await lv.click();
  await page.locator("[data-volume=music]").fill("0");
  await page.waitForTimeout(1600);
  check("music at 0: the music fades out and stops", !(await S(page, "playing()")) && (await S(page, "musicVoices()")) === 0 && (await page.evaluate(() => localStorage.getItem("c2-sound-music"))) === "0");
  await page.locator("[data-volume=music]").fill("50");
  await page.waitForTimeout(600);
  check("…and back up, it fades in again (one copy)", (await S(page, "playing()")) && (await S(page, "musicVoices()")) === 1 && Math.abs((await S(page, "busGain()")).music - 0.9 * 0.5) < 0.01);
  await page.keyboard.press("Escape");
  check("Escape closes the panel and returns focus to its button", (await lv.getAttribute("aria-expanded")) === "false" && (await page.evaluate(() => document.activeElement?.hasAttribute("data-sound-levels"))));

  // a hidden tab is silent
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(300);
  const hidden = await S(page, "state()");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(300);
  check("everything pauses while the tab is hidden, and resumes after", hidden === "suspended" && (await S(page, "state()")) === "running", hidden);

  // remembered on the next visit, but only starts after a gesture
  await page.goto(base + "/contact");
  await page.waitForTimeout(1000);
  const before = { pressed: await page.locator("[data-sound-toggle]").getAttribute("aria-pressed"), state: await S(page, "state()") };
  await page.locator("[data-sound-levels]").click();
  const vals = [await page.locator("[data-volume=music]").inputValue(), await page.locator("[data-volume=fx]").inputValue()];
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.__c2Sound.musicVoices() === 1, null, { timeout: 15000 });
  check("on the next visit: still on, the volumes remembered, nothing before the first gesture", before.pressed === "true" && before.state === "none" && vals.join() === "50,30", `${JSON.stringify(before)} ${vals}`);
  check("…and the first gesture starts the music and the Contact room", (await S(page, "playing()")) && (await S(page, "ambience()")) === "contact");

  // off: everything fades away
  await page.locator("[data-sound-toggle]").click();
  await page.waitForTimeout(1800);
  check("turning sound off fades out the music and the room, and is remembered", !(await S(page, "playing()")) && (await S(page, "musicVoices()")) === 0 && (await S(page, "beds()")) === 0 && (await page.evaluate(() => localStorage.getItem("c2-sound"))) === "off");
  const off = await sample(page, 500);
  check("…to silence", max(off.map((l) => Math.max(l.music, l.fx, l.amb))) < -90);
  await ctx.close();
}

// ---- reduced motion: the sound still works, nothing walks ----
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(base + "/");
  await page.waitForTimeout(800);
  await page.locator("[data-sound-toggle]").click();
  await page.waitForFunction(() => window.__c2Sound.musicVoices() === 1, null, { timeout: 15000 });
  check("reduced motion: music and the corridor's ambience play", (await S(page, "playing()")) && (await S(page, "ambience()")) === "corridor");
  await page.evaluate(() => (window.__c2Sound.log.length = 0));
  await door(page, "about");
  await page.waitForURL("**/about");
  await page.waitForTimeout(800);
  const log = await S(page, "log.slice()");
  check("reduced motion: no footsteps (nobody walks), the About room's ambience takes over", !log.includes("step") && (await S(page, "ambience()")) === "about", log.join(" "));
  await ctx.close();
}

// ---- phone ----
{
  const { ctx, page } = await fresh({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  for (const r of ["/", "/work", "/about", "/contact"]) {
    await page.goto(base + r);
    await page.waitForTimeout(700);
    const box = await page.evaluate(() => {
      const t = document.querySelector("[data-sound-toggle]").getBoundingClientRect();
      const l = document.querySelector("[data-sound-levels]").getBoundingClientRect();
      return { t: [t.width, t.height], l: [l.width, l.height], right: Math.max(t.right, l.right), sideways: document.documentElement.scrollWidth - innerWidth };
    });
    check(`phone ${r}: the toggle and volume control fit and are big enough to tap`, box.t[0] >= 44 && box.t[1] >= 44 && box.l[0] >= 24 && box.l[1] >= 44 && box.right <= 375 && box.sideways <= 0, JSON.stringify(box));
  }
  await page.locator("[data-sound-toggle]").tap();
  await page.waitForFunction(() => window.__c2Sound.musicVoices() === 1, null, { timeout: 15000 });
  check("phone: a tap turns sound on", (await S(page, "playing()")) && (await S(page, "ambience()")) === "contact");
  await page.locator("[data-sound-levels]").tap();
  const panel = await page.evaluate(() => {
    const r = document.querySelector("[data-volume=music]").closest("[role=group]").getBoundingClientRect();
    return [Math.round(r.left), Math.round(r.right)];
  });
  check("phone: the volume panel opens inside the screen", panel[0] >= 0 && panel[1] <= 375, JSON.stringify(panel));
  await page.mouse.click(180, 600);
  await page.waitForTimeout(200);
  check("phone: tapping elsewhere closes it", (await page.locator("[data-sound-levels]").getAttribute("aria-expanded")) === "false");
  await ctx.close();
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
const fails = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exit(fails ? 1 : 0);
