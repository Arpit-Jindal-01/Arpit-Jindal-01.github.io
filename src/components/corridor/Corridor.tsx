import {
  buildScene,
  tall,
  tallR,
  wide,
  type DoorArt,
  type Region,
  type Scene,
} from "./scene";
import { matrix, PLAQUE_H, PLAQUE_W, pts } from "./geometry";
import { CorridorTurn } from "./CorridorTurn";
import { pointsAttr } from "./sketch";
import { CorridorDoors } from "./CorridorDoors";
import { CorridorRegions } from "./CorridorRegions";
import { EaselPortrait } from "./EaselPortrait";
import { COLOUR_DOORS, PIGMENT } from "./colour";
import styles from "./corridor.module.css";
import { doorExtras, easel, type DoorExtras } from "./extras";

// Doors that keep a warm light on in the evening and at night.
const NIGHT_DOORS = new Set(["work", "about", "contact"]);

/** Outline of the door trim with the doorway cut out (even-odd), so the wash colours the frame only. */
const ring = (outer: [number, number][], inner: [number, number][]) =>
  `M${pts(outer).replace(/ /g, "L")}ZM${pts(inner).replace(/ /g, "L")}Z`;

/**
 * Watercolour for one door. It sits under the graphite lines and multiplies
 * onto the paper, so hatching and grain stay visible through the pigment.
 * The leaf, panels and knob follow the door as it swings (CorridorDoors).
 */
function DoorWash({ d, id }: { d: DoorArt; id: string }) {
  const fid = `${id}-${d.room.slug}`;
  const [jamb, head, sill] = d.surfaces;
  const sun = `url(#${id}-sun-${d.room.side === "left" ? "l" : "r"})`;
  return (
    <g className={styles.wash} data-wash>
      <g filter={`url(#${fid}-watercolour)`}>
        <polygon
          points={pts(d.leaf.leaf)}
          fill={PIGMENT.wood}
          fillOpacity={0.78}
          data-wash-leaf
        />
        {d.leaf.panels.map((p, i) => (
          <polygon
            key={i}
            points={pts(p)}
            fill={PIGMENT.wood}
            fillOpacity={0.42}
            data-wash-panel
          />
        ))}
        <polygon
          points={pts(d.leaf.leaf)}
          fill={sun}
          className={styles.glaze}
          data-wash-glaze
        />
        <ellipse
          cx={d.leaf.knob[0].toFixed(1)}
          cy={d.leaf.knob[1].toFixed(1)}
          rx={(d.leaf.knobR[0] * 1.15).toFixed(2)}
          ry={(d.leaf.knobR[1] * 1.15).toFixed(2)}
          fill={PIGMENT.sun}
          data-wash-knob
        />
        {/* the recess: white knocks the leaf out (multiply by white changes nothing), then the shaded wood */}
        {[jamb, head, sill].map((q, i) => (
          <polygon key={`k${i}`} points={pts(q)} fill="#fff" />
        ))}
        <polygon points={pts(jamb)} fill={PIGMENT.wood} fillOpacity={0.95} />
        <polygon points={pts(head)} fill={PIGMENT.wood} fillOpacity={0.85} />
        <polygon points={pts(sill)} fill={PIGMENT.wood} fillOpacity={0.55} />
      </g>
    </g>
  );
}

function Door({ d, id, x }: { d: DoorArt; id: string; x: DoorExtras }) {
  const clip = `${id}-${d.room.slug}-open`;
  const fid = `${id}-${d.room.slug}`; // the door's own copy of the filters (see Filters)
  const colour = COLOUR_DOORS.has(d.room.slug);
  return (
    <g
      className={styles.door}
      data-door-art={d.room.slug}
      data-geom={JSON.stringify(d.geom)}
      data-centre={d.centre.map((n) => n.toFixed(1)).join(",")}
      data-span={(
        Math.max(...d.opening.map((p) => p[0])) -
        Math.min(...d.opening.map((p) => p[0]))
      ).toFixed(1)}
    >
      <defs>
        <clipPath id={clip}>
          <polygon points={pts(d.opening)} />
        </clipPath>
        {d.hatches.map((h) => (
          <clipPath key={h.id} id={h.id}>
            <polygon points={pointsAttr(h.clip)} />
          </clipPath>
        ))}
      </defs>
      {/* light from the room, spilling onto the corridor floor (hidden until it opens) */}
      <polygon points={pts(d.spill)} className={styles.spill} data-spill />
      <g clipPath={`url(#${clip})`} data-draw-fill>
        <polygon
          points={pts(d.interior)}
          className={styles.interior}
          data-interior
        />
        {/* warm light from inside the room, seen through the gap when the door is lit */}
        <polygon
          points={pts(d.interior)}
          className={styles.roomLight}
          data-room-light
        />
        {x.inside && <InsideExtras x={x} id={id} />}
        <g data-leaf>
          <polygon
            points={pts(d.leaf.leaf)}
            className={styles.leaf}
            data-leaf-body
          />
          {d.leaf.panels.map((p, i) => (
            <polygon
              key={i}
              points={pts(p)}
              className={styles.panel}
              data-leaf-panel
            />
          ))}
          <ellipse
            cx={d.leaf.knob[0].toFixed(1)}
            cy={d.leaf.knob[1].toFixed(1)}
            rx={d.leaf.knobR[0].toFixed(2)}
            ry={d.leaf.knobR[1].toFixed(2)}
            className={styles.knob}
            data-leaf-knob
          />
          {/* the room's name, painted on a plaque on the door itself: it swings with the leaf (CorridorDoors) */}
          <g
            transform={matrix(d.leaf.plaque)}
            className={styles.plaque}
            data-leaf-plaque
          >
            <rect
              x={4}
              y={4}
              width={PLAQUE_W - 8}
              height={PLAQUE_H - 8}
              rx={3}
              className={styles.plaqueBoard}
            />
            <rect
              x={11}
              y={10}
              width={PLAQUE_W - 22}
              height={PLAQUE_H - 20}
              rx={2}
              className={styles.plaqueInset}
            />
            <text
              x={PLAQUE_W / 2}
              y={PLAQUE_H / 2 + 10}
              textAnchor="middle"
              className={styles.plaqueText}
              textLength={Math.min(PLAQUE_W - 40, d.room.label.length * 20)}
              lengthAdjust="spacingAndGlyphs"
            >
              {d.room.label}
            </text>
          </g>
        </g>
        {d.surfaces.map((s, i) => (
          <polygon key={i} points={pts(s)} className={styles.surface} />
        ))}
        {colour && <DoorWash d={d} id={id} />}
      </g>
      {colour && (
        <g className={styles.wash} data-wash>
          <path
            d={ring(d.casing, d.opening)}
            fillRule="evenodd"
            fill={PIGMENT.wood}
            fillOpacity={0.7}
            filter={`url(#${fid}-watercolour)`}
          />
        </g>
      )}
      {d.hatches.map((h) => (
        <path
          key={h.id}
          d={h.d}
          clipPath={`url(#${h.id})`}
          className={`${styles.hatchLine} ${styles[h.tone]}`}
          data-draw-hatch
        />
      ))}
      <path d={d.mid} className={styles.doorMid} data-draw="2" />
      <path d={d.heavy} className={styles.doorHeavy} data-draw="1" />
      {d.arrow.map((a, i) => (
        <path
          key={i}
          d={a}
          pathLength={1}
          className={styles.arrow}
          data-arrow
        />
      ))}
      <OutsideExtras x={x} id={id} fid={fid} />
    </g>
  );
}

/** What is glimpsed inside the room through the gap of the ajar door (Work, About). */
function InsideExtras({ x, id }: { x: DoorExtras; id: string }) {
  const n = x.inside!;
  return (
    <g data-extra="inside">
      {n.thumbs && (
        <g className={styles.xThumbs}>
          {n.thumbs.map((t, i) => (
            <g
              key={i}
              transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.rot})`}
            >
              <image
                href={t.src}
                x={-t.w / 2}
                y={-t.h / 2}
                width={t.w}
                height={t.h}
                preserveAspectRatio="xMidYMid slice"
                filter={`url(#${id}-pencilise)`}
              />
              <rect
                x={-t.w / 2}
                y={-t.h / 2}
                width={t.w}
                height={t.h}
                className={styles.xThumbFrame}
              />
            </g>
          ))}
        </g>
      )}
      {n.desk && (
        <g className={styles.xDesk}>
          <polygon points={pts(n.deskLight!)} className={styles.xDeskLight} />
          <path d={n.desk} className={styles.xDeskLines} />
        </g>
      )}
    </g>
  );
}

/** The door's own marks on the wall and floor around it. */
function OutsideExtras({
  x,
  id,
  fid,
}: {
  x: DoorExtras;
  id: string;
  fid: string;
}) {
  return (
    <g data-extra={x.slug} aria-hidden="true">
      {x.journey && (
        <g className={styles.xJourney}>
          <path d={x.journey.line} pathLength={1} className={styles.xLine} />
          {x.journey.ticks.map((t) => (
            <path
              key={t.i}
              d={t.d}
              className={styles.xTick}
              style={{ "--i": t.i } as React.CSSProperties}
            />
          ))}
        </g>
      )}
      {x.icons && (
        <g className={styles.xIcons} filter={`url(#${fid}-graphite)`}>
          {x.icons.map((i) => (
            <g
              key={i.i}
              className={styles.xIcon}
              style={
                {
                  "--i": i.i,
                  "--gx": `${i.gx.toFixed(1)}px`,
                  "--gy": `${i.gy.toFixed(1)}px`,
                  transformOrigin: `${i.x.toFixed(1)}px ${i.y.toFixed(1)}px`,
                } as React.CSSProperties
              }
            >
              <image
                href={i.src}
                x={i.x - i.s / 2}
                y={i.y - i.s / 2}
                width={i.s}
                height={i.s}
                filter={`url(#${id}-pencilise)`}
              />
            </g>
          ))}
        </g>
      )}
      {x.certs && (
        <g className={styles.xCerts}>
          {x.certs.map((c, i) => (
            <g key={i}>
              <polygon points={pts(c.fill)} className={styles.xCertFill} />
              <path d={c.frame} className={styles.xCertFrame} data-draw="2" />
              <circle
                cx={c.seal[0]}
                cy={c.seal[1]}
                r={1.6}
                className={styles.xSeal}
              />
            </g>
          ))}
          <path d={x.star} pathLength={1} className={styles.xStar} />
        </g>
      )}
      {x.note && (
        <g className={styles.xNote}>
          <polygon points={pts(x.note.box)} className={styles.xNotePaper} />
          <path d={x.note.lines} className={styles.xNoteLines} />
          <circle
            cx={x.note.pin[0]}
            cy={x.note.pin[1]}
            r={1.6}
            className={styles.xPin}
          />
        </g>
      )}
      {x.envelope && (
        <g
          className={styles.xEnvelope}
          style={
            {
              "--dx": `${x.envelope.dx.toFixed(1)}px`,
              "--dy": `${x.envelope.dy.toFixed(1)}px`,
            } as React.CSSProperties
          }
        >
          <polygon points={pts(x.envelope.body)} className={styles.xEnvBody} />
          <path d={x.envelope.flap} className={styles.xEnvFlap} />
          <path d={x.envelope.flapOpen} className={styles.xEnvFlapOpen} />
          <path d={x.envelope.lines} className={styles.xEnvLines} />
        </g>
      )}
    </g>
  );
}

/** Pigment for a paint layer; "pool" is the warm light from the end window. */
const fillOf = (p: Region["paint"][number]["pigment"], id: string) =>
  p === "pool" ? `url(#${id}-pool)` : p === "white" ? "#fff" : PIGMENT[p];

/** One region's watercolour: masked so it never spills onto what sits in front of it. */
function RegionWash({ g, id }: { g: Region; id: string }) {
  const mask = `${id}-rm-${g.id}`;
  return (
    <g
      className={styles.regionWash}
      data-region-wash={g.id}
      mask={g.holes.length ? `url(#${mask})` : undefined}
    >
      {g.holes.length > 0 && (
        <mask id={mask} maskUnits="userSpaceOnUse">
          {g.hit.map((h, i) => (
            <polygon key={i} points={pts(h)} fill="#fff" />
          ))}
          {g.holes.map((h, i) => (
            <polygon key={`h${i}`} points={pts(h)} fill="#000" />
          ))}
        </mask>
      )}
      <g filter={`url(#${id}-watercolour)`}>
        {g.paint.map((p, i) =>
          p.polys.map((q, k) => (
            <polygon
              key={`${i}-${k}`}
              points={pts(q)}
              fill={fillOf(p.pigment, id)}
              fillOpacity={p.opacity}
            />
          )),
        )}
        {g.ellipses?.map((e, i) => (
          <ellipse
            key={`e${i}`}
            cx={e.c[0].toFixed(1)}
            cy={e.c[1].toFixed(1)}
            rx={e.rx.toFixed(1)}
            ry={e.ry.toFixed(1)}
            fill={fillOf(e.pigment, id)}
            fillOpacity={e.opacity}
          />
        ))}
      </g>
    </g>
  );
}

/** The pencil-grain and watercolour filters, under `${id}-graphite` and `${id}-watercolour`. */
function Filters({ id }: { id: string }) {
  return (
    <>
      <filter id={`${id}-graphite`} x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="2"
          seed="4"
          result="grain"
        />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.8" />
      </filter>
      {/* Watercolour: blotchy pigment density, fine paper grain and a darker dried edge. */}
      <filter
        id={`${id}-watercolour`}
        x="-4%"
        y="-4%"
        width="108%"
        height="108%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.035"
          numOctaves="3"
          seed="9"
          result="blot"
        />
        <feColorMatrix
          in="blot"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.6 0 0 0 0.56"
          result="blotA"
        />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="1"
          seed="3"
          result="grain"
        />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.5 0 0 0 0.66"
          result="grainA"
        />
        <feComposite in="SourceGraphic" in2="blotA" operator="in" result="w1" />
        <feComposite in="w1" in2="grainA" operator="in" result="w2" />
        <feMorphology
          in="SourceAlpha"
          operator="erode"
          radius="1.6"
          result="inner"
        />
        <feComposite
          in="SourceAlpha"
          in2="inner"
          operator="out"
          result="rimA"
        />
        <feFlood floodColor="#7a5c42" floodOpacity="0.32" />
        <feComposite in2="rimA" operator="in" result="rim" />
        <feMerge>
          <feMergeNode in="w2" />
          <feMergeNode in="rim" />
        </feMerge>
      </filter>
    </>
  );
}

function Drawing({ scene, className }: { scene: Scene; className: string }) {
  const { layout: L } = scene;
  const id = L.id;
  const E = easel(scene.regions, L.id === "wide" ? 31 : 37);
  const winPoly = scene.regions.find((g) => g.id === "window")!.hit[0];
  return (
    <svg
      className={className}
      viewBox={`0 0 ${L.width} ${L.height}`}
      preserveAspectRatio="xMidYMid meet"
      data-vp={`${L.vp[0]},${L.vp[1]}`}
      data-size={`${L.width},${L.height}`}
      data-cam={JSON.stringify(scene.cam)}
      data-face={
        L.id === "tall" ? "left" : L.id === "tallR" ? "right" : undefined
      }
      aria-labelledby={`${id}-title`}
      role="group"
    >
      <title id={`${id}-title`}>
        {L.id === "wide"
          ? "A hand-drawn corridor with six doors: Work, Journey and Achievements on the left; About, Toolbox and Contact on the right."
          : L.id === "tall"
            ? "A hand-drawn corridor, facing its left wall: the doors to Work, Journey and Achievements."
            : "A hand-drawn corridor, facing its right wall: the doors to About, Toolbox and Contact."}
      </title>
      <defs>
        <Filters id={id} />
        {/* Each door gets its own copy of the filters. When a door swings, Chrome invalidates the
            filter it uses and every element sharing it; with shared filters that re-rasterised
            the whole corridor on every frame of the swing (about 15 fps). Same output, local cost. */}
        {scene.doors.map((d) => (
          <Filters key={d.room.slug} id={`${id}-${d.room.slug}`} />
        ))}
        <Filters id={`${id}-plant`} />
        {/* The drawing fades into the paper at its edges. This used to be two masks around the whole
            drawing, but a mask makes Chrome repaint everything under it (every filter) whenever
            anything inside changes, and a hover then left blank frames. Paper laid over the edges
            looks the same, since the page behind is plain paper, and repaints nothing. */}
        <radialGradient
          id={`${id}-fadeGrad`}
          cx="50%"
          cy="50%"
          r={`${L.fadeRadius}%`}
        >
          <stop
            offset="72%"
            style={{ stopColor: "var(--paper)", stopOpacity: 0 }}
          />
          <stop
            offset="100%"
            style={{ stopColor: "var(--paper)", stopOpacity: 1 }}
          />
        </radialGradient>
        <linearGradient id={`${id}-sideGrad`} x1="0" x2="1" y1="0" y2="0">
          <stop
            offset="0%"
            style={{ stopColor: "var(--paper)", stopOpacity: 1 }}
          />
          <stop
            offset="7%"
            style={{ stopColor: "var(--paper)", stopOpacity: 0 }}
          />
          <stop
            offset="93%"
            style={{ stopColor: "var(--paper)", stopOpacity: 0 }}
          />
          <stop
            offset="100%"
            style={{ stopColor: "var(--paper)", stopOpacity: 1 }}
          />
        </linearGradient>
        {/* light from the end window: strongest on the door edge nearer the window */}
        <linearGradient id={`${id}-sun-l`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.75} />
          <stop offset="70%" stopColor={PIGMENT.sun} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-sun-r`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.75} />
          <stop offset="70%" stopColor={PIGMENT.sun} stopOpacity={0} />
        </linearGradient>
        {/* warm light pooling out from the end window, for walls, floor and ceiling */}
        <radialGradient
          id={`${id}-pool`}
          gradientUnits="userSpaceOnUse"
          cx={L.vp[0]}
          cy={L.vp[1]}
          r={Math.max(L.width, L.height) * 0.55}
        >
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.7} />
          <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity={0} />
        </radialGradient>
        <linearGradient
          id={`${id}-beam`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={scene.sun.beam[0][1]}
          y2={scene.sun.beam[2][1]}
        >
          <stop offset="0%" stopColor={PIGMENT.sun} stopOpacity={0.12} />
          <stop offset="45%" stopColor={PIGMENT.sun} stopOpacity={0.2} />
          <stop offset="100%" stopColor={PIGMENT.sun} stopOpacity={0.04} />
        </linearGradient>
        {/* The eraser (CorridorEraser): rubbed-out strokes are drawn black into -erase, and the same
            strokes in white into -redraw while the shading is pencilled back in. Shading only. */}
        <mask
          id={`${id}-erase`}
          maskUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={L.width}
          height={L.height}
        >
          <rect width={L.width} height={L.height} fill="#fff" />
          <g data-erase-strokes="" />
        </mask>
        <mask
          id={`${id}-redraw`}
          maskUnits="userSpaceOnUse"
          x={0}
          y={0}
          width={L.width}
          height={L.height}
        >
          <g data-redraw-strokes="" />
        </mask>
        {/* photos and logos turned to graphite on paper */}
        <filter id={`${id}-pencilise`} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.15 0.3 0.06 0 0.46  0.15 0.29 0.06 0 0.44  0.14 0.28 0.05 0 0.41  0 0 0 1 0"
          />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.85" />
          </feComponentTransfer>
        </filter>
        {/* time of day: a tint multiplied over the drawing, darker towards the edges */}
        {(
          [
            ["sunset", "#f6d6b0", "#c9875e"],
            ["evening", "#dcd7d5", "#8c899a"],
            ["night", "#c2c3cd", "#55566a"],
          ] as const
        ).map(([k, a, b]) => (
          <radialGradient
            key={k}
            id={`${id}-tint-${k}`}
            gradientUnits="userSpaceOnUse"
            cx={L.vp[0]}
            cy={L.vp[1]}
            r={Math.max(L.width, L.height) * 0.72}
          >
            <stop offset="0%" stopColor={a} />
            <stop offset="55%" stopColor={a} />
            <stop offset="100%" stopColor={b} />
          </radialGradient>
        ))}
        <linearGradient
          id={`${id}-sunset-beam`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={scene.sun.beam[0][1]}
          y2={scene.sun.beam[2][1]}
        >
          <stop offset="0%" stopColor="#e9935a" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#e9935a" stopOpacity={0.05} />
        </linearGradient>
        <linearGradient
          id={`${id}-moon-beam`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={scene.sun.beam[0][1]}
          y2={scene.sun.beam[2][1]}
        >
          <stop offset="0%" stopColor="#eef2f8" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#eef2f8" stopOpacity={0.04} />
        </linearGradient>
        <clipPath id={`${id}-easel-board`}>
          <polygon points={pts(E.inner)} />
        </clipPath>
        {scene.hatches.map((h) => (
          <clipPath key={h.id} id={h.id}>
            <polygon points={pointsAttr(h.clip)} />
          </clipPath>
        ))}
      </defs>

      <g data-layer="art">
        <g>
          {/* colour regions sit under every pencil line */}
          <g data-layer="region-wash">
            {scene.regions.map((g) => (
              <RegionWash key={g.id} g={g} id={id} />
            ))}
          </g>
          {/* sunlight from the end window: a soft beam and the pool it leaves on the floor */}
          <g
            className={styles.sun}
            data-layer="sun"
            style={{
              transformOrigin: `${L.vp[0]}px ${scene.sun.origin.toFixed(1)}px`,
            }}
          >
            <polygon points={pts(scene.sun.beam)} fill={`url(#${id}-beam)`} />
            <polygon
              points={pts(scene.windowGlow)}
              fill={`url(#${id}-pool)`}
              className={styles.sunPool}
            />
          </g>
          <g data-layer="dust" />
          {/* Shading and cross-hatching: the only layer the eraser can touch. Filtered on its own so
              rubbing never repaints the outlines (the displacement is per pixel, so it looks the same). */}
          <g mask={`url(#${id}-erase)`}>
            <g filter={`url(#${id}-graphite)`}>
              <g className={styles.hatches} data-layer="hatch">
                {scene.hatches.map((h) => (
                  <path
                    key={h.id}
                    d={h.d}
                    clipPath={`url(#${h.id})`}
                    className={styles[h.tone]}
                  />
                ))}
              </g>
            </g>
          </g>
          <g mask={`url(#${id}-redraw)`}>
            <g filter={`url(#${id}-graphite)`}>
              <g className={styles.hatches} data-layer="redraw" />
            </g>
          </g>
          <g filter={`url(#${id}-graphite)`}>
            <path d={scene.light} className={styles.light} data-layer="light" />
            <path
              d={scene.accent}
              className={styles.accentLine}
              data-layer="accent"
            />
            <path
              d={scene.mid}
              className={styles.mid}
              data-layer="mid"
              data-draw="1"
            />
            <path
              d={scene.heavy}
              className={styles.heavy}
              data-layer="heavy"
              data-draw="0"
            />
          </g>
          {/* the potted plant's leaves and its hidden flowers: hover the plant and they bloom */}
          <g
            className={styles.plant}
            data-plant=""
            style={{
              transformOrigin: `${scene.plant.base[0].toFixed(1)}px ${scene.plant.base[1].toFixed(1)}px`,
            }}
          >
            <g filter={`url(#${id}-plant-graphite)`}>
              <path
                d={scene.plant.light}
                className={styles.light}
                data-layer="light"
              />
              <path d={scene.plant.mid} className={styles.mid} data-draw="1" />
            </g>
            {scene.plant.flowers.map((f, i) => (
              <g
                key={i}
                className={styles.flower}
                style={
                  {
                    "--i": i,
                    transformOrigin: `${f.c[0].toFixed(1)}px ${f.c[1].toFixed(1)}px`,
                  } as React.CSSProperties
                }
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((k) => {
                  const a = ((f.turn + k * 72) * Math.PI) / 180;
                  const px = f.c[0] + Math.cos(a) * f.r * 0.62;
                  const py = f.c[1] + Math.sin(a) * f.r * 0.62;
                  return (
                    <ellipse
                      key={k}
                      className={styles.petal}
                      cx={px.toFixed(1)}
                      cy={py.toFixed(1)}
                      rx={(f.r * 0.55).toFixed(2)}
                      ry={(f.r * 0.32).toFixed(2)}
                      transform={`rotate(${(f.turn + k * 72).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})`}
                    />
                  );
                })}
                <circle
                  className={styles.pistil}
                  cx={f.c[0].toFixed(1)}
                  cy={f.c[1].toFixed(1)}
                  r={(f.r * 0.24).toFixed(2)}
                />
              </g>
            ))}
          </g>
          {/* the doodle easel, standing at the end of the corridor opposite the plant */}
          <g className={styles.easel} data-layer="easel">
            {/* the legs stand behind the board: drawn first, so the paper (and anything on it) covers them */}
            <g filter={`url(#${id}-graphite)`}>
              <path d={E.legs} className={styles.easelLine} data-draw="1" />
            </g>
            <polygon points={pts(E.board)} className={styles.easelPaper} />
            {/* Arpit's pencil portrait, hatched in through a mask of pencil strokes on hover (EaselPortrait) */}
            <g className={styles.portrait} data-portrait="">
              <mask id={`${id}-portrait-mask`} maskUnits="userSpaceOnUse">
                {Array.from({ length: 8 }, (_, k) => {
                  const [x0, y0] = E.board[0];
                  const w = E.board[1][0] - x0;
                  const h = E.board[2][1] - y0;
                  const y = y0 + (h * (k + 0.5)) / 8;
                  const d = `M${(x0 - 2).toFixed(1)} ${(y + h * 0.05).toFixed(1)}L${(x0 + w * 0.5).toFixed(1)} ${(y - h * 0.04).toFixed(1)}L${(x0 + w + 2).toFixed(1)} ${(y + h * 0.03).toFixed(1)}`;
                  return (
                    <path
                      key={k}
                      d={d}
                      pathLength={1}
                      className={styles.portraitStroke}
                      style={
                        { "--k": k, strokeWidth: h / 6 } as React.CSSProperties
                      }
                    />
                  );
                })}
              </mask>
              <image
                href="/about/portrait-sketch.jpg"
                x={E.board[0][0] + 1}
                y={E.board[0][1] + 1}
                width={E.board[1][0] - E.board[0][0] - 2}
                height={E.board[2][1] - E.board[0][1] - 2}
                preserveAspectRatio="xMidYMid slice"
                mask={`url(#${id}-portrait-mask)`}
              />
            </g>
            <image
              data-doodle-thumb=""
              x={E.board[0][0]}
              y={E.board[0][1]}
              width={E.board[1][0] - E.board[0][0]}
              height={E.board[2][1] - E.board[0][1]}
              preserveAspectRatio="xMidYMid meet"
              clipPath={`url(#${id}-easel-board)`}
            />
            <g filter={`url(#${id}-graphite)`}>
              <path d={E.ledge} className={styles.easelLine} data-draw="1" />
              <path d={E.frame} className={styles.easelFrame} data-draw="1" />
              <path d={E.clipD} className={styles.easelLine} />
              <path d={E.pencil} className={styles.easelPencil} />
            </g>
            {L.showNotes && (
              <text
                x={E.note[0]}
                y={E.note[1]}
                textAnchor="middle"
                className={styles.easelNote}
                style={{ fontSize: Math.max(15, E.size * 0.27) }}
              >
                doodle board
              </text>
            )}
          </g>
          {/* Doors are filtered one by one, so hovering one never repaints the whole drawing. */}
          {scene.doors.map((d, i) => (
            <g key={d.room.slug} filter={`url(#${id}-${d.room.slug}-graphite)`}>
              <Door
                d={d}
                id={id}
                x={doorExtras(d, (L.id === "wide" ? 50 : 70) + i)}
              />
            </g>
          ))}
          {/* Time of day (LightControl): tints over the drawing, then the lights that shine through them. */}
          <g className={styles.time} data-layer="time" aria-hidden="true">
            <rect
              width={L.width}
              height={L.height}
              fill={`url(#${id}-tint-sunset)`}
              className={styles.tintSunset}
            />
            <rect
              width={L.width}
              height={L.height}
              fill={`url(#${id}-tint-evening)`}
              className={styles.tintEvening}
            />
            <rect
              width={L.width}
              height={L.height}
              fill={`url(#${id}-tint-night)`}
              className={styles.tintNight}
            />
            <polygon
              points={pts(scene.sun.beam)}
              fill={`url(#${id}-sunset-beam)`}
              className={styles.sunsetBeam}
            />
          </g>
          <g className={styles.lamps} data-layer="lamps" aria-hidden="true">
            <polygon points={pts(winPoly)} className={styles.moonWindow} />
            <polygon
              points={pts(scene.sun.beam)}
              fill={`url(#${id}-moon-beam)`}
              className={styles.moonBeam}
            />
            {scene.doors
              .filter((d) => NIGHT_DOORS.has(d.room.slug))
              .map((d) => (
                <g
                  key={d.room.slug}
                  className={styles.nightDoor}
                  data-night-door={d.room.slug}
                >
                  <polygon
                    points={pts(d.spill)}
                    className={styles.nightSpill}
                  />
                  <polygon
                    points={pts(d.opening)}
                    className={styles.nightGap}
                  />
                </g>
              ))}
          </g>
        </g>
      </g>

      {/* the paper edges (see fadeGrad): fade in from the sides and from the far corners, and
          paper beyond the drawing on screens wider or taller than it */}
      <g data-layer="paper-edge" pointerEvents="none" aria-hidden="true">
        <rect width={L.width} height={L.height} fill={`url(#${id}-sideGrad)`} />
        <rect width={L.width} height={L.height} fill={`url(#${id}-fadeGrad)`} />
        <path
          d={`M${-L.width * 4} ${-L.height * 4}H${L.width * 5}V${L.height * 5}H${-L.width * 4}Z M0 0V${L.height}H${L.width}V0Z`}
          fillRule="evenodd"
          style={{ fill: "var(--paper)" }}
        />
      </g>

      {/* Each door's handwritten note, pencilled on the wall just above its frame (the name is on the door). */}
      {L.showNotes && (
        <g className={styles.notes}>
          {scene.signs.map((s) => (
            <g key={s.room.slug} data-note-for={s.room.slug}>
              {[styles.note, styles.noteInk].map((cls, i) => (
                <text
                  key={i}
                  x={s.noteAt[0]}
                  y={s.noteAt[1]}
                  textAnchor="middle"
                  className={cls}
                  style={{ fontSize: Math.max(17, Math.min(25, 25 * s.scale)) }}
                  aria-hidden={i === 1 || undefined}
                  data-note={i === 1 ? "ink" : "pencil"}
                >
                  {s.room.note}
                </text>
              ))}
            </g>
          ))}
        </g>
      )}

      {/* Colour regions: pointer areas (surfaces first, objects above them) and their focus outlines. Doors sit on top. */}
      <g className={styles.regionHits} data-layer="region-hit">
        {scene.regions.map((g) => (
          <g key={g.id} data-region={g.id}>
            {g.hit.map((h, i) => (
              <polygon key={i} points={pts(h)} className={styles.hit} />
            ))}
            {g.hit.map((h, i) => (
              <polygon
                key={`r${i}`}
                points={pts(h)}
                className={styles.regionRing}
              />
            ))}
          </g>
        ))}
      </g>

      {/* The doors as links: the opening and its sign are one target. Works without JavaScript too. */}
      <g className={styles.links}>
        <g
          role="button"
          tabIndex={0}
          data-easel=""
          aria-label="Doodle board: draw and erase with a pencil"
          className={styles.easelHit}
        >
          <polygon points={pts(E.hit)} className={styles.hit} />
          <polygon points={pts(E.hit)} className={styles.ring} />
        </g>
        {scene.doors.map((d) => {
          const name = d.room.label[0] + d.room.label.slice(1).toLowerCase();
          return (
            <a
              key={d.room.slug}
              href={`/${d.room.slug}`}
              data-door={d.room.slug}
              aria-label={`${name}: ${d.room.note}`}
            >
              <polygon points={pts(d.casing)} className={styles.hit} />
              <polygon points={pts(d.opening)} className={styles.ring} />
            </a>
          );
        })}
      </g>
    </svg>
  );
}

const wideScene = buildScene(wide, 11);
const tallScene = buildScene(tall, 23);
const tallRScene = buildScene(tallR, 29);

export function Corridor() {
  return (
    <>
      <div className={styles.stage} id="corridor-stage">
        <Drawing scene={wideScene} className={styles.wide} />
        <Drawing scene={tallScene} className={styles.tall} />
        <Drawing scene={tallRScene} className={styles.tallR} />
        <CorridorRegions
          wide={wideScene.regions.map((g) => ({ id: g.id, label: g.label }))}
          tall={tallScene.regions.map((g) => ({ id: g.id, label: g.label }))}
        />
        <CorridorDoors />
        <EaselPortrait />
      </div>
      {/* outside the stage, so it stays put while the camera moves through a door */}
      <CorridorTurn />
    </>
  );
}
