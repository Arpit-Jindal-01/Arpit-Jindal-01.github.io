// Work room checks: the inventor's studio (Project Engine, Blueprint Cabinet, Inspection Bench) and the case-study template.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HOME + "/.npm/_npx/9833c18b2d85bc59/node_modules/playwright");
const base = process.env.URL ?? "http://localhost:3002";
const out = fileURLToPath(new URL("./screens/", import.meta.url));
const b = await chromium.launch({ channel: "chrome" });
let fails = 0;
const ok = (c, m, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${m}${x ? "  — " + x : ""}`); if (!c) fails++; };
const errors = [];
const mk = async (vp, opts = {}) => {
  const ctx = await b.newContext({ viewport: vp, ...opts });
  await ctx.addInitScript(() => sessionStorage.setItem("c2-intro-seen", "1"));
  const p = await ctx.newPage();
  // Next's dev-only hint when a lazily loaded image becomes the largest paint: living frames load their
  // screens only once hovered or centred, on purpose, so a hovered screen can become the LCP
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && !/Largest Contentful Paint|components\/image#loading/.test(m.text()) && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(String(e)));
  return p;
};
const slugs = ["trackza", "sangam", "rms", "wordoo", "prithvinet", "midnight-nft-auction", "timelock", "copilot-cli"];

// desktop: three things, in order: the engine, the cabinet, the bench
let p = await mk({ width: 1440, height: 900 });
await p.goto(base + "/work");
await p.waitForTimeout(1500);
const drawers = await p.locator("[data-cabinet] button[data-drawer]").count();
ok(drawers === 8, "the cabinet files all 8 projects as drawers", String(drawers));
const titles = await p.locator("[data-cabinet] [data-drawer]").allTextContents();
ok(["Wordoo", "Sangam", "Copilot CLI", "PrithviNet", "TimeLock", "TrackZa", "RMS", "NFT Auction"].every((n) => titles.some((t) => t.includes(n))), "every drawer is labelled", titles.map((t) => t.slice(0, 18)).join(" | "));
ok((await p.locator("[data-engine]").count()) === 1 && (await p.locator("[data-bench]").count()) === 1, "one engine and one inspection bench");
const clutter = await p.evaluate(() => ({
  machines: document.querySelectorAll("[data-machine-art], [data-machine], [data-note], [data-tag], [data-lever-button], [data-bay]").length,
  index: document.querySelectorAll("ol[aria-label=Projects]").length,
}));
ok(clutter.machines === 0 && clutter.index === 0, "no machines, floor labels, callouts, lever or duplicate index", JSON.stringify(clutter));
ok((await p.locator("h1").count()) === 1, "one h1");
ok((await p.locator("img[src*=staff], img[src*=salary]").count()) === 0, "no staff or salary images");
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
ok(overflow <= 0, "no sideways scroll on desktop", String(overflow));
ok((await p.locator("[data-message]").textContent()).includes("Making them work is the interesting part."), "the handwritten message hangs over the engine");
const read = await p.evaluate(() => [...document.querySelectorAll("[data-cabinet] [data-drawer]")].map((a) => {
  const t = a.querySelector("[class*=title]");
  return { fs: parseFloat(getComputedStyle(t).fontSize), cut: t.scrollWidth > t.clientWidth + 1 };
}));
ok(read.every((x) => x.fs >= 11 && !x.cut), "drawer labels are readable and not cut off at 1440", JSON.stringify(read[0]));
await p.locator("[data-cabinet] [data-drawer=sangam]").hover();
await p.waitForTimeout(700);
const hov = await p.evaluate(() => {
  const op = (sel) => [...document.querySelectorAll(sel)].map((e) => +getComputedStyle(e).opacity);
  return { near: document.querySelector("[data-studio]").dataset.near, mine: op("[class*=drawerWash][data-for=sangam]")[0], others: Math.max(...op("[class*=drawerWash]:not([data-for=sangam])")), out: getComputedStyle(document.querySelector("[class*=drawerArt][data-for=sangam]")).transform };
});
ok(hov.near === "sangam" && hov.mine > 0.9 && hov.others === 0 && hov.out !== "none", "hover: only that drawer slides out and takes colour", JSON.stringify(hov));
await p.mouse.move(20, 880);
await p.waitForTimeout(600);
ok((await p.evaluate(() => document.querySelector("[data-studio]").dataset.near)) === undefined, "leaving puts it back to graphite");
const g1 = await p.evaluate(() => document.querySelector("[data-gear]").getAttribute("transform"));
await p.waitForTimeout(600);
ok(g1 !== (await p.evaluate(() => document.querySelector("[data-gear]").getAttribute("transform"))), "the engine's gear idles");
await p.screenshot({ path: out + "s3-work-top.png" });

// keyboard: Tab to the first drawer, arrows move, Enter opens its blueprint on the bench, Esc puts it back
await p.goto(base + "/work");
await p.waitForTimeout(800);
let reached = false;
for (let k = 0; k < 15 && !reached; k++) {
  await p.keyboard.press("Tab");
  reached = await p.evaluate(() => document.activeElement?.dataset.drawer === "wordoo");
}
ok(reached, "keyboard reaches the first drawer (01 · Wordoo)");
ok(await p.evaluate(() => document.querySelector("[data-studio]").dataset.near === "wordoo" && getComputedStyle(document.activeElement).outlineStyle !== "none"), "keyboard focus is visible and colours the drawer");
await p.keyboard.press("ArrowDown");
await p.keyboard.press("ArrowDown");
ok(await p.evaluate(() => document.activeElement?.dataset.drawer === "copilot-cli"), "↓ moves between drawers");
await p.keyboard.press("End");
ok(await p.evaluate(() => document.activeElement?.dataset.drawer === "midnight-nft-auction"), "End jumps to the last drawer");
const phaseOf = () => p.evaluate(() => document.querySelector("[data-studio]").dataset.phase);
const presented = () => p.waitForSelector("[data-studio][data-phase=project-presented]", { timeout: 6000 });
await p.keyboard.press("Home");
await p.keyboard.press("Enter");
// the transfer: the engine wakes, a token rides the pipe into the drawer, the drawer opens
const seen = new Set();
const tokenAt = [];
for (let k = 0; k < 40; k++) {
  const st = await p.evaluate(() => {
    const s = document.querySelector("[data-studio]");
    const t = document.querySelector("[data-token]");
    const m = t && getComputedStyle(t).opacity > 0.5 ? t.getBoundingClientRect() : null;
    return { phase: s.dataset.phase, busy: s.hasAttribute("data-busy"), skip: !!document.querySelector("[data-skip]"), tok: m && [Math.round(m.x + m.width / 2), Math.round(m.y + m.height / 2)], token: t?.dataset.token };
  });
  seen.add(st.phase);
  if (st.tok) tokenAt.push(st.tok);
  if (st.phase === "project-presented") break;
  await p.waitForTimeout(90);
}
ok(["drawer-selected", "machine-activating", "project-transferring", "drawer-receiving", "project-presented"].every((x) => seen.has(x)), "selecting a drawer runs every stage of the transfer", [...seen].join(" → "));
const xs = tokenAt.map((q) => q[0]), ys = tokenAt.map((q) => q[1]);
ok(tokenAt.length >= 4 && Math.max(...ys) - Math.min(...ys) < 140 && Math.max(...xs) - Math.min(...xs) > 120, "the Wordoo token travels along the pipe from the engine to its drawer", JSON.stringify(tokenAt.slice(0, 3)) + "…" + JSON.stringify(tokenAt.at(-1)));
await p.waitForTimeout(1300);
const sh = await p.evaluate(() => {
  const sheet = document.querySelector("[data-sheet]");
  const s = document.querySelector("[data-studio]");
  return { url: location.pathname, shown: !sheet.hidden, title: sheet.querySelector("h2")?.textContent, focus: document.activeElement?.hasAttribute("data-sheet-title"), expanded: document.querySelector("[data-cabinet] [data-drawer=wordoo]").getAttribute("aria-expanded"), mini: !!sheet.querySelector("[data-machine-art=language]"), go: sheet.querySelector("[data-open-notebook]")?.getAttribute("href"), lit: s.hasAttribute("data-lit"), open: document.querySelector("[data-cabinet] [data-drawer=wordoo]").hasAttribute("data-open") };
});
ok(sh.url === "/work" && sh.shown && sh.title === "Wordoo" && sh.focus && sh.expanded === "true" && sh.mini && sh.go === "/work/wordoo" && sh.open, "the drawer opens and the Wordoo blueprint lies on the bench, focused, with its drawing and the way into its notebook", JSON.stringify(sh));
ok(sh.lit, "the spotlight is on over the bench");
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
ok(await p.evaluate(() => document.querySelector("[data-sheet]").hidden && document.activeElement?.dataset.drawer === "wordoo" && !document.querySelector("[data-studio]").hasAttribute("data-lit")), "Esc puts it back, the lamp goes off, focus returns to the drawer");
// after the first one, a second selection is quicker; clicking the same drawer again skips to the end
await p.locator("[data-cabinet] [data-drawer=timelock]").click();
await p.waitForTimeout(250);
await p.locator("[data-cabinet] [data-drawer=timelock]").click();
await p.waitForTimeout(150);
ok((await phaseOf()) === "project-presented" && (await p.locator("[data-sheet] h2").textContent()) === "TimeLock Predictions", "clicking the same drawer again skips straight to the bench");
// rapid clicks: only the last one is made, nothing overlaps
for (const d of ["rms", "trackza", "sangam"]) {
  await p.locator(`[data-cabinet] [data-drawer=${d}]`).click();
  await p.waitForTimeout(120);
}
const mid = await p.evaluate(() => ({ tokens: document.querySelectorAll("[data-token]").length, sel: document.querySelectorAll("[data-cabinet] [data-sel]").length, which: document.querySelector("[data-token]")?.dataset.token }));
await presented();
await p.waitForTimeout(900);
ok(mid.tokens === 1 && mid.sel === 1 && mid.which === "sangam" && (await p.locator("[data-sheet] h2").textContent()) === "Sangam" && (await p.locator("[data-cabinet] [aria-expanded=true]").count()) === 1, "rapid clicks: one token, one drawer, the last choice wins", JSON.stringify(mid));
const vis = await p.evaluate(() => { const s = document.querySelector("[data-sheet]").getBoundingClientRect(); const a = document.querySelector("[data-open-notebook]").getBoundingClientRect(); return a.bottom <= s.bottom + 1 && a.top >= s.top; });
ok(vis, "the blueprint's actions sit inside the sheet");
await p.screenshot({ path: out + "s4-blueprint.png" });
// the Skip button, and Esc mid-transfer
await p.locator("[data-cabinet] [data-drawer=prithvinet]").click();
await p.waitForTimeout(200);
await p.locator("[data-skip]").click();
await p.waitForTimeout(150);
ok((await phaseOf()) === "project-presented" && (await p.locator("[data-sheet] h2").textContent()) === "PrithviNet", "Skip jumps to the project on the bench");
await p.locator("[data-cabinet] [data-drawer=rms]").click();
await p.waitForTimeout(400);
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
ok(await p.evaluate(() => document.querySelector("[data-studio]").dataset.phase === "idle" && document.querySelector("[data-sheet]").hidden && getComputedStyle(document.querySelector("svg g[class*=token]")).opacity === "0"), "Esc during a transfer cancels it cleanly");
await p.locator("[data-put-back]").count().then((n) => n === 0) || (await p.locator("[data-put-back]").click());
await p.locator("[data-cabinet] [data-drawer=wordoo]").click();
await presented();
await p.waitForTimeout(800);
await p.locator("[data-put-back]").click();
await p.waitForTimeout(300);
ok(await p.evaluate(() => document.querySelector("[data-sheet]").hidden), "Put it back closes the blueprint");
await p.locator("[data-cabinet] [data-drawer=wordoo]").click();
await presented();
await p.waitForTimeout(800);
await p.locator("[data-open-notebook]").click();
await p.waitForURL(base + "/work/wordoo");
ok(true, "Open the notebook goes to Wordoo's case study");
await p.goBack();
await p.waitForURL(base + "/work");
await p.waitForTimeout(900);
ok(await p.evaluate(() => document.activeElement?.dataset.drawer === "wordoo" && document.querySelector("[data-studio]").dataset.near === "wordoo"), "Back: you are at the Wordoo drawer again");
const restored = await p.evaluate(() => ({ phase: document.querySelector("[data-studio]").dataset.phase, title: document.querySelector("[data-sheet] h2")?.textContent, lit: document.querySelector("[data-studio]").hasAttribute("data-lit") }));
ok(restored.phase === "project-presented" && restored.title === "Wordoo" && restored.lit, "Back: the workshop is as you left it (Wordoo on the bench, lamp on)", JSON.stringify(restored));

// every case study renders, with one h1 and no broken images
for (const s of slugs) {
  await p.goto(`${base}/work/${s}`);
  await p.waitForTimeout(500);
  const h1 = await p.locator("h1").count();
  const broken = await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    const wait = (i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }));
    await Promise.all([...document.images].map(wait));
    scrollTo(0, 0);
    return [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length;
  });
  const title = await p.title();
  ok(h1 === 1 && broken === 0 && title.includes("Arpit Jindal"), `case study /work/${s}`, `h1=${h1} broken=${broken} "${title}"`);
}
await p.goto(base + "/work/trackza");
await p.waitForTimeout(800);
await p.screenshot({ path: out + "p5-case-top.png" });
await p.screenshot({ path: out + "p5-case-full.png", fullPage: true });
await p.goto(base + "/work/rms");
await p.waitForTimeout(800);
await p.screenshot({ path: out + "p5-case-rms.png", fullPage: true });
ok((await p.locator("main a[href*=github]").count()) === 0, "RMS: no code link (client work)");
// screen viewer
await p.locator("button[aria-label^='Open full size']").first().click();
await p.waitForTimeout(400);
ok(await p.locator("dialog[open]").isVisible(), "screenshot opens in a dialog");
await p.screenshot({ path: out + "p5-viewer.png" });
ok(await p.evaluate(() => document.activeElement?.textContent?.includes("Close")), "focus moves to Close");
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
ok((await p.locator("dialog[open]").count()) === 0, "Escape closes the dialog");
ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-label")?.startsWith("Open full size")), "focus returns to the full-size button");
ok((await p.locator("[class*=window] [class*=bar]").count()) > 0, "RMS screens sit in a desktop-app window");
ok((await p.locator("[class*=phone] [class*=island]").count()) > 0, "RMS phone view sits in a phone");
const tab1 = p.locator("[role=tab]").first();
await tab1.focus();
await p.keyboard.press("ArrowRight");
await p.waitForTimeout(300);
ok((await p.locator("[role=tab][aria-selected=true]").first().textContent())?.includes("Daily purchases"), "→ moves to the next screen");
ok(await p.evaluate(() => document.activeElement?.getAttribute("aria-selected") === "true"), "focus follows the selected screen");
await p.getByRole("button", { name: "Next screen" }).first().click();
await p.waitForTimeout(300);
ok((await p.locator("[class*=window] img").first().getAttribute("src"))?.includes("adding_items"), "Next shows the third screen");
// pager and back
await p.locator("a[rel=next]").click();
await p.waitForURL(base + "/work/wordoo");
ok(true, "Next → goes to Wordoo");
await p.goto(base + "/work/timelock");
ok((await p.locator("a[href*='github.io']").count()) === 0, "TimeLock: no live link");
ok((await p.locator("img[src*='timelock']").count()) >= 2, "TimeLock shows its logo and app screen");
for (const [slug, n] of [["trackza", 3], ["sangam", 8], ["prithvinet", 6]]) {
  await p.goto(`${base}/work/${slug}`);
  ok((await p.locator("[role=tab]").count()) === n, `${slug}: ${n} screens to step through`);
}
await p.goto(base + "/work/sangam");
await p.waitForTimeout(800);
const scrolls = await p.evaluate(async () => {
  const sc = document.querySelector("[class*=phoneScreen]");
  sc.scrollIntoView();
  await new Promise((r) => setTimeout(r, 800));
  sc.scrollTop = 200;
  return sc.scrollHeight > sc.clientHeight && sc.scrollTop > 0;
});
ok(scrolls, "Sangam: a long screen scrolls inside the phone");
await p.goto(base + "/work/trackza");
ok((await p.getByText("trackza-demo.vercel.app").count()) >= 2, "TrackZa: browser shows the real demo address");
await p.goto(base + "/work/wordoo");
ok((await p.locator("button[aria-label^='View larger']").count()) > 0, "Wordoo artwork stays in picture frames");
await p.goto(base + "/work/timelock");
await p.getByRole("link", { name: /APJ: back to the corridor/ }).click();
await p.waitForURL(base + "/");
await p.waitForTimeout(1600);
ok(true, "the logo still goes back to the corridor from a case study");
const r404 = await p.goto(base + "/work/not-a-project");
ok(r404.status() === 404, "unknown project is a 404");

// door → workshop
await p.goto(base + "/");
await p.waitForTimeout(800);
await p.locator("svg:visible a[data-door=work] rect").first().click();
await p.waitForURL(base + "/work");
await p.waitForTimeout(1500);
ok((await p.evaluate(() => getComputedStyle(document.getElementById("door-veil")).opacity)) === "0", "door → Work room, veil lifted");

// the incubator: steam on the engine, a tag, a note, and the way to the Contact room
p = await mk({ width: 1440, height: 900 });
await p.goto(base + "/work");
await p.waitForTimeout(1500);
const inc = await p.evaluate(() => ({ tag: document.querySelector("[data-studio] > div [data-incubator-tag]")?.textContent, wisps: document.querySelectorAll("[data-pot] path[class*=wisp]").length, archive: [...document.querySelectorAll("[data-cabinet] [data-drawer]")].some((d) => /brewing|making/i.test(d.textContent)) }));
ok(/In the making/i.test(inc.tag) && /Something interesting is brewing/.test(inc.tag) && inc.wisps === 3 && !inc.archive, "the pot steams; its tag says something is brewing (nothing invented); nothing in the making is in the archive", JSON.stringify(inc));
await p.locator("[data-cabinet] [data-drawer=sangam]").click();
await presented();
await p.waitForTimeout(400);
await p.locator("[data-studio] > div [data-incubator-tag]").click();
await p.waitForTimeout(2600);
const note = await p.evaluate(() => ({ text: document.querySelector("[data-note-desk]")?.textContent, focus: document.activeElement?.hasAttribute("data-note-title"), sheet: document.querySelector("[data-sheet] h2")?.textContent, cooking: document.querySelector("[data-studio]").hasAttribute("data-cooking") }));
ok(note.cooking && /Something new is taking shape\./.test(note.text) && /Maybe the next project could be yours\./.test(note.text) && /build something together/i.test(note.text) && /Start a conversation/i.test(note.text) && note.focus, "the note unfolds with its three lines and Start a conversation, focused", JSON.stringify(note).slice(0, 200));
ok(note.sheet === "Sangam", "opening the incubator leaves the project on the bench");
await p.screenshot({ path: out + "u6-incubator.png" });
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
ok(await p.evaluate(() => !document.querySelector("[data-note-desk]") && document.activeElement?.hasAttribute("data-incubator-tag") && document.querySelector("[data-sheet] h2")?.textContent === "Sangam"), "Esc folds the note away (the project stays), focus back on the tag");
await p.locator("[data-cabinet] [data-drawer=rms]").click();
await p.waitForTimeout(300);
await p.locator("[data-pot-hit]").click();
await p.waitForTimeout(300);
ok(await p.evaluate(() => document.querySelector("[data-studio]").dataset.phase === "idle" && !!document.querySelector("[data-note-desk]") && getComputedStyle(document.querySelector("svg g[class*=token]")).opacity === "0"), "opening the incubator mid-transfer stops the transfer cleanly");
await p.waitForTimeout(2400);
await p.locator("[data-note-desk] [data-start-conversation]").click();
await p.waitForURL(base + "/contact", { timeout: 6000 });
await p.waitForTimeout(1500);
ok((await p.evaluate(() => getComputedStyle(document.getElementById("door-veil")).opacity)) === "0", "Start a conversation turns the page into the Contact room");
await p.waitForSelector("[data-room4][data-in]", { timeout: 12000, state: "attached" });
await p.waitForTimeout(1200);
const f4 = await p.evaluate(() => ({ label: document.querySelector("[data-paper]")?.textContent, note: document.querySelector("[data-invite-note]")?.textContent, focus: document.activeElement?.hasAttribute("data-paper") }));
ok(f4.label === "pick up the paper to contact me" && /pick up the paper to contact me/.test(f4.note ?? "") && f4.focus, "…and the elevator rides to floor 04, where the paper says pick it up to contact me (focused)", JSON.stringify(f4));

// a notebook's way back goes to the workshop, with that project back on the bench
await p.goto(base + "/work/timelock");
await p.waitForTimeout(800);
ok((await p.locator("header [data-back-workshop]").count()) === 1 && (await p.locator("header a", { hasText: "Back to corridor" }).count()) === 0, "in a notebook, the header says Back to workshop");
await p.locator("header [data-back-workshop]").click();
await p.waitForURL(base + "/work");
await p.waitForTimeout(1000);
ok(await p.evaluate(() => document.querySelector("[data-sheet] h2")?.textContent === "TimeLock Predictions" && document.activeElement?.dataset.drawer === "timelock"), "Back to workshop: TimeLock is on the bench, focus on its drawer");

// phone: the engine in close-up, then the cabinet as a stack of drawers
p = await mk({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await p.goto(base + "/work");
await p.waitForTimeout(1500);
ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "mobile: no sideways scroll in the studio");
const mob = await p.evaluate(() => {
  const banner = document.querySelector("[data-message]").getBoundingClientRect();
  const stage = document.querySelector("[data-studio] svg").parentElement.getBoundingClientRect();
  const list = [...document.querySelectorAll("[data-phone-cabinet] button[data-drawer]")];
  return { above: banner.bottom <= stage.top + 1, n: list.length, minH: Math.min(...list.map((a) => a.getBoundingClientRect().height)), hallDrawers: document.querySelector("[data-cabinet] button").checkVisibility() };
});
ok(mob.above && mob.n === 8 && mob.minH >= 44 && !mob.hallDrawers, "phone: message, engine close-up, then 8 big tap targets in the cabinet panel", JSON.stringify(mob));
await p.screenshot({ path: out + "s3-m-work-full.png", fullPage: true });
await p.locator("[data-phone-cabinet] [data-drawer=timelock]").tap();
await p.waitForTimeout(250);
const phSeq = await p.evaluate(() => document.querySelector("[data-studio]").dataset.phase);
await p.waitForSelector("[data-studio][data-phase=project-presented]", { timeout: 5000 });
await p.waitForTimeout(500);
ok(phSeq !== "project-presented" && phSeq !== "idle", "phone: a tap runs the short transfer first", phSeq);
const ph = await p.evaluate(() => {
  const d = document.querySelector("#st-ph-timelock");
  const go = d.querySelector("[data-open-notebook]");
  return { open: !d.hidden, exp: document.querySelector("[data-phone-cabinet] [data-drawer=timelock]").getAttribute("aria-expanded"), title: d.querySelector("h2")?.textContent, goH: go?.getBoundingClientRect().height };
});
ok(ph.open && ph.exp === "true" && ph.title === "TimeLock Predictions" && ph.goH >= 44, "phone: tapping a drawer opens its blueprint in place, with a big Open the notebook button", JSON.stringify(ph));
await p.locator("#st-ph-timelock [data-open-notebook]").tap();
await p.waitForURL(base + "/work/timelock", { timeout: 5000 });
ok(true, "phone: Open the notebook opens the project");
const hb = await p.locator("header [data-back-workshop]").boundingBox();
ok(hb && hb.height <= 48, "phone: the notebook's Back to workshop fits on one line", JSON.stringify(hb));
await p.goto(base + "/work");
await p.waitForTimeout(1200);
await p.locator("[data-phone-incubator] [data-incubator-tag]").tap();
await p.waitForTimeout(2400);
const pn = await p.locator("[data-note-phone] [data-start-conversation]").boundingBox();
ok(pn && pn.height >= 44, "phone: the incubator opens in place with a big Start a conversation button", JSON.stringify(pn));
await p.goto(base + "/work/trackza");
await p.waitForTimeout(800);
ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "mobile: no sideways scroll in a case study");

// reduced motion
p = await mk({ width: 1280, height: 800 }, { reducedMotion: "reduce" });
await p.goto(base + "/work");
await p.waitForTimeout(300);
const rm = await p.evaluate(() => ({
  line: getComputedStyle(document.querySelector("[data-engine] path")).animationName,
  cam: getComputedStyle(document.querySelector("[data-studio]").firstElementChild).animationName,
  gear: document.querySelector("[data-gear]").getAttribute("transform"),
}));
ok(rm.line === "none" && rm.cam === "none", "reduced motion: no drawing-in and no camera move", JSON.stringify(rm));
await p.waitForTimeout(700);
ok((await p.evaluate(() => document.querySelector("[data-gear]").getAttribute("transform"))) === rm.gear, "reduced motion: the gear stands still");
await p.locator("[data-cabinet] [data-drawer=prithvinet]").click();
await p.waitForTimeout(150);
ok((await p.evaluate(() => document.querySelector("[data-studio]").dataset.phase)) === "project-presented" && (await p.evaluate(() => getComputedStyle(document.querySelector("[data-token]")).opacity)) === "0", "reduced motion: no transfer, the project is presented at once");
const rmo = await p.evaluate(() => ({ shown: !document.querySelector("[data-sheet]").hidden, t: getComputedStyle(document.querySelector("[data-sheet]")).transform }));
ok(rmo.shown, "reduced motion: the blueprint simply appears on the bench", JSON.stringify(rmo));

console.log(errors.length ? "console:\n" + [...new Set(errors)].join("\n") : "no console errors or warnings");
await b.close();
process.exit(fails ? 1 : 0);
