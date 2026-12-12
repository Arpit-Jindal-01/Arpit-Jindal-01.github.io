// Work room checks: the studio (Project Wall, workstation, desk card), and the case-study template.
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
  p.on("console", (m) => ["error", "warning"].includes(m.type()) && !/Largest Contentful Paint|components\/image#loading/.test(m.text()) && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(String(e)));
  return p;
};
const slugs = ["trackza", "sangam", "rms", "wordoo", "prithvinet", "midnight-nft-auction", "timelock", "copilot-cli"];
const main6 = ["wordoo", "sangam", "rms", "trackza", "prithvinet", "timelock"];
const archive = ["copilot-cli", "midnight-nft-auction"];
const state = (p) => p.evaluate(() => {
  const w = document.querySelector("[data-wall]");
  return {
    sel: w.dataset.selected ?? null,
    look: w.dataset.look,
    page: document.querySelector("[data-frames]").dataset.page,
    lit: [...document.querySelectorAll("[data-frame][data-active]")].map((f) => f.dataset.frame),
    pressed: [...document.querySelectorAll("[data-frame][aria-pressed=true]")].map((f) => f.dataset.frame),
    layers: [...document.querySelectorAll("[data-layer]")].map((l) => l.dataset.layer),
    explore: document.querySelector("[data-explore]")?.getAttribute("href") ?? null,
    name: document.querySelector("[data-info] h2")?.textContent ?? null,
    head: getComputedStyle(document.querySelector("[data-wall] svg g[class*=head]")).rotate,
  };
});
const onWall = (p) => p.locator("[data-frames] button[data-frame]").evaluateAll((l) => l.map((f) => f.dataset.frame));
const pick = async (p, id) => {
  if (!(await p.locator(`[data-frame="${id}"]`).count())) await p.locator(`[data-page-tab="${archive.includes(id) ? 1 : 0}"]`).click();
  await p.locator(`[data-frame="${id}"]`).click();
};
const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };

// ---------------------------------------------------------------- desktop: one studio
let p = await mk({ width: 1440, height: 900 });
await p.goto(base + "/work");
await p.waitForTimeout(1200);
let frames = await onWall(p);
ok(frames.join() === main6.join(), "the main wall hangs the six chosen projects, RMS and TrackZa among them, in order", frames.join(" "));
const labels = await p.locator("[data-frames] [data-frame]").allTextContents();
ok(["Wordoo", "Sangam", "RMS", "TrackZa", "PrithviNet", "TimeLock"].every((n, i) => labels[i].includes(n) && labels[i].includes("0" + (i + 1))), "every frame has its number and title", labels.map((t) => t.slice(0, 14)).join(" | "));
ok(await p.evaluate(() => [...document.querySelectorAll("[data-frame]")].every((f) => f.querySelector("svg[data-symbol]") && document.getElementById(f.getAttribute("aria-describedby"))?.textContent.length > 10)), "each frame has its own drawing and a description for screen readers");
const tabs = await p.locator("[data-page-tab]").allTextContents();
ok(tabs.length === 2 && /Main wall/.test(tabs[0]) && /Archive/.test(tabs[1]) && (await p.locator("[data-page-tab='0']").getAttribute("aria-pressed")) === "true", "two pages: the main wall and an archive", tabs.join(" | "));
await p.locator("[data-page-tab='1']").click();
await p.waitForTimeout(200);
frames = await onWall(p);
const archLabels = await p.locator("[data-frames] [data-frame]").allTextContents();
ok(frames.join() === archive.join() && /07/.test(archLabels[0]) && /Copilot CLI/.test(archLabels[0]) && /08/.test(archLabels[1]) && /NFT Auction/.test(archLabels[1]), "the archive holds Copilot CLI (07) and NFT Auction (08)", archLabels.join(" | "));
ok((await p.locator("[data-frames] li[class*=empty]").count()) === 4, "the archive keeps the wall's 3×2 rhythm (empty hooks, never smaller frames)");
await p.locator("[data-page-tab='0']").click();
await p.waitForTimeout(200);
ok((await p.locator("h1").count()) === 1, "one h1");
ok((await p.locator("img[src*=staff], img[src*=salary]").count()) === 0, "no staff or salary images");
ok((await p.locator("[data-wall] svg g[class*=face], [data-wall] img[src*=portrait], [data-wall] image").count()) === 0, "the developer is a drawing seen from behind: no portrait, photo or traced face");
ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "no sideways scroll on desktop");
const g0 = await p.evaluate(() => {
  const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  const f = [...document.querySelectorAll("[data-frame] [class*=canvas]")].map(rect);
  const panel = rect(document.querySelector("[data-panel]"));
  const screen = rect(document.querySelector("[data-screen]"));
  return { rows: [f[0].t, f[3].t].every((t, k) => f.slice(k * 3, k * 3 + 3).every((r) => Math.abs(r.t - t) < 2)), same: f.every((r) => Math.abs(r.w - f[0].w) < 1.5 && Math.abs(r.h - f[0].h) < 1.5), inPanel: f.every((r) => r.l >= panel.l && r.r <= panel.r && r.b <= panel.b + 1), leftOfScreen: panel.r < screen.l, fw: Math.round(f[0].w), sw: Math.round(screen.w) };
});
ok(await p.evaluate(() => [...document.querySelectorAll("[data-frame]")].every((f) => f.querySelector("[class*=note]")?.textContent.trim().length > 2)), "each frame carries a handwritten note (its category, from the project data)");
const board = await p.evaluate(() => { const c = document.querySelector("[data-workstation] svg").getBoundingClientRect(); const s = document.querySelector("[data-screen]").getBoundingClientRect(); return Math.abs((s.left + s.right) / 2 - (c.left + c.width * 740 / 1200)) < 3; });
ok(board, "the monitor stands at the centre of the workstation, right in front of him");
ok(g0.rows && g0.same && g0.inPanel && g0.leftOfScreen, "three across, two down, equal frames, all inside the wall's panel, left of the monitor", JSON.stringify(g0));
ok(g0.sw >= 360 && g0.sw >= g0.fw * 2.5, "the monitor is the biggest thing at the desk: its screen is many frames wide", JSON.stringify(g0));
const idle = await state(p);
ok(idle.sel === null && idle.look === "wall" && idle.head === "-5deg" && idle.layers.length === 0 && !idle.explore, "at rest: the screen is off and he glances back at the wall", JSON.stringify(idle));
ok(/pick a project/i.test(await p.locator("[data-idle]").textContent()) && /Pick a project/i.test(await p.locator("[data-info]").textContent()), "the dark screen and the project sheet both say to pick a project");
ok((await p.locator("[class*=info]:not([data-info]), [class*=desc]").count()) === 0, "no floating description under the desk");
await p.screenshot({ path: out + "w1-wall.png" });

// hover: warm colour, the drawing moves, the title steps forward, depth
const before = await p.evaluate(() => { const f = document.querySelector("[data-frame=sangam]"); return { wash: +getComputedStyle(f.querySelector("[class*=wash]")).opacity }; });
await p.locator("[data-frame=sangam]").hover();
await p.waitForTimeout(150);
const moving = await p.evaluate(() => getComputedStyle(document.querySelector("[data-frame=sangam] [data-move]")).animationName);
await p.waitForTimeout(500);
const hv = await p.evaluate(() => { const f = document.querySelector("[data-frame=sangam]"); const c = f.querySelector("[class*=canvas]"); return { wash: +getComputedStyle(f.querySelector("[class*=wash]")).opacity, col: getComputedStyle(f.querySelector("[class*=title]")).color, lift: getComputedStyle(c).translate }; });
ok(hv.wash > before.wash && /142, 82, 56/.test(hv.col) && hv.lift !== "none" && hv.lift !== "0px" && moving !== "none", "hover: a warm wash, the drawing moves, the title turns terracotta, the frame lifts", JSON.stringify({ before, hv, moving }));
ok((await state(p)).sel === null, "hovering alone chooses nothing");
const badges = await p.locator("[data-frame] [data-client]").evaluateAll((l) => l.map((b) => b.closest("[data-frame]").dataset.frame + ":" + b.textContent));
ok(badges.length === 1 && badges[0] === "rms:client project", "RMS carries a 'client project' mark (and no other frame does)", badges.join());
const anno = await p.evaluate(() => { const f = document.querySelector("[data-frame=sangam]"); return { a: [...f.querySelectorAll("[class*=anno]")].map((e) => +getComputedStyle(e).opacity), dash: getComputedStyle(f.querySelector("[class*=ink]")).strokeDasharray, len: f.querySelector("[class*=ink]").getAttribute("pathLength") }; });
ok(anno.a.length === 2 && anno.a.every((o) => o > 0.5) && anno.len === "1" && anno.dash !== "none", "hover: the pencil lines draw themselves and two handwritten notes (its stack) appear around the drawing", JSON.stringify(anno));

// click: the frame lights, he turns to the screen and types, the screen switches on, the card fills in
await p.locator("[data-frame=rms]").click();
await p.waitForTimeout(650);
const typing = await p.evaluate(() => document.querySelector("[data-wall]").hasAttribute("data-typing"));
const bpNow = await p.evaluate(() => document.querySelector("[data-wall]").hasAttribute("data-blueprint") && document.querySelectorAll("svg[class*=bpLines]").length === 1);
await p.waitForTimeout(500);
const t1 = await state(p);
ok(t1.sel === "rms" && t1.lit.join() === "rms" && t1.pressed.join() === "rms" && t1.look === "screen" && t1.head === "3deg", "click: the RMS frame lights and he turns to the screen", JSON.stringify(t1));
ok(typing, "…and types for a moment");
ok(bpNow, "the blueprint moment: the room turns to a technical drawing for a breath, a construction line runs from the frame to the screen");
const lampOn = await p.evaluate(() => ({ lamp: document.querySelector("[data-wall]").dataset.lamp, head: getComputedStyle(document.querySelector("[data-lamp-art] g[class*=lampHead]")).rotate, cone: +getComputedStyle(document.querySelector("[data-lamp-art] [class*=cone]")).opacity, dim: +getComputedStyle(document.querySelector("[class*=dim]")).opacity, bp: document.querySelector("[data-wall]").hasAttribute("data-blueprint"), lines: document.querySelectorAll("svg[class*=bpLines]").length }));
ok(lampOn.lamp === "on" && /-6\ddeg/.test(lampOn.head) && lampOn.cone > 0.9 && lampOn.dim > 0.9, "the desk lamp has turned to the monitor and its light is on; the room around is a little dimmer", JSON.stringify(lampOn));
ok(!lampOn.bp && lampOn.lines === 0, "…and the blueprint has faded again (it is short)", JSON.stringify(lampOn));
await p.waitForTimeout(2500);
const focus = await p.evaluate(() => ({ dim: +getComputedStyle(document.querySelector("[class*=dim]")).opacity, others: [...document.querySelectorAll("[data-frames] li")].filter((l) => !l.querySelector("[data-active]")).map((l) => +getComputedStyle(l).opacity), lit: +getComputedStyle(document.querySelector("[data-frame=rms]").closest("li")).opacity, sheet: +getComputedStyle(document.querySelector("[data-info]")).opacity }));
ok(focus.dim === 1 && focus.others.every((o) => o < 0.6) && focus.lit === 1 && focus.sheet === 1, "the lit focus stays for as long as the project is chosen: the room and the other frames stay dimmed, RMS and its sheet stay bright", JSON.stringify(focus));
await p.locator("[data-frame=wordoo]").hover();
await p.waitForTimeout(700);
ok(await p.evaluate(() => +getComputedStyle(document.querySelector("[data-frame=wordoo]").closest("li")).opacity === 1), "hovering a dimmed frame brings it forward to read");
await p.mouse.move(5, 5);
const lit = await p.evaluate(() => getComputedStyle(document.querySelector("[data-frame=rms] [class*=canvas]")).boxShadow);
ok(/142, 82, 56/.test(lit) && /232, 201, 155/.test(lit), "the chosen frame glows warm, with a terracotta moulding");
const scr = await p.evaluate(() => { const s = document.querySelector("[data-screen]"); const im = s.querySelector("img"); return { on: s.hasAttribute("data-on"), src: im?.getAttribute("src"), loaded: im?.complete && im.naturalWidth > 0, label: s.getAttribute("aria-label") }; });
ok(scr.on && scr.src?.startsWith("/projects/rms/") && !/staff|salary/.test(scr.src) && scr.loaded && /RMS|Restaurant/.test(scr.label), "the screen shows RMS's real interface", JSON.stringify(scr));
const card = await p.evaluate(() => ({ text: document.querySelector("[data-info]").innerText, href: document.querySelector("[data-info] [data-explore]")?.getAttribute("href") }));
ok(card.href === "/work/rms" && /Restaurant Management System/.test(card.text) && /EXPLORE PROJECT/i.test(card.text) && /CLIENT WORK/i.test(card.text), "the project sheet: title, line, category and status, EXPLORE PROJECT to the case study", card.text.replace(/\s+/g, " ").slice(0, 160));
const g1 = await p.evaluate(() => {
  const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  const c = rect(document.querySelector("[data-info]")), s = rect(document.querySelector("[data-screen]")), pn = rect(document.querySelector("[data-panel]"));
  const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
  return { cardScreen: hit(c, s), cardPanel: hit(c, pn), cardRight: c.l > s.l };
});
ok(!g1.cardScreen && !g1.cardPanel && g1.cardRight, "the sheet hangs on the wall beside the monitor, covering neither the screen nor the board", JSON.stringify(g1));
await p.waitForTimeout(400);
await p.screenshot({ path: out + "w2-rms.png" });
await p.waitForTimeout(1200);
ok(await p.evaluate(() => !document.querySelector("[data-wall]").hasAttribute("data-typing")), "after typing, his hands come to rest");

// switching: the old frame goes back, the new one lights, the screen crossfades (old under new, then only new)
await p.locator("[data-frame=trackza]").click();
await p.waitForTimeout(120);
const mid = await state(p);
ok(mid.layers.join() === "rms,trackza" && mid.lit.join() === "trackza", "switching: the new screen fades in over the old one; only the new frame is lit", JSON.stringify(mid));
await p.waitForTimeout(800);
const t2 = await state(p);
ok(t2.layers.join() === "trackza" && t2.explore === "/work/trackza", "…then only the new screen is left", JSON.stringify(t2));
const taScr = await p.evaluate(() => ({ src: document.querySelector("[data-screen] img")?.getAttribute("src"), addr: document.querySelector("[data-screen]").textContent }));
ok(taScr.src === "/projects/trackza/logo.png", "TrackZa (main wall): the monitor shows only its logo", JSON.stringify(taScr));
// an archived project: its tab, then its frame
await pick(p, "copilot-cli");
await p.waitForTimeout(800);
const ta = await state(p);
ok(ta.sel === "copilot-cli" && ta.page === "1", "from the archive: Copilot CLI goes on the screen", JSON.stringify(ta));
const term = await p.evaluate(() => ({ term: !!document.querySelector("[data-screen] [class*=termBar]"), imgs: [...document.querySelectorAll("[data-screen] img")].map((i) => i.getAttribute("src")) }));
ok(term.term && term.imgs.every((s) => s.startsWith("/projects/copilot/terminal")), "Copilot CLI is a terminal, with its real terminal screenshots", JSON.stringify(term));
await p.screenshot({ path: out + "w3-copilot.png" });
await p.locator("[data-page-tab='0']").click();
await p.waitForTimeout(200);
ok((await state(p)).sel === "copilot-cli", "turning back to the main wall leaves Copilot CLI on the screen");
// every project: the right kind of screen, from its own images only
const kinds = {};
for (const s of [...main6, ...archive]) {
  await pick(p, s);
  await p.waitForTimeout(650);
  kinds[s] = await p.evaluate((s) => {
    const sc = document.querySelector(`[data-layer="${s}"]`);
    const imgs = [...sc.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    const k = sc.querySelector("[data-kind=logo]") ? "logo" : sc.querySelector("[class*=phones]") ? "phones" : sc.querySelector("[class*=termBar]") ? "terminal" : sc.querySelector("[class*=appBar]") ? "app" : "placeholder";
    return { kind: k, own: imgs.length > 0 && imgs.every((x) => x.startsWith("/projects/") && !/staff|salary|char\.|bg\./.test(x) && (k === "logo") === /logo/.test(x)), n: imgs.length };
  }, s);
}
ok(main6.every((s) => kinds[s].kind === "logo" && kinds[s].n === 1) && kinds["copilot-cli"].kind === "terminal" && kinds["midnight-nft-auction"].kind === "app" && Object.values(kinds).every((k) => k.own), "the six main-wall projects show only their own logo; Copilot CLI and the NFT auction (no logo) keep their real screens; never staff or salary images", JSON.stringify(kinds));
// rapid clicks: the last one wins, nothing piles up
await p.locator("[data-page-tab='0']").click();
for (const d of ["rms", "wordoo", "sangam", "timelock"]) {
  await p.locator(`[data-frame="${d}"]`).click();
  await p.waitForTimeout(70);
}
const rapid = await state(p);
await p.waitForTimeout(800);
const settled = await state(p);
ok(rapid.layers.length <= 2 && settled.layers.join() === "timelock" && settled.lit.join() === "timelock" && settled.name === "TimeLock Predictions", "rapid clicks: at most two screens at once, the last choice wins", JSON.stringify({ rapid: rapid.layers, settled: settled.layers }));
await p.locator("[data-frame=timelock]").click();
await p.waitForTimeout(200);
ok((await state(p)).layers.join() === "timelock", "clicking the lit frame again changes nothing");
// keyboard: Tab reaches the first frame; arrows move in the grid; Enter chooses; Esc switches the screen off
await p.goto(base + "/work");
await p.waitForTimeout(800);
let reached = false;
for (let k = 0; k < 24 && !reached; k++) {
  await p.keyboard.press("Tab");
  reached = await p.evaluate(() => document.activeElement?.dataset.frame === "wordoo");
}
ok(reached, "keyboard reaches the first frame (01 · Wordoo)");
const fv = await p.evaluate(() => getComputedStyle(document.activeElement.querySelector("[class*=canvas]")).outlineStyle);
ok(fv !== "none", "keyboard focus is visible", fv);
await p.keyboard.press("ArrowRight");
await p.keyboard.press("ArrowRight");
ok(await p.evaluate(() => document.activeElement?.dataset.frame === "rms"), "→ moves along the row");
await p.keyboard.press("ArrowDown");
ok(await p.evaluate(() => document.activeElement?.dataset.frame === "timelock"), "↓ moves down a row");
await p.keyboard.press("Home");
ok(await p.evaluate(() => document.activeElement?.dataset.frame === "wordoo"), "Home jumps to the first frame");
await p.keyboard.press("End");
ok(await p.evaluate(() => document.activeElement?.dataset.frame === "timelock"), "End jumps to the last frame");
await p.keyboard.press("Enter");
await p.waitForTimeout(700);
const kb = await state(p);
ok(kb.sel === "timelock" && kb.explore === "/work/timelock" && (await p.locator("[data-info]").getAttribute("aria-live")) === "polite", "Enter puts the project on the screen, announced politely", JSON.stringify(kb));
await p.keyboard.press("Escape");
await p.waitForTimeout(500);
const offS = await state(p);
ok(offS.sel === null && offS.look === "wall" && offS.layers.length === 0 && (await p.evaluate(() => document.activeElement?.dataset.frame)) === "timelock", "Esc switches the screen off; he looks back at the wall; focus stays on the frame", JSON.stringify(offS));
await p.waitForTimeout(1100);
ok(await p.evaluate(() => document.querySelector("[data-wall]").dataset.lamp === "off" && getComputedStyle(document.querySelector("[data-lamp-art] g[class*=lampHead]")).rotate === "0deg"), "…and the lamp turns back down and goes out");
// EXPLORE PROJECT opens the case study
await p.locator("[data-frame=wordoo]").click();
await p.waitForTimeout(600);
await p.locator("[data-explore]").click();
await p.waitForURL(base + "/work/wordoo", { timeout: 6000 });
ok(true, "EXPLORE PROJECT opens Wordoo's case study");

// the living studio: he is already working when you come in, and keeps working now and then
p = await mk({ width: 1440, height: 900 });
await p.goto(base + "/work");
const pose = () => p.evaluate(() => [...document.querySelectorAll("[data-workstation] svg g")].map((g) => g.getAttribute("transform") ?? "").join("|"));
const p0 = await pose();
let moved = 0;
for (let k = 0; k < 14; k++) { await p.waitForTimeout(400); if ((await pose()) !== p0) moved++; }
ok(moved > 0, "the developer is already at work when you come in (typing, small movements)", String(moved));
ok(await p.evaluate(() => { const c = document.querySelector("[data-editor] [class*=caret]"); return !!c && getComputedStyle(c).animationName !== "none"; }), "before a choice the monitor shows his editor with a blinking caret");
ok(await p.evaluate(() => !!document.querySelector("[data-invention] [class*=pilot]") && !!document.querySelector("[data-invention] [class*=progress]") && !/%/.test(document.querySelector("[data-invention]").textContent)), "the upcoming-projects drawer has a pilot light and a working indicator (no percentage)");
// the inventor's notebook
await p.locator("[data-notebook-open]").click();
await p.waitForTimeout(500);
const nb = await p.evaluate(() => { const d = document.querySelector("dialog[data-notebook]"); return { open: d.open, page: d.querySelector("[data-page]")?.dataset.page, text: d.innerText, focusIn: d.contains(document.activeElement) }; });
ok(nb.open && nb.page === "wordoo" && /how it is built/.test(nb.text) && /Flutter app \(Dart\)/.test(nb.text) && /page 1 of 8/.test(nb.text) && nb.focusIn, "the notebooks on the desk open the inventor's notebook, starting with Wordoo's real architecture", JSON.stringify({ ...nb, text: nb.text.slice(0, 120) }));
await p.locator("[data-nb-next]").click();
await p.waitForTimeout(450);
const leaf = await p.evaluate(() => { const l = document.querySelector("dialog [class*=leaf]"); return l ? { faces: l.querySelectorAll("[data-face]").length, back: l.querySelector("[data-face=back]").textContent.includes("Sangam"), front: l.querySelector("[data-face=front]").textContent.length > 20, mid: getComputedStyle(l).transform !== "none" } : null; });
await p.waitForTimeout(800);
ok(leaf && leaf.faces === 2 && leaf.back && leaf.front && leaf.mid && (await p.locator("dialog [data-page]").getAttribute("data-page")) === "sangam" && !(await p.locator("dialog [class*=leaf]").count()) && /page 2 of 8/.test(await p.locator("dialog").innerText()), "turning the page: the page turns over in 3D, Wordoo's notes on its front and Sangam on its back, and lies flat", JSON.stringify(leaf));
await p.keyboard.press("ArrowRight");
await p.keyboard.press("ArrowRight");
await p.waitForTimeout(1200);
ok((await p.locator("dialog [data-page]").getAttribute("data-page")) === "rms", "→ turns the page too, one page at a time (a second press mid-turn is ignored)");
await p.screenshot({ path: out + "w4b-notebook.png" });
await p.keyboard.press("Escape");
await p.waitForTimeout(300);
ok(await p.evaluate(() => !document.querySelector("dialog[data-notebook]").open && document.activeElement?.hasAttribute("data-notebook-open")), "Esc closes the notebook and returns to the studio, focus back on the notebooks");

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
await p.locator("svg:visible a[data-door=work] polygon").first().click();
await p.waitForURL(base + "/work");
await p.waitForTimeout(1500);
ok((await p.evaluate(() => getComputedStyle(document.getElementById("door-veil")).opacity)) === "0", "door → Work room, veil lifted");

// upcoming projects: a label on the desk drawer, its three lines, and the way to the Contact room
p = await mk({ width: 1440, height: 900 });
await p.goto(base + "/work");
await p.waitForTimeout(1200);
const tag = p.locator("[data-cooking-tag]");
ok(/upcoming projects/i.test(await tag.textContent()) && (await tag.getAttribute("aria-expanded")) === "false", "the desk's top drawer is labelled 'upcoming projects'");
ok(/currently running/i.test(await p.locator("[data-running]").textContent()) && /standby/i.test(await p.locator("[data-running]").textContent()), "a lit 'currently running' sign above the sheet, on standby while the screen is off");
await p.locator("[data-frame=sangam]").click();
await p.waitForTimeout(700);
await tag.click();
await p.waitForTimeout(500);
const note = await p.evaluate(() => ({ text: document.querySelector("[data-cooking]")?.textContent, focus: document.activeElement?.hasAttribute("data-cook-title"), exp: document.querySelector("[data-cooking-tag]").getAttribute("aria-expanded"), screen: document.querySelector("[data-wall]").dataset.selected, href: document.querySelector("[data-cook-contact]")?.getAttribute("href") }));
ok(/THIS ONE ISN.T READY YET\./.test(note.text) && /But the next great idea might come from you\./.test(note.text) && /Start a project with me/i.test(note.text) && note.href === "/contact" && note.focus && note.exp === "true", "it opens an unfinished-project blueprint: not ready yet, the next idea might be yours, START A PROJECT WITH ME to /contact", JSON.stringify(note).slice(0, 240));
ok((await p.locator("[data-cooking] svg").count()) === 1 && !/\d+\s?%/.test(note.text), "the note shows a sketched blueprint and no made-up progress number");
ok(note.screen === "sangam", "opening it leaves the project on the screen");
ok(/currently running/i.test(await p.locator("[data-running]").textContent()) && (await p.locator("[data-running]").textContent()).includes("Sangam"), "the running sign names the project on the screen");
await p.screenshot({ path: out + "w4-cooking.png" });
await p.keyboard.press("Escape");
await p.waitForTimeout(250);
ok(await p.evaluate(() => !document.querySelector("[data-cooking]") && document.activeElement?.hasAttribute("data-cooking-tag") && document.querySelector("[data-wall]").dataset.selected === "sangam"), "Esc folds it away (the project stays), focus back on the note");
await tag.click();
await p.waitForTimeout(400);
await p.locator("[data-cook-contact]").click();
await p.waitForURL(base + "/contact", { timeout: 6000 });
ok(true, "START A PROJECT WITH ME goes to the Contact room");

// a case study's way back goes to the Work room, with that project on the screen
await p.goto(base + "/work/timelock");
await p.waitForTimeout(800);
ok((await p.locator("header [data-back-workshop]").count()) === 1, "in a case study, the header leads back to the Work room");
await p.locator("header [data-back-workshop]").click();
await p.waitForURL(base + "/work");
await p.waitForTimeout(1000);
const back = await state(p);
ok(back.sel === "timelock" && back.layers.join() === "timelock" && back.look === "screen" && (await p.evaluate(() => document.activeElement?.dataset.frame)) === "timelock", "back from TimeLock: it is on the screen again, its frame focused", JSON.stringify(back));
// …and from an archived project, the archive page opens with it
await p.goto(base + "/work/copilot-cli");
await p.waitForTimeout(800);
await p.locator("header [data-back-workshop]").click();
await p.waitForURL(base + "/work");
await p.waitForTimeout(1000);
const backA = await state(p);
ok(backA.sel === "copilot-cli" && backA.page === "1" && (await p.evaluate(() => document.activeElement?.dataset.frame)) === "copilot-cli", "back from Copilot CLI: the archive page is open, it is on the screen and focused", JSON.stringify(backA));

// normal desktops: the whole studio is on the first screen, nothing overlaps
for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [2560, 1440]]) {
  p = await mk({ width: w, height: h });
  await p.goto(base + "/work");
  await p.waitForTimeout(800);
  await p.locator("[data-frame=prithvinet]").click();
  await p.waitForTimeout(900);
  const g = await p.evaluate(() => {
    const rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; };
    const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    const s = rect(document.querySelector("[data-screen]")), c = rect(document.querySelector("[data-info]")), pn = rect(document.querySelector("[data-panel]")), tag = rect(document.querySelector("[data-cooking-tag]"));
    const f = [...document.querySelectorAll("[data-frame] [class*=canvas]")].map(rect);
    const h1 = rect(document.querySelector("h1"));
    return { over: document.documentElement.scrollWidth - innerWidth, sw: Math.round(s.w), fw: Math.round(Math.min(...f.map((r) => r.w))), fits: Math.max(s.b, c.b, pn.b) <= innerHeight + 1, overlap: hit(c, s) || hit(c, pn) || hit(pn, s) || hit(tag, s) || hit(tag, pn), headClear: h1.b < pn.t };
  });
  ok(g.over <= 0 && g.fits && !g.overlap && g.headClear && g.sw >= (w >= 1280 ? 320 : 280) && g.fw >= 85, `${w}×${h}: the wall, the monitor and the card all on the first screen, nothing overlapping`, JSON.stringify(g));
  await p.screenshot({ path: out + `w5-${w}.png` });
}

// tablet: over his shoulder at the monitor, then the card, then the wall three across
p = await mk({ width: 768, height: 1024 }, { isMobile: true, hasTouch: true });
await p.goto(base + "/work");
await p.waitForTimeout(1000);
await p.locator("[data-frame=sangam]").tap();
await p.waitForTimeout(1200);
const tab = await p.evaluate(() => {
  const r = (q) => document.querySelector(q).getBoundingClientRect();
  const f = [...document.querySelectorAll("[data-frame]")].map((e) => e.getBoundingClientRect());
  return { order: r("[data-screen]").bottom <= r("[data-info]").top && r("[data-info]").bottom <= r("[data-panel]").top, perRow: f.filter((x) => Math.abs(x.top - f[0].top) < 2).length, over: document.documentElement.scrollWidth - innerWidth, sw: Math.round(r("[data-screen]").width) };
});
ok(tab.order && tab.perRow === 3 && tab.over <= 0 && tab.sw >= 400, "tablet: the monitor, then the card, then the wall three across", JSON.stringify(tab));
await p.screenshot({ path: out + "w6-tablet.png", fullPage: true });

// phone: a separate portrait composition: over his shoulder, the card, the wall two across
p = await mk({ width: 375, height: 812 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await p.goto(base + "/work");
await p.waitForTimeout(1200);
ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "phone: no sideways scroll");
const mob = await p.evaluate(() => {
  const f = [...document.querySelectorAll("[data-frame]")].map((e) => e.getBoundingClientRect());
  const s = document.querySelector("[data-screen]").getBoundingClientRect();
  const tag = document.querySelector("[data-cooking-tag]").getBoundingClientRect();
  const box = document.querySelector("[data-workstation] > div").getBoundingClientRect();
  const tabs = [...document.querySelectorAll("[data-page-tab]")].map((t) => t.getBoundingClientRect().height);
  return { perRow: f.filter((r) => Math.abs(r.top - f[0].top) < 2).length, minW: Math.round(Math.min(...f.map((r) => r.width))), minH: Math.round(Math.min(...f.map((r) => r.height))), sw: Math.round(s.width), tagIn: tag.bottom <= box.bottom + 1 && tag.right <= box.right + 1 && tag.left >= box.left - 1, tagH: Math.round(tag.height), cardHidden: getComputedStyle(document.querySelector("[data-info]")).display === "none", tabH: Math.min(...tabs) };
});
ok(mob.perRow === 2 && mob.minW >= 140 && mob.minH >= 130 && mob.tabH >= 32, "phone: the wall two across with big frames and tabs", JSON.stringify(mob));
ok(mob.sw >= 185 && mob.tagIn && mob.tagH >= 28 && mob.cardHidden, "phone: the screen is readable, the drawer label fits, no empty card before a choice", JSON.stringify(mob));
await p.screenshot({ path: out + "w7-m-wall.png", fullPage: true });
await p.locator("[data-frame=rms]").tap();
await p.waitForTimeout(1400);
const ph = await p.evaluate(() => {
  const s = document.querySelector("[data-screen]").getBoundingClientRect();
  const hd = document.querySelector("header").getBoundingClientRect();
  const ex = document.querySelector("[data-explore]").getBoundingClientRect();
  return { sel: document.querySelector("[data-wall]").dataset.selected, inView: s.top >= hd.bottom - 2 && s.bottom <= innerHeight, exH: Math.round(ex.height), exIn: ex.bottom <= innerHeight, cardAfter: ex.top > s.bottom };
});
ok(ph.sel === "rms" && ph.inView && ph.exH >= 44 && ph.exIn && ph.cardAfter, "phone: tapping a frame brings the screen into view below the header, the card and EXPLORE PROJECT right under it", JSON.stringify(ph));
await p.screenshot({ path: out + "w8-m-rms.png" });
ok(await p.locator("[data-notebook-open-m]").isVisible(), "phone: the notebook has its own button");
await p.locator("[data-page-tab='1']").tap();
await p.waitForTimeout(300);
ok((await onWall(p)).join() === archive.join(), "phone: the archive tab works");
await p.locator("[data-explore]").tap();
await p.waitForURL(base + "/work/rms", { timeout: 6000 });
ok(true, "phone: EXPLORE PROJECT opens the case study");
const hb = await p.locator("header [data-back-workshop]").boundingBox();
ok(hb && hb.height <= 48, "phone: the case study's way back fits on one line", JSON.stringify(hb));
ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "phone: no sideways scroll in a case study");
await p.goto(base + "/work");
await p.waitForTimeout(900);
await p.locator("[data-cooking-tag]").tap();
await p.waitForTimeout(500);
const pn = await p.evaluate(() => { const r = document.querySelector("[data-cook-contact]").getBoundingClientRect(); return { h: Math.round(r.height), inX: r.left >= 0 && r.right <= innerWidth }; });
ok(pn.h >= 44 && pn.inX, "phone: the upcoming-projects note opens in place with a big Start a conversation button", JSON.stringify(pn));

// reduced motion: no animation, just the end states
p = await mk({ width: 1280, height: 800 }, { reducedMotion: "reduce" });
await p.goto(base + "/work");
await p.waitForTimeout(600);
await p.locator("[data-frame=prithvinet]").hover();
const rmHover = await p.evaluate(() => getComputedStyle(document.querySelector("[data-frame=prithvinet] [data-move]")).animationName);
await p.locator("[data-frame=prithvinet]").click();
await p.waitForTimeout(60);
const rm = await p.evaluate(() => ({
  head: getComputedStyle(document.querySelector("[data-wall] svg g[class*=head]")).rotate,
  typing: document.querySelector("[data-wall]").hasAttribute("data-typing"),
  flash: !!document.querySelector("[data-screen] [class*=flash]") && getComputedStyle(document.querySelector("[data-screen] [class*=flash]")).display !== "none",
  layer: getComputedStyle(document.querySelector("[data-layer]")).opacity,
}));
await p.waitForTimeout(400);
const rmLater = await p.evaluate(() => document.querySelector("[data-wall]").hasAttribute("data-typing"));
ok(rmHover === "none", "reduced motion: the frame's drawing does not move", rmHover);
const rmPose = await p.evaluate(() => [...document.querySelectorAll("[data-workstation] svg g")].map((g) => g.getAttribute("transform") ?? "").join("|"));
await p.waitForTimeout(2500);
ok(rmPose === (await p.evaluate(() => [...document.querySelectorAll("[data-workstation] svg g")].map((g) => g.getAttribute("transform") ?? "").join("|"))) && !(await p.evaluate(() => document.querySelector("[data-wall]").hasAttribute("data-blueprint"))), "reduced motion: no idle movement and no blueprint sweep");
ok(rm.head === "3deg" && !rm.flash && rm.layer === "1" && !rm.typing && !rmLater, "reduced motion: he is at the screen and the project is on it at once; no typing, no flash", JSON.stringify({ rm, rmLater }));
await p.screenshot({ path: out + "w9-reduced.png" });

console.log(errors.length ? "console:\n" + [...new Set(errors)].join("\n") : "no console errors or warnings");
await b.close();
process.exit(fails ? 1 : 0);
