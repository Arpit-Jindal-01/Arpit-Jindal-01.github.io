import { ellipse, poly, retrace, seeded, stroke, type Pt } from "@/components/corridor/sketch";
import type { ArtKind } from "@/data/projects";

/**
 * Original pencil sketches for projects that have no published screenshots.
 * They are illustrations, not product UI, and are labelled as such wherever
 * they appear.
 */
export function ProjectArt({ kind }: { kind: ArtKind }) {
  const r = seeded(kind === "timelock" ? 71 : 37);
  const heavy: string[] = [];
  const light: string[] = [];
  const accent: string[] = [];

  if (kind === "prithvinet") {
    // rolling hills with sensor posts sending readings up to a small chart
    light.push(stroke(r, [10, 300], [290, 296], { wobble: 2 }));
    heavy.push(
      stroke(r, [10, 250], [90, 196], { wobble: 3 }) +
        stroke(r, [90, 196], [160, 236], { wobble: 3 }) +
        stroke(r, [160, 236], [230, 186], { wobble: 3 }) +
        stroke(r, [230, 186], [292, 226], { wobble: 3 }),
    );
    for (let x = 20; x < 290; x += 9) light.push(stroke(r, [x, 300], [x + 22, 262], { wobble: 0.8, overshoot: 0 }));
    for (const [x, y] of [
      [90, 196],
      [160, 236],
      [230, 186],
    ] as Pt[]) {
      heavy.push(retrace(r, [x, y], [x, y - 44]));
      heavy.push(ellipse(r, [x, y - 50], 6, 6));
      accent.push(ellipse(r, [x, y - 50], 14, 14), ellipse(r, [x, y - 50], 22, 22));
    }
    heavy.push(poly(r, [[40, 40], [260, 40], [260, 120], [40, 120]], { wobble: 1.2 }));
    accent.push(
      stroke(r, [52, 104], [92, 86]) + stroke(r, [92, 86], [130, 96]) + stroke(r, [130, 96], [176, 62]) + stroke(r, [176, 62], [214, 74]) + stroke(r, [214, 74], [248, 54]),
    );
    for (let x = 60; x < 250; x += 30) light.push(stroke(r, [x, 116], [x, 110], { overshoot: 0 }));
  } else {
    // a padlock whose body is a clock face: answers stay locked until time is up
    heavy.push(retrace(r, [70, 160], [230, 160]) + retrace(r, [230, 160], [230, 320]) + retrace(r, [230, 320], [70, 320]) + retrace(r, [70, 320], [70, 160]));
    heavy.push(
      stroke(r, [100, 160], [100, 104], { wobble: 2 }) +
        stroke(r, [100, 104], [150, 62], { wobble: 2 }) +
        stroke(r, [150, 62], [200, 104], { wobble: 2 }) +
        stroke(r, [200, 104], [200, 160], { wobble: 2 }),
    );
    heavy.push(ellipse(r, [150, 240], 50, 50));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      light.push(stroke(r, [150 + Math.cos(a) * 42, 240 + Math.sin(a) * 42], [150 + Math.cos(a) * 48, 240 + Math.sin(a) * 48], { overshoot: 0 }));
    }
    accent.push(stroke(r, [150, 240], [150, 206]) + stroke(r, [150, 240], [176, 252]));
    for (let y = 170; y < 316; y += 8) light.push(stroke(r, [74, y], [96, y - 10], { wobble: 0.6, overshoot: 0 }));
    accent.push(stroke(r, [30, 346], [270, 342], { wobble: 2 }));
  }

  return (
    <svg viewBox="0 0 300 375" role="img" aria-label="Pencil sketch (illustration, not a screenshot)" focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={light.join("")} stroke="var(--pencil)" strokeWidth="0.9" opacity="0.8" />
        <path d={heavy.join("")} stroke="var(--graphite)" strokeWidth="1.6" />
        <path d={accent.join("")} stroke="var(--terracotta)" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
