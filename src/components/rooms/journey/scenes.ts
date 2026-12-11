import { ellipse, poly, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import { hash } from "@/components/work/Sketch";
import { curve, rect, scribble } from "../draw";

/** A pencil scene for one stage of the journey, drawn in a 200×150 box. */
export type Scene = {
  line: string;
  /** The part that takes a terracotta wash when the stage is reached. */
  wash: string;
  text?: { x: number; y: number; s: string; size: number; hand?: boolean; rot?: number }[];
};

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const shape = (pts: Pt[]) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;

export function scene(id: string): Scene {
  const r = seeded(hash("scene-" + id));
  const o = { wobble: 1, overshoot: 3 };
  const s = (a: Pt, b: Pt) => stroke(r, a, b, o);
  switch (id) {
    case "iiitnr": {
      // a campus building with a flag on top
      const roof: Pt[] = [[22, 66], [100, 28], [178, 66]];
      let line = rect(r, 30, 66, 140, 62) + poly(r, roof, o);
      for (const x of [52, 76, 100, 124, 148]) line += s([x, 72], [x, 124]);
      line += s([22, 132], [178, 132]) + s([14, 142], [186, 142]);
      line += s([100, 28], [100, 4]) + poly(r, [[100, 4], [126, 9], [100, 15]], { wobble: 0.5, overshoot: 1 });
      return { line, wash: shape(roof), text: [{ x: 100, y: 58, s: "IIIT-NR", size: 11 }] };
    }
    case "sigmoyd": {
      // a megaphone: launches and campaigns
      const body: Pt[] = [[36, 66], [112, 36], [112, 118], [36, 88]];
      let line = poly(r, body, o) + rect(r, 22, 64, 14, 26, { wobble: 0.5, overshoot: 1 });
      line += s([58, 92], [66, 128]) + s([66, 128], [78, 126]) + s([78, 126], [72, 96]);
      line += curve([124, 56], [142, 77], [124, 98]) + curve([136, 42], [166, 77], [136, 112]) + curve([150, 30], [190, 77], [150, 124]);
      return { line, wash: shape(body), text: [{ x: 62, y: 146, s: "launches", size: 20, hand: true }] };
    }
    case "timelock": {
      // a clock with a padlock shackle: answers locked in time
      let line = ellipse(r, [100, 90], 46, 46) + ellipse(r, [100, 90], 38, 38);
      line += curve([76, 52], [100, -4], [124, 52]) + curve([84, 50], [100, 10], [116, 50]);
      line += s([100, 90], [100, 62]) + s([100, 90], [122, 102]);
      for (const [a, b] of [[[100, 54], [100, 60]], [[136, 90], [130, 90]], [[100, 126], [100, 120]], [[64, 90], [70, 90]]] as [Pt, Pt][]) line += s(a, b);
      return { line, wash: circle(100, 90, 46) };
    }
    case "jigyasa": {
      // a quiz: speech bubble, question mark and a buzzer
      const bubble: Pt[] = [[30, 16], [150, 12], [152, 92], [32, 96]];
      let line = poly(r, bubble, o) + poly(r, [[64, 95], [52, 124], [90, 94]], { wobble: 0.6, overshoot: 1 }, false);
      line += ellipse(r, [160, 132], 26, 8) + curve([136, 130], [160, 96], [184, 130]);
      return { line, wash: shape(bubble), text: [{ x: 92, y: 80, s: "?", size: 64 }, { x: 178, y: 112, s: "top 8!", size: 18, hand: true, rot: -12 }] };
    }
    case "indiaai": {
      // a microphone on a stand
      let line = ellipse(r, [100, 44], 20, 30) + s([82, 36], [118, 36]) + s([81, 48], [119, 48]) + s([84, 60], [116, 60]);
      line += curve([70, 56], [100, 110], [130, 56]) + s([100, 82], [100, 134]) + s([66, 136], [134, 136]);
      line += curve([140, 30], [152, 44], [140, 58]) + curve([60, 30], [48, 44], [60, 58]);
      return { line, wash: circle(100, 44, 20), text: [{ x: 152, y: 124, s: "on air", size: 20, hand: true, rot: -8 }] };
    }
    case "technovate": {
      // a fest poster pinned up, with a pen that drew it
      const poster: Pt[] = [[40, 14], [132, 10], [136, 134], [44, 138]];
      let line = poly(r, poster, o) + ellipse(r, [86, 14], 4, 4);
      line += scribble(r, 58, 92, 58) + scribble(r, 58, 106, 44) + scribble(r, 58, 120, 52);
      line += poly(r, [[152, 120], [182, 40], [192, 44], [162, 124]], { wobble: 0.5, overshoot: 1 }) + s([152, 120], [150, 134]) + s([150, 134], [162, 124]);
      return { line, wash: shape(poster), text: [{ x: 88, y: 52, s: "TECH", size: 18 }, { x: 88, y: 72, s: "FEST", size: 18 }, { x: 170, y: 22, s: "designed!", size: 16, hand: true, rot: -10 }] };
    }
    case "hackasol": {
      // a sponsorship proposal in an envelope, and a handshake line
      let line = rect(r, 22, 40, 96, 66) + poly(r, [[22, 40], [70, 76], [118, 40]], { wobble: 0.5, overshoot: 1 }, false);
      const letter: Pt[] = [[98, 22], [176, 18], [180, 118], [102, 122]];
      line += poly(r, letter, o) + scribble(r, 112, 44, 54) + scribble(r, 112, 60, 46) + scribble(r, 112, 76, 54) + scribble(r, 112, 92, 38);
      line += curve([116, 108], [140, 98], [168, 106]);
      return { line, wash: shape(letter), text: [{ x: 60, y: 134, s: "sponsors?", size: 18, hand: true, rot: -6 }, { x: 140, y: 140, s: "yes!", size: 18, hand: true, rot: 8 }] };
    }
    case "midnight": {
      // a crescent moon, stars and a sealed bid
      let line = ellipse(r, [84, 66], 44, 44) + ellipse(r, [106, 52], 38, 38);
      line += rect(r, 120, 98, 60, 40, { wobble: 0.6, overshoot: 2 }) + poly(r, [[120, 98], [150, 120], [180, 98]], { wobble: 0.5, overshoot: 1 }, false);
      line += ellipse(r, [150, 124], 6, 6);
      return { line, wash: circle(84, 66, 44), text: [{ x: 160, y: 34, s: "✦", size: 18 }, { x: 178, y: 66, s: "✦", size: 12 }, { x: 30, y: 132, s: "✦", size: 14 }] };
    }
    case "prithvinet": {
      // the Earth with a monitoring pin
      let line = ellipse(r, [96, 80], 52, 52) + ellipse(r, [96, 80], 22, 52) + s([44, 80], [148, 80]);
      line += curve([52, 56], [96, 66], [140, 56]) + curve([52, 104], [96, 94], [140, 104]);
      line += ellipse(r, [146, 36], 12, 12) + s([138, 44], [146, 64]) + s([154, 44], [146, 64]) + ellipse(r, [146, 36], 4, 4);
      return { line, wash: circle(96, 80, 52) };
    }
    case "sangam": {
      // a phone full of chat, hearts floating out
      let line = rect(r, 68, 8, 64, 136) + rect(r, 74, 22, 52, 106, { wobble: 0.5, overshoot: 1 }) + s([92, 14], [108, 14]);
      line += rect(r, 80, 32, 30, 12, { wobble: 0.4, overshoot: 1 }) + rect(r, 92, 52, 28, 12, { wobble: 0.4, overshoot: 1 }) + rect(r, 80, 72, 34, 12, { wobble: 0.4, overshoot: 1 }) + rect(r, 96, 92, 24, 12, { wobble: 0.4, overshoot: 1 });
      return { line, wash: "M74 22H126V128H74Z", text: [{ x: 156, y: 40, s: "♥", size: 22 }, { x: 172, y: 72, s: "♥", size: 14 }, { x: 40, y: 60, s: "hi!", size: 22, hand: true, rot: -10 }] };
    }
    case "clubs": {
      // a team around a table
      let line = ellipse(r, [56, 58], 15, 15) + ellipse(r, [100, 46], 17, 17) + ellipse(r, [144, 58], 15, 15);
      line += curve([30, 118], [56, 74], [82, 118]) + curve([70, 118], [100, 62], [130, 118]) + curve([118, 118], [144, 74], [170, 118]);
      line += s([14, 120], [186, 120]) + s([26, 120], [30, 146]) + s([174, 120], [170, 146]);
      return { line, wash: "M70 118Q100 62 130 118Z" };
    }
    case "hackbios": {
      // a laptop at a hackathon, running on lightning
      const screen: Pt[] = [[46, 26], [148, 26], [148, 98], [46, 98]];
      let line = poly(r, screen, o) + poly(r, [[36, 98], [158, 98], [172, 118], [22, 118]], o);
      line += poly(r, [[176, 10], [160, 40], [176, 40], [160, 70]], { wobble: 0.6, overshoot: 1 }, false);
      line += ellipse(r, [24, 40], 16, 16);
      return { line, wash: shape(screen), text: [{ x: 97, y: 72, s: "</>", size: 26 }, { x: 24, y: 45, s: "4th", size: 12 }, { x: 100, y: 144, s: "team Kavach", size: 19, hand: true }] };
    }
    case "wordoo": {
      // an open book with letters floating up
      let line = curve([100, 112], [60, 92], [16, 104]) + s([16, 104], [16, 136]) + curve([16, 136], [60, 124], [100, 142]);
      line += curve([100, 112], [140, 92], [184, 104]) + s([184, 104], [184, 136]) + curve([184, 136], [140, 124], [100, 142]);
      line += s([100, 112], [100, 142]);
      return { line, wash: "M100 112Q60 92 16 104V136Q60 124 100 142Z", text: [{ x: 52, y: 78, s: "A", size: 30, rot: -14 }, { x: 98, y: 52, s: "b", size: 28, rot: 8 }, { x: 146, y: 74, s: "c", size: 30, rot: -6 }, { x: 128, y: 26, s: "W", size: 22, rot: 14 }] };
    }
    case "trackza": {
      // an email turning into an order ticket
      let line = rect(r, 10, 52, 66, 46) + poly(r, [[10, 52], [43, 78], [76, 52]], { wobble: 0.5, overshoot: 1 }, false);
      line += s([86, 75], [118, 75]) + s([108, 66], [119, 75]) + s([119, 75], [108, 84]);
      const ticket: Pt[] = [[128, 22], [188, 22], [188, 118], [180, 126], [172, 118], [164, 126], [156, 118], [148, 126], [140, 118], [128, 126]];
      line += poly(r, ticket, { wobble: 0.6, overshoot: 1 });
      line += scribble(r, 136, 44, 44) + scribble(r, 136, 60, 36) + scribble(r, 136, 76, 44) + s([136, 98], [180, 98]);
      return { line, wash: shape(ticket), text: [{ x: 44, y: 128, s: "new order!", size: 18, hand: true, rot: -6 }] };
    }
    case "rms": {
      // Food Costa: a restaurant front with its awning
      let line = rect(r, 34, 62, 132, 80) + poly(r, [[24, 36], [176, 36], [176, 62], [24, 62]], o);
      for (let x = 52; x < 176; x += 28) line += s([x, 36], [x, 62]);
      for (let x = 24; x < 176; x += 28) line += curve([x, 62], [x + 14, 78], [x + 28, 62]);
      line += rect(r, 50, 88, 40, 54) + rect(r, 110, 86, 40, 32) + ellipse(r, [84, 116], 3, 3);
      line += rect(r, 62, 6, 76, 24, { wobble: 0.5, overshoot: 1 });
      return { line, wash: "M24 36H176V62H24Z", text: [{ x: 100, y: 23, s: "RMS", size: 14 }, { x: 186, y: 108, s: "open!", size: 18, hand: true, rot: -14 }] };
    }
    default:
      return { line: ellipse(r, [100, 75], 40, 40), wash: "" };
  }
}
