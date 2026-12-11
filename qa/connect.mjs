// The Contact room's tin-can line, the paper plane, music and sounds, and footprints to the doors.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.URL ?? "http://localhost:3002";
const shot = (p, n) => p.screenshot({ path: path.join(here, "screens", `cn-${n}.png`) });
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });

async function fresh(opts = {}, pre) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  if (pre) await ctx.addInitScript(pre);
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
}
const line = (page) =>
  page.evaluate(() => {
    const d = document.querySelector("[data-string]").getAttribute("d") ?? "";
    const nums = (d.match(/-?[\d.]+/g) ?? []).map(Number);
    const you = document.querySelector("[data-can=you]").getAttribute("transform") ?? "";
    const m = you.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    const svg = document.querySelector("[data-line] > svg").getBoundingClientRect();
    return { d: d.length, start: [nums[0] + svg.left, nums[1] + svg.top], you: m ? [+m[1] + svg.left, +m[2] + svg.top] : null };
  });

// ---- the lobby ----
{
  const { ctx, page } = await fresh();
  await page.goto(base + "/contact");
  await page.waitForTimeout(300);
  const drawing = await page.evaluate(() => getComputedStyle(document.querySelector("[data-elevator] path[pathLength]")).strokeDashoffset);
  check("the lobby draws itself in on arrival", parseFloat(drawing) > 0.05, drawing);
  await page.waitForTimeout(3200);
  const view = await page.evaluate(() => {
    const r = document.querySelector("[data-elevator]").getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), y: scrollY };
  });
  check("the camera moves down into the lobby: all of it in view (1440×900)", view.y > 100 && view.top >= 50 && view.bottom <= 905, JSON.stringify(view));
  check("the message on the wall", /Some destinations aren.t places\.\s*They.re people\./.test(await page.locator("[data-message]").textContent()));
  const needle = await page.evaluate(() => getComputedStyle(document.querySelector("[data-needle]")).transform);
  check("the needle settles on L", (([a, b]) => Math.abs((Math.atan2(b, a) * 180) / Math.PI + 72) < 3)(needle.match(/-?[\d.e-]+/g).map(Number)), needle);
  check("the indicator reads L · LOBBY, doors closed", (await page.locator("[data-readout]").textContent()) === "L · LOBBY" && !(await page.locator("[data-elevator][data-open]").count()));
  // socials, on the walls, real links only
  const links = await page.evaluate(() => [...document.querySelectorAll("[data-social]")].map((e) => [e.dataset.social, (e.matches("a") ? e : e.querySelector("a")).getAttribute("href")]));
  check("socials live in the lobby: nameplate, notice, engraving, certificate", JSON.stringify(links) === JSON.stringify([["linkedin", "https://www.linkedin.com/in/arpit-jindal-dev/"], ["email", "mailto:jindalarpit0228@gmail.com"], ["resume", "/Arpit-Jindal-Resume.pdf"], ["github", "https://github.com/Arpit-Jindal-01"]]), JSON.stringify(links));
  const hidden = await page.evaluate(() => getComputedStyle(document.querySelector("[data-social=linkedin] [class*=dest]")).opacity);
  await page.locator("[data-social=linkedin]").hover();
  await page.waitForTimeout(400);
  const shown = await page.evaluate(() => getComputedStyle(document.querySelector("[data-social=linkedin] [class*=dest]")).opacity);
  check("hovering the notice reveals where it goes", hidden === "0" && shown === "1");
  await page.locator("[data-social=github]").hover();
  await page.waitForTimeout(300);
  check("the engraved </> on the panel reveals GitHub", (await page.evaluate(() => getComputedStyle(document.querySelector("[data-social=github] [class*=tip]")).opacity)) === "1");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("[data-social=email] button").click();
  check("the brass nameplate copies the email", (await page.evaluate(() => navigator.clipboard.readText())) === "jindalarpit0228@gmail.com");
  await shot(page, "lobby");

  // ---- the floor directory outside the lift ----
  const dir = await page.locator("[data-directory] li").allTextContents();
  check("a floor directory says where each floor leads, L to 04", dir.length === 5 && /Lobby/.test(dir[0]) && /you are here/.test(dir[0]) && /Conversations.*contact room/i.test(dir[4]), dir.join(" | "));
  check("…each floor on it is a button that takes the lift", (await page.locator("[data-directory] button").count()) === 4 && (await page.getByRole("button", { name: /04 Conversations the contact room.*Take the lift there/ }).count()) === 1);

  // ---- the panel ----
  const btn = page.locator("[data-floor=opportunities]");
  await btn.hover();
  await page.waitForTimeout(700);
  const hov = await page.evaluate(() => ({
    button: getComputedStyle(document.querySelector("[data-wash=button-1]")).opacity,
    others: [0, 2, 3].map((i) => getComputedStyle(document.querySelector(`[data-wash=button-${i}]`)).opacity),
    dial: getComputedStyle(document.querySelector("[data-wash=dial]")).opacity,
    desc: document.querySelector("[data-desc]").textContent,
  }));
  check("hovering a button colours it (and only it) and lights the indicator", hov.button === "1" && hov.others.every((o) => o === "0") && hov.dial === "1", JSON.stringify(hov));
  check("…and writes a small description", hov.desc === "internships & real roles", hov.desc);
  check("buttons are named for screen readers", (await page.getByRole("button", { name: "Floor 02: Opportunities" }).count()) === 1);
  await btn.click();
  await page.waitForTimeout(120);
  check("the button presses in", (await page.locator("[data-floor=opportunities][data-down]").count()) === 1);
  await page.waitForTimeout(300);
  const riding = await page.evaluate(() => document.querySelector("[data-elevator]").hasAttribute("data-riding"));
  const reads = new Set();
  for (let i = 0; i < 8; i++) {
    reads.add(await page.locator("[data-readout]").textContent());
    await page.waitForTimeout(150);
  }
  check("the ride: the car shakes and the indicator runs through floors that don't exist", riding && reads.size >= 4, [...reads].join(" "));
  await page.waitForTimeout(3000);
  const at = await page.evaluate(() => ({ open: document.querySelector("[data-elevator]").hasAttribute("data-open"), read: document.querySelector("[data-readout]").textContent, h: document.querySelector("[data-car] h2")?.textContent, focus: document.activeElement?.tagName, spill: getComputedStyle(document.querySelector("[data-wash=spill]")).opacity }));
  check("floor 02: the doors open on the opportunities room", at.open && at.read === "02 · OPPORTUNITIES" && at.h === "Maybe there's something we can build together.", JSON.stringify(at));
  check("…its light spills out across the lobby floor, and focus moves to it", at.spill === "1" && at.focus === "H2");
  const items = await page.locator("[data-car] li").allTextContents();
  check("…with internships, roles and professional conversations", items.join("|") === "Internship opportunities|Software engineering roles|A professional conversation");
  await shot(page, "floor2");
  // from 02, start a message: down to the conversation room with the subject on the paper
  await page.getByRole("button", { name: /Write about an opportunity/ }).click();
  await page.waitForSelector("[data-sheet]", { timeout: 6000 });
  await page.waitForTimeout(700);
  check("starting from a floor rides to 04 and unfolds the paper, subject filled in", (await page.locator("[data-readout]").textContent()) === "04 · CONVERSATIONS" && (await page.locator("[data-sheet] input[name=subject]").inputValue()) === "An opportunity");
  check("the paper is a real dialog, with focus on your name", (await page.getByRole("dialog").count()) === 1 && (await page.evaluate(() => document.activeElement?.getAttribute("name"))) === "name");
  check("floor 04 is a room of its own: the view walks out of the lift into it", (await page.locator("[data-room4][data-in]").count()) === 1 && (await page.locator("[data-elevator][data-inside]").count()) === 1);
  // validation
  await page.locator("[data-stamp]").click();
  const errs = await page.locator("[data-sheet] [class*=err]").allTextContents();
  check("an empty letter is stopped, with useful messages", errs.length === 4 && /name/.test(errs[0]) && /email/.test(errs[1]) && /hello/i.test(errs[2]) && /3 things/.test(errs[3]), errs.join(" | "));
  check("…fields marked invalid, focus on the first problem", (await page.locator("[data-sheet] [aria-invalid=true]").count()) === 3 && (await page.evaluate(() => document.activeElement?.getAttribute("name"))) === "name");
  await page.locator("[data-sheet] input[name=name]").fill("Riya");
  await page.locator("[data-sheet] input[name=email]").fill("riya@nowhere");
  await page.locator("[data-sheet] textarea").fill("Hello!");
  await page.locator("[data-stamp]").click();
  const e2 = await page.locator("[data-sheet] [class*=err]").allTextContents();
  check("a broken email address is caught", e2.length === 2 && /doesn.t look complete/.test(e2[0]), e2.join(" | "));
  check("no success is shown for an invalid letter", (await page.locator("[data-elevator][data-phase=sent]").count()) === 0);
  // Escape puts the paper down and back
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check("Escape puts the paper down, focus back on it", (await page.locator("[data-sheet]").count()) === 0 && (await page.evaluate(() => document.activeElement?.hasAttribute("data-paper"))));
  await page.locator("[data-paper]").click();
  await page.waitForTimeout(800);
  // back to the lift and in again
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  await page.locator("[data-back-lift]").click();
  await page.waitForTimeout(1100);
  const back = await page.evaluate(() => ({ inside: !!document.querySelector("[data-elevator][data-inside]"), focus: document.activeElement?.textContent, read: document.querySelector("[data-readout]").textContent }));
  check("'Back to the lift' steps back in, doors still open on 04", !back.inside && back.read === "04 · CONVERSATIONS" && /No agenda/.test(back.focus ?? ""), JSON.stringify(back));
  check("…and the room can't be tabbed into while you are in the lift", await page.evaluate(() => document.querySelector("[data-room4]").inert));
  await page.locator("[data-step-in-room]").click();
  await page.waitForTimeout(1100);
  check("'Step into the room' walks back in, focus on the room", (await page.locator("[data-room4][data-in]").count()) === 1 && (await page.evaluate(() => document.activeElement?.closest("[data-room4]") !== null)));
  await page.locator("[data-paper]").click();
  await page.waitForTimeout(800);
  // send
  let mailto = null;
  page.on("request", (r) => r.url().startsWith("mailto:") && (mailto = r.url()));
  await page.route("mailto:*", (r) => r.abort());
  await page.locator("[data-sheet] input[name=name]").fill("Riya Sharma");
  await page.locator("[data-sheet] input[name=email]").fill("riya@example.com");
  await page.locator("[data-sheet] input[name=subject]").fill("Hello there");
  await page.locator("[data-sheet] textarea").fill("Loved the elevator.");
  await page.locator("[data-stamp]").click();
  await page.waitForTimeout(300);
  check("the paper folds into a letter", (await page.locator("[data-sheet][data-folding]").count()) === 1);
  await page.waitForTimeout(900);
  const env = await page.evaluate(() => { const e = document.querySelector("[data-envelope]"); return e ? e.getBoundingClientRect().x : null; });
  check("…the letter flies to the control panel", env !== null);
  await page.waitForTimeout(1700);
  check("…goes into the slot, then your email app is asked for, addressed to Arpit", mailto?.startsWith("mailto:jindalarpit0228@gmail.com?subject=Hello%20there&body=Loved%20the%20elevator.%0A%0ARiya%20Sharma%0Ariya%40example.com") && (await page.locator("[data-envelope]").count()) === 0, mailto ?? "none");
  await page.waitForTimeout(500);
  check("the elevator takes it: lights, doors shut, the needle runs", await page.evaluate(() => { const e = document.querySelector("[data-elevator]"); return e.hasAttribute("data-lit") && !e.hasAttribute("data-open"); }));
  await page.waitForTimeout(2800);
  const done = await page.evaluate(() => ({ read: document.querySelector("[data-readout]").textContent, h: document.querySelector("[data-car] h2")?.textContent, status: document.querySelector("[data-car] [role=status]")?.textContent, open: document.querySelector("[data-elevator]").hasAttribute("data-open") }));
  check("the doors reopen: “Until our paths cross again.”", done.open && done.h === "Until our paths cross again.", JSON.stringify(done));
  check("…and it says plainly that sending finishes in the email app (no fake “sent”)", /only sent when you press send there/.test(done.status) && done.read === "→ YOUR MAIL APP" && !/NEW CONNECTION/i.test(await page.content()));
  await shot(page, "sent");
  await ctx.close();
}

// ---- keyboard only ----
{
  const { ctx, page } = await fresh();
  await page.goto(base + "/contact");
  await page.waitForTimeout(1500);
  await page.locator("[data-floor=ideas]").focus();
  check("focusing a button describes it", (await page.locator("[data-desc]").textContent()) === "sketches & half-finished things");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(4200);
  check("Enter rides to the floor and focus lands on it", (await page.evaluate(() => document.activeElement?.textContent)) === "Have something interesting in mind?");
  await page.keyboard.press("Tab");
  check("…then Tab reaches the floor's button", /idea/i.test(await page.evaluate(() => document.activeElement?.textContent)));
  await ctx.close();
}

// ---- a phone ----
{
  const { ctx, page } = await fresh({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await page.goto(base + "/contact");
  await page.waitForTimeout(2500);
  const lay = await page.evaluate(() => {
    const s = (q) => document.querySelector(q).getBoundingClientRect();
    const btns = [...document.querySelectorAll("[data-floor]")].map((b) => b.getBoundingClientRect());
    return { sideways: document.documentElement.scrollWidth - innerWidth, btn: Math.min(...btns.map((b) => b.height)), w: Math.min(...btns.map((b) => b.width)), below: btns.every((b) => b.top > s("[data-car]").bottom), msgAbove: s("[data-message]").bottom <= s("[data-car]").top };
  });
  check("phone: recomposed: message, elevator, a 2×2 panel of big buttons below", lay.sideways <= 0 && lay.btn >= 44 && lay.w >= 140 && lay.below && lay.msgAbove, JSON.stringify(lay));
  await page.locator("[data-floor=collaborations]").tap();
  await page.waitForTimeout(4300);
  const car = await page.evaluate(() => { const r = document.querySelector("[data-car]").getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: document.querySelector("[data-car] h2")?.textContent }; });
  check("phone: a tap rides, and the car is in view when the doors open", car.h === "Good things happen when different minds meet." && car.top >= 0 && car.bottom <= 844, JSON.stringify(car));
  const vis = await page.evaluate(() => [...document.querySelectorAll("[data-social]")].every((e) => { const r = e.getBoundingClientRect(); return r.width > 100 && r.height > 30; }));
  check("phone: the socials are big and visible below the panel", vis);
  await shot(page, "phone");
  await page.locator("[data-floor=conversations]").tap();
  await page.waitForTimeout(4300);
  await page.locator("[data-paper]").tap();
  await page.waitForTimeout(800);
  const sheet = await page.evaluate(() => { const r = document.querySelector("[data-sheet]").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  check("phone: the paper fits the screen", sheet);
  await ctx.close();
}

// ---- reduced motion ----
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(base + "/contact");
  await page.waitForTimeout(300);
  check("reduced motion: drawn at once, no camera move", (await page.evaluate(() => getComputedStyle(document.querySelector("[data-elevator] path[pathLength]")).animationName)) === "none");
  await page.locator("[data-floor=ideas]").click();
  await page.waitForTimeout(150);
  check("reduced motion: a button takes you straight there, doors open", (await page.locator("[data-car] h2").textContent()) === "Have something interesting in mind?" && (await page.evaluate(() => scrollY)) < 5);
  await page.locator("[data-floor=conversations]").click();
  await page.waitForTimeout(150);
  await page.locator("[data-paper]").click();
  await page.locator("[data-sheet] input[name=name]").fill("QA");
  await page.locator("[data-sheet] input[name=email]").fill("qa@example.com");
  await page.locator("[data-sheet] textarea").fill("Hi");
  await page.route("mailto:*", (r) => r.abort());
  await page.locator("[data-stamp]").click();
  await page.waitForTimeout(200);
  check("reduced motion: no flying letter, the email app is asked for at once", (await page.locator("[data-envelope]").count()) === 0 && (await page.locator("[data-car] h2").textContent()) === "Until our paths cross again.");
  await ctx.close();
}

// ---- sound: off until asked, remembered, music plays, footsteps on the doors ----
{
  const { ctx, page } = await fresh({}, () => {
    // count footsteps (each makes a bandpass-filtered scuff)
    window.__steps = 0;
    const orig = AudioContext.prototype.createBiquadFilter;
    AudioContext.prototype.createBiquadFilter = function () {
      const f = orig.call(this);
      queueMicrotask(() => f.type === "bandpass" && window.__steps++);
      return f;
    };
  });
  await page.goto(base + "/");
  await page.waitForTimeout(1000);
  const btn = page.locator("[data-sound-toggle]");
  check("sound is off by default", (await btn.getAttribute("aria-pressed")) === "false" && (await page.evaluate(() => window.__c2Sound.state())) === "none");
  // footprints without sound: still drawn, silent
  const door = async (slug) => {
    const c = await page.evaluate((slug) => { const r = [...document.querySelectorAll(`a[data-door=${slug}] polygon`)].find((x) => x.getBoundingClientRect().width > 0).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, slug);
    await page.mouse.move(c[0], c[1], { steps: 3 });
    await page.waitForTimeout(400);
    await page.mouse.click(c[0], c[1]);
  };
  await door("about");
  await page.waitForTimeout(120);
  const p1 = await page.evaluate(() => [...document.querySelectorAll("[data-footprints] path")].filter((p) => +getComputedStyle(p).opacity > 0.1).length);
  await page.waitForTimeout(1700); // an unhurried walk: about 0.46 s a step
  const prints = await page.evaluate(() => {
    const ps = [...document.querySelectorAll("[data-footprints] path")];
    const b = ps.map((p) => p.getBoundingClientRect());
    return { n: ps.length, shown: ps.filter((p) => +getComputedStyle(p).opacity > 0.5).length, ys: b.map((r) => Math.round(r.y)), ws: b.map((r) => Math.round(r.width)) };
  });
  const walkingIn = prints.ys.every((y, i) => i === 0 || y < prints.ys[i - 1]) && prints.ws[0] > prints.ws[prints.ws.length - 1];
  check("choosing a door: footprints walk from you to the door, one step at a time", prints.n >= 4 && p1 < prints.n && prints.shown === prints.n && walkingIn, JSON.stringify(prints));
  await shot(page, "footprints");
  check("…silently while sound is off", (await page.evaluate(() => window.__steps)) === 0);
  await page.waitForURL("**/about");
  await page.waitForTimeout(800);
  // turn sound on in a room
  await page.locator("[data-sound-toggle]").click();
  await page.waitForTimeout(400);
  const on = await page.evaluate(() => ({ pressed: document.querySelector("[data-sound-toggle]").getAttribute("aria-pressed"), playing: window.__c2Sound.playing(), state: window.__c2Sound.state(), saved: localStorage.getItem("c2-sound") }));
  check("the sound button starts the music and remembers it", on.pressed === "true" && on.playing && on.state === "running" && on.saved === "on", JSON.stringify(on));
  // the music carries on between rooms
  await page.getByRole("link", { name: /back to corridor/i }).click();
  await page.waitForURL(base + "/");
  await page.waitForTimeout(2600);
  check("the music keeps playing back in the corridor", await page.evaluate(() => window.__c2Sound.playing()));
  await page.evaluate(() => (window.__c2Sound.log.length = 0));
  await door("work");
  await page.waitForTimeout(2300);
  const heard = await page.evaluate(() => window.__c2Sound.log.slice());
  const prints2 = await page.evaluate(() => document.querySelectorAll("[data-footprints] path").length);
  const steps = heard.filter((x) => x.startsWith("step")).length;
  check("with sound on, every footprint is a footstep from the recording", steps >= prints2 && prints2 >= 4 && (await page.evaluate(() => window.__c2Sound.stepsReady())) > 0, `${steps} steps for ${prints2} prints`);
  check("…then the handle clicks and the door creaks open", heard.indexOf("latch") > -1 && heard.indexOf("creak") > heard.indexOf("latch"), heard.join(" "));
  await page.waitForURL("**/work");
  // a fresh visit: remembered, but waits for the first click (browsers' rule)
  await page.goto(base + "/journey");
  await page.waitForTimeout(800);
  const before = await page.evaluate(() => ({ playing: window.__c2Sound.playing(), pressed: document.querySelector("[data-sound-toggle]").getAttribute("aria-pressed") }));
  await page.mouse.click(700, 300);
  await page.waitForTimeout(300);
  check("on the next visit the button shows on, and music starts with the first click", before.pressed === "true" && !before.playing && (await page.evaluate(() => window.__c2Sound.playing())));
  await page.locator("[data-sound-toggle]").click();
  await page.waitForTimeout(1000);
  check("turning it off stops the music and is remembered", !(await page.evaluate(() => window.__c2Sound.playing())) && (await page.evaluate(() => localStorage.getItem("c2-sound"))) === "off");
  await page.keyboard.press("Tab");
  check("the sound button is a real button with a name", (await page.getByRole("button", { name: /sound/i }).count()) === 1);
  await ctx.close();
}

// ---- reduced motion: no footprints, straight through ----
{
  const { ctx, page } = await fresh({ reducedMotion: "reduce" });
  await page.goto(base + "/");
  await page.waitForTimeout(800);
  const c = await page.evaluate(() => { const r = [...document.querySelectorAll("a[data-door=contact] polygon")].find((x) => x.getBoundingClientRect().width > 0).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await page.mouse.click(c[0], c[1]);
  await page.waitForTimeout(150);
  check("reduced motion: no footprints", (await page.locator("[data-footprints]").count()) === 0);
  await ctx.close();
}

check("no console errors", errors.length === 0, [...new Set(errors)].slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
console.log(`\n${results.filter((x) => x.startsWith("PASS")).length}/${results.length} passed`);
