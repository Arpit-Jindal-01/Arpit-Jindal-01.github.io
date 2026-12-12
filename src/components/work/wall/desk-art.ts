import { ellipse, hatch, poly, seeded, stroke, type LineOpts, type Pt, type Rng } from "@/components/corridor/sketch";

/**
 * THE DEVELOPER'S STUDIO (the Work room), drawn once in a 1200×600 box with the same seeded
 * pencil as the corridor, as one wall of one room. Left: the project board, mounted on the
 * wall above a wooden ledge (its frames are HTML laid over it). Centre: the workstation, a wide
 * desk with the monitor in the middle and Arpit in his chair right in front of it, seen from
 * behind; his head sits below the screen so it never hides the preview. Right: the project
 * sheet clipped to the wall (HTML) under a small lit CURRENTLY RUNNING sign; the desk's top
 * drawer is labelled UPCOMING PROJECTS. He is a fictional
 * drawing (short dark hair, glasses, a dark jacket), not a likeness of any photograph.
 */

export const W = 1200;
export const H = 600;
/** The monitor's glass, where the HTML preview sits (art coordinates). */
export const SCREEN = { x: 560, y: 100, w: 360, h: 212 };
/** The project board on the left of the wall, and the area inside it for the HTML frames. */
export const BOARD = { x: 30, y: 44, w: 452, h: 360 };
export const WALL_AREA = { x: 44, y: 56, w: 424, h: 336 };
/** The project sheet clipped to the wall beside the monitor. */
export const SHEET = { x: 958, y: 132, w: 214, h: 272 };
/** The little lit CURRENTLY RUNNING sign above the sheet: it names what is on the screen. */
export const SIGN = { x: 974, y: 62, w: 182, h: 46 };
/** The paper label on the top drawer: UPCOMING PROJECTS (it opens the note). */
export const DRAWER_LABEL = { x: 1046, y: 474, w: 122, h: 26 };
/** The articulated desk lamp: its base on the desk, the elbow and the head's joint. */
export const LAMP = { base: [512, 418] as Pt, elbow: [494, 300] as Pt, joint: [514, 198] as Pt };
/** The notebooks on the desk (they open the inventor's notebook). */
export const NOTEBOOK = { x: 494, y: 414, w: 108, h: 30 };
/** Where his head turns from (the base of the neck). */
export const NECK: [number, number] = [740, 403];
/** Where he leans from (the chair's seat). */
export const SEAT: [number, number] = [740, 562];

const r = seeded(20261213);
const L: LineOpts = { wobble: 1, overshoot: 3 };
const fine: LineOpts = { wobble: 0.6, overshoot: 1.5 };
const tiny: LineOpts = { wobble: 0.3, overshoot: 0.6 };

export type Shade = { pts: Pt[]; d: string; tone: "dark" | "mid" | "light" };
export type Part = { line: string; heavy: string; shade: Shade[]; paper: Pt[][] };
const f = (n: number) => (Math.round(n * 10) / 10).toString();
const empty = (): Part => ({ line: "", heavy: "", shade: [], paper: [] });

function shade(pts: Pt[], tone: Shade["tone"], angle = 58): Shade {
  if (tone === "dark") return { pts, tone, d: hatch(r, pts, angle, 2.8) + hatch(r, pts, angle - 70, 6.5) };
  if (tone === "mid") return { pts, tone, d: hatch(r, pts, angle, 3.6) };
  return { pts, tone, d: hatch(r, pts, angle, 6) };
}
/** A smooth pencil curve through points (Catmull-Rom), with a small tremor. */
function smooth(rr: Rng, pts: Pt[], closed = false, jit = 0.8): string {
  const p = pts.map(([x, y]) => [x + (rr() - 0.5) * jit, y + (rr() - 0.5) * jit] as Pt);
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const twice = (pts: Pt[], closed = false) => smooth(r, pts, closed, 0.8) + smooth(r, pts, closed, 1.6);
/** Hair as strokes that follow its flow, clipped to the hair's shape. */
function strands(rr: Rng, from: Pt[], to: Pt[], n: number, bend: number): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a: Pt = [from[0][0] + (from[1][0] - from[0][0]) * t + (rr() - 0.5) * 3, from[0][1] + (from[1][1] - from[0][1]) * t + (rr() - 0.5) * 3];
    const b: Pt = [to[0][0] + (to[1][0] - to[0][0]) * t + (rr() - 0.5) * 4, to[0][1] + (to[1][1] - to[0][1]) * t + (rr() - 0.5) * 3];
    const c: Pt = [(a[0] + b[0]) / 2 + (rr() - 0.5) * 4, Math.min(a[1], b[1]) - bend - rr() * 4];
    d += `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return d;
}

/* ---------------------------------------------------------------- the room: rail, skirting, floor */
export const room: Part = (() => {
  const p = empty();
  p.line += stroke(r, [0, 20], [W, 19], { wobble: 1.6, overshoot: 0 }) + stroke(r, [0, 26], [W, 25], { wobble: 1.2, overshoot: 0 });
  p.heavy += stroke(r, [0, 470], [W, 469], { wobble: 1.6, overshoot: 0 });
  p.line += stroke(r, [0, 478], [W, 477], { wobble: 1.2, overshoot: 0 });
  // the desk's shadow on the floor
  p.shade.push(shade([[470, 590], [1186, 590], [1196, 600], [458, 600]], "mid", 15), shade([[470, 478], [1186, 478], [1186, 590], [470, 590]], "light", 20));
  return p;
})();

/* ---------------------------------------------------------------- the project board, mounted on the wall */
export const board: Part = (() => {
  const p = empty();
  const { x, y, w, h } = BOARD;
  const o: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  p.paper.push(o);
  p.heavy += poly(r, o, L);
  p.line += poly(r, [[x + 8, y + 8], [x + w - 8, y + 8], [x + w - 8, y + h - 8], [x + 8, y + h - 8]], fine);
  p.shade.push(shade([[x, y], [x + w, y], [x + w - 8, y + 8], [x + 8, y + 8]], "mid", 10), shade([[x, y], [x + 8, y + 8], [x + 8, y + h - 8], [x, y + h]], "light", 80));
  // its shadow on the wall
  p.shade.push(shade([[x + w, y + 6], [x + w + 8, y + 12], [x + w + 8, y + h], [x + w, y + h]], "light", 45));
  // the wooden ledge it stands on, on two brackets fixed to the wall
  const ledge: Pt[] = [[x - 10, y + h], [x + w + 10, y + h], [x + w + 14, y + h + 12], [x - 14, y + h + 12]];
  p.paper.push(ledge);
  p.heavy += poly(r, ledge, L);
  p.shade.push(shade([[x - 14, y + h + 8], [x + w + 14, y + h + 8], [x + w + 14, y + h + 12], [x - 14, y + h + 12]], "dark", 0));
  for (const bx of [x + 40, x + w - 52]) {
    const br: Pt[] = [[bx, y + h + 12], [bx + 12, y + h + 12], [bx + 12, y + h + 22], [bx + 2, y + h + 36], [bx, y + h + 36]];
    p.paper.push(br);
    p.line += poly(r, br, fine);
    p.shade.push(shade(br, "mid", 70));
  }
  for (const sx of [x + 18, x + w - 18]) p.heavy += ellipse(r, [sx, y + 18], 2.2, 2.2);
  return p;
})();

/* ---------------------------------------------------------------- the sheet's nail, and the cooking sign's box */
export const fixings: Part = (() => {
  const p = empty();
  p.heavy += ellipse(r, [SHEET.x + SHEET.w / 2, SHEET.y - 4], 2.4, 2.4);
  p.line += stroke(r, [SHEET.x + SHEET.w / 2, SHEET.y - 4], [SHEET.x + 30, SHEET.y + 2], tiny) + stroke(r, [SHEET.x + SHEET.w / 2, SHEET.y - 4], [SHEET.x + SHEET.w - 30, SHEET.y + 2], tiny);
  const { x, y, w, h } = SIGN;
  const box: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  p.paper.push(box);
  p.heavy += poly(r, box, L);
  p.shade.push(shade([[x + w, y + 4], [x + w + 6, y + 9], [x + w + 6, y + h + 6], [x + 6, y + h + 6], [x, y + h], [x + w, y + h]], "light", 45));
  // its little cable down the wall, behind the sheet
  p.line += smooth(r, [[x + w - 20, y + h], [x + w - 16, y + h + 14], [x + w - 22, y + h + 24]]);
  return p;
})();

/* ---------------------------------------------------------------- monitor, centred on the desk */
export const monitor: Part = (() => {
  const p = empty();
  const bezel: Pt[] = [[550, 90], [930, 90], [930, 334], [550, 334]];
  p.paper.push(bezel, [[730, 334], [750, 334], [754, 414], [726, 414]]);
  p.heavy += poly(r, bezel, L);
  p.line += poly(r, [[SCREEN.x, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h], [SCREEN.x, SCREEN.y + SCREEN.h]], fine);
  p.shade.push(shade([[550, 314], [930, 314], [930, 334], [550, 334]], "light", 10));
  p.line += stroke(r, [730, 334], [726, 412], fine) + stroke(r, [750, 334], [754, 412], fine);
  p.shade.push(shade([[730, 334], [750, 334], [754, 412], [726, 412]], "mid", 70));
  p.heavy += ellipse(r, [740, 416], 54, 6);
  // its soft shadow on the wall
  p.shade.push(shade([[930, 96], [938, 102], [938, 340], [556, 340], [550, 334], [930, 334]], "light", 45));
  return p;
})();
export const glass = {
  dark: shade([[SCREEN.x, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y], [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h], [SCREEN.x, SCREEN.y + SCREEN.h]], "dark", 35),
  glint: stroke(r, [590, 298], [690, 114], fine) + stroke(r, [614, 304], [714, 122], tiny),
};

/* ---------------------------------------------------------------- the desk: wide, on a leg and a drawer pedestal */
export const desk: Part = (() => {
  const p = empty();
  const top: Pt[] = [[470, 418], [1180, 418], [1192, 450], [458, 450]];
  const apron: Pt[] = [[458, 450], [1192, 450], [1192, 466], [458, 466]];
  const leg: Pt[] = [[468, 466], [484, 466], [484, 590], [468, 590]];
  const ped: Pt[] = [[1030, 466], [1184, 466], [1184, 590], [1030, 590]];
  p.paper.push(top, apron, leg, ped);
  p.heavy += poly(r, top, L) + stroke(r, [458, 466], [1192, 466], L) + stroke(r, [458, 450], [458, 466], fine) + stroke(r, [1192, 450], [1192, 466], fine);
  for (const y of [428, 440]) p.line += stroke(r, [490 + r() * 40, y], [900 + r() * 200, y + 0.5], { wobble: 1.4, overshoot: 0 });
  p.shade.push(shade(apron, "mid", 15));
  p.line += poly(r, leg, fine);
  p.shade.push(shade(leg, "mid", 75));
  p.heavy += poly(r, ped, L);
  for (const y of [506, 548]) p.line += stroke(r, [1030, y], [1184, y], fine);
  for (const y of [527, 569]) p.line += stroke(r, [1096, y], [1118, y], { wobble: 0.3, overshoot: 0 });
  p.shade.push(shade([[1030, 466], [1184, 466], [1184, 476], [1030, 476]], "mid", 10));
  return p;
})();

/* ---------------------------------------------------------------- on the desk: notebooks, keyboard, mouse */
export const things: Part = (() => {
  const p = empty();
  const b1: Pt[] = [[500, 426], [592, 426], [598, 440], [496, 440]];
  const b2: Pt[] = [[508, 419], [584, 419], [590, 429], [504, 429]];
  p.paper.push(b1, b2);
  p.line += poly(r, b1, fine) + poly(r, b2, fine);
  p.shade.push(shade([[496, 436], [598, 436], [598, 440], [496, 440]], "mid", 0));
  p.heavy += stroke(r, [516, 424], [576, 422], tiny) + stroke(r, [516, 426], [576, 424], tiny);
  const kb: Pt[] = [[596, 422], [884, 422], [890, 440], [590, 440]];
  p.paper.push(kb);
  p.heavy += poly(r, kb, fine);
  for (let row = 0; row < 3; row++) {
    const y = 426 + row * 4.5;
    for (let x = 600 + row; x < 880; x += 8) p.line += stroke(r, [x, y], [x + 5, y], { wobble: 0.2, overshoot: 0 });
  }
  p.heavy += ellipse(r, [914, 434], 9, 5.5);
  p.line += "M914 428.5Q916 422 926 419";
  return p;
})();

/* ---------------------------------------------------------------- his chair, from behind */
export const chair = {
  seat: (() => {
    const p = empty();
    const seat: Pt[] = [[623, 550.7], [857, 550.7], [864.8, 570.9], [615.2, 573.1]];
    p.paper.push(seat);
    p.heavy += twice(seat, true);
    p.shade.push(shade(seat, "mid", 5));
    const col: Pt[] = [[733.5, 573.1], [746.5, 573.1], [746.5, 588.8], [733.5, 588.8]];
    p.heavy += stroke(r, col[0], col[3], fine) + stroke(r, col[1], col[2], fine);
    p.shade.push(shade(col, "dark", 80));
    for (const end of [[646.4, 595.5], [688, 598.9], [792, 598.9], [833.6, 595.5]] as Pt[]) p.heavy += stroke(r, [740, 589.9], end, fine);
    return p;
  })(),
  back: (() => {
    const p = empty();
    const pad: Pt[] = [[656.8, 463.4], [740, 454.4], [823.2, 463.4], [831, 479], [828.4, 546.2], [812.8, 557.4], [667.2, 557.4], [651.6, 546.2], [649, 479]];
    p.paper.push(pad);
    p.heavy += twice(pad, true);
    p.shade.push(shade(pad, "mid", 80));
    p.line += smooth(r, [[667.2, 488], [740, 481.3], [812.8, 488]]) + smooth(r, [[669.8, 535], [740, 530.6], [810.2, 535]]);
    return p;
  })(),
};

/* ---------------------------------------------------------------- Arpit, from behind */
/** His back in a dark jacket, his arms out to the keyboard, his neck and collar. */
export const torso: Part = (() => {
  const p = empty();
  // arms first (behind the back): shoulder → elbow out to the side → forearm forward to the keys
  const armL: Pt[] = [[656.8, 418.6], [623, 454.4], [604.8, 488], [617.8, 497], [636, 454.4], [641.2, 429.8], [651.6, 427.5]];
  const armR: Pt[] = [[823.2, 418.6], [857, 454.4], [875.2, 488], [862.2, 497], [844, 454.4], [838.8, 429.8], [828.4, 427.5]];
  const foreL: Pt[] = [[604.8, 485.8], [615.2, 432], [636, 429.8], [625.6, 492.5]];
  const foreR: Pt[] = [[875.2, 485.8], [864.8, 432], [844, 429.8], [854.4, 492.5]];
  for (const a of [foreL, foreR, armL, armR]) {
    p.paper.push(a);
    p.heavy += twice(a, true);
    p.shade.push(shade(a, "dark", 50));
  }
  const coat: Pt[] = [[654.2, 425.3], [688, 407.4], [719.2, 402.9], [760.8, 402.9], [792, 407.4], [825.8, 425.3], [833.6, 461.1], [828.4, 521.6], [651.6, 521.6], [646.4, 461.1]];
  p.paper.push(coat);
  p.heavy += twice(coat, true);
  p.shade.push(shade(coat, "dark", 62));
  p.line += smooth(r, [[740, 407.4], [741.3, 465.6], [740, 519.4]]) + smooth(r, [[675, 434.2], [740, 427.5], [805, 434.2]]);
  const neck: Pt[] = [[719.2, 387.2], [760.8, 387.2], [763.4, 407.4], [716.6, 407.4]];
  p.paper.push(neck);
  p.line += stroke(r, neck[0], neck[3], fine) + stroke(r, neck[1], neck[2], fine);
  p.shade.push(shade(neck, "light", 70));
  p.heavy += smooth(r, [[708.8, 405.1], [740, 414.1], [771.2, 405.1]]);
  return p;
})();
/** Hands on the keyboard either side of him (typing moves these). */
const leftShape: Pt[] = [[612.6, 414.1], [630.8, 409.6], [641.2, 416.3], [638.6, 427.5], [620.4, 429.8], [610, 423]];
const rightShape: Pt[] = [[867.4, 414.1], [849.2, 409.6], [838.8, 416.3], [841.4, 427.5], [859.6, 429.8], [870, 423]];
export const hands = { left: smooth(r, leftShape, true), leftShape, right: smooth(r, rightShape, true), rightShape };

/** His head from behind: short dark hair from the crown, both ears, the arms of his glasses. */
export const head: Part = (() => {
  const p = empty();
  const skull: Pt[] = [[740, 308.8], [768.6, 313.3], [784.2, 331.2], [789.4, 355.8], [784.2, 378.2], [768.6, 393.9], [740, 400.6], [711.4, 393.9], [695.8, 378.2], [690.6, 355.8], [695.8, 331.2], [711.4, 313.3]];
  p.paper.push(skull);
  p.heavy += smooth(r, skull, true);
  const hair: Pt[] = [[693.2, 344.6], [698.4, 324.5], [716.6, 311], [740, 306.6], [763.4, 311], [781.6, 324.5], [786.8, 344.6], [784.2, 367], [773.8, 380.5], [755.6, 387.2], [740, 389.4], [724.4, 387.2], [706.2, 380.5], [695.8, 367]];
  const flow = strands(r, [[695.8, 371.5], [740, 306.6]], [[740, 389.4], [784.2, 369.3]], 30, 4) + strands(r, [[698.4, 331.2], [766, 311]], [[719.2, 385], [781.6, 344.6]], 22, 3);
  p.shade.push({ pts: hair, tone: "dark", d: hatch(r, hair, 80, 2.4) + hatch(r, hair, 20, 3.4) }, { pts: hair, tone: "dark", d: flow });
  p.line += smooth(r, [[706.2, 380.5], [724.4, 387.2], [740, 389.4], [755.6, 387.2], [773.8, 380.5]]);
  // ears, and the arms of his glasses running forward over them
  p.line += smooth(r, [[693.2, 351.4], [685.4, 353.6], [684.1, 367], [690.6, 376], [697.1, 373.8]]) + smooth(r, [[786.8, 351.4], [794.6, 353.6], [795.9, 367], [789.4, 376], [782.9, 373.8]]);
  p.heavy += stroke(r, [688, 353.6], [701, 344.6], { wobble: 0.2, overshoot: 0 }) + stroke(r, [792, 353.6], [779, 344.6], { wobble: 0.2, overshoot: 0 });
  return p;
})();

/* ---------------------------------------------------------------- the articulated desk lamp */
const dbl = (a: Pt, b: Pt, w: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = (-dy / l) * w, ny = (dx / l) * w;
  return stroke(r, [a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], fine) + stroke(r, [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], fine);
};
export const lamp = (() => {
  const { base, elbow, joint } = LAMP;
  const b = empty();
  const foot: Pt[] = [[base[0] - 22, base[1] - 2], [base[0] + 22, base[1] - 2], [base[0] + 24, base[1] + 4], [base[0] - 24, base[1] + 4]];
  b.paper.push(foot);
  b.heavy += ellipse(r, [base[0], base[1] - 2], 22, 4.5) + stroke(r, [base[0] - 24, base[1] + 3], [base[0] + 24, base[1] + 3], fine);
  b.shade.push(shade(foot, "mid", 10));
  b.line += dbl([base[0], base[1] - 6], elbow, 2.2);
  // the spring along the lower arm
  for (let i = 1; i < 8; i++) {
    const t = i / 8, x = base[0] + (elbow[0] - base[0]) * t, y = base[1] - 6 + (elbow[1] - base[1] + 6) * t;
    b.line += stroke(r, [x - 4, y - 1], [x + 4, y + 1], tiny);
  }
  b.heavy += ellipse(r, elbow, 4.2, 4.2);
  const arm = empty();
  arm.line += dbl(elbow, joint, 2);
  arm.heavy += ellipse(r, joint, 3.6, 3.6);
  // the head, drawn pointing straight down from its joint (CSS turns it)
  const head = empty();
  const shadeP: Pt[] = [[joint[0] - 7, joint[1] + 6], [joint[0] + 7, joint[1] + 6], [joint[0] + 21, joint[1] + 36], [joint[0] - 21, joint[1] + 36]];
  head.paper.push(shadeP);
  head.heavy += poly(r, shadeP, fine) + ellipse(r, [joint[0], joint[1] + 36], 21, 4.6);
  head.line += stroke(r, joint, [joint[0], joint[1] + 6], fine);
  head.shade.push(shade(shadeP, "dark", 70));
  return { base: b, arm, head };
})();
/** The lamp's light, pointing down its axis like the head (art coordinates of the rim). */
export const lampLight = (() => {
  const { joint } = LAMP;
  const rim = joint[1] + 38;
  return {
    cone: `M${joint[0] - 19} ${rim}L${joint[0] + 19} ${rim}L${joint[0] + 78} ${rim + 196}L${joint[0] - 78} ${rim + 196}Z`,
    bulb: { cx: joint[0], cy: rim - 1, rx: 17, ry: 3.4 },
  };
})();
