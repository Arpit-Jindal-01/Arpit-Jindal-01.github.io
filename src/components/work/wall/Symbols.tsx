import type { Symbol } from "./wall-data";
import s from "./wall.module.css";

/**
 * The pencil drawings in the frames: one symbol per project, drawn in a 120×90 box.
 * - `.ink` lines are graphite; `.soft` lines are lighter pencil;
 * - `.wash` shapes are the colour that floods in on hover (terracotta and sun);
 * - `[data-move]` groups are what moves (see wall.module.css).
 * Every symbol stands for something the project's own data says it does.
 */
export function ProjectSymbol({ kind }: { kind: Symbol }) {
  return (
    <svg viewBox="0 0 120 90" className={s.symbol} data-symbol={kind} aria-hidden="true" focusable="false">
      {ART[kind] ?? ART.sheet}
    </svg>
  );
}

const ART: Record<Symbol, React.ReactNode> = {
  // TrackZa: one kitchen board of order tickets, and the train they ride on
  trackza: (
    <>
      <path className={s.wash} d="M22 12h76v38H22z" />
      <path className={s.ink} d="M21.5 11.6 98.6 12.2 98 50.4 22.2 50.8Z" />
      <path className={s.soft} d="M60 6v5.6M52 6.4h16" />
      <g data-move="tickets">
        <path className={s.ink} d="M29 18h16v24H29zM52 18h16v18H52zM75 18h16v21H75z" />
        <path className={s.soft} d="M32 24h10M32 29h8M32 34h10M55 24h10M55 29h7M78 24h10M78 29h9M78 34h6" />
        <path className={s.washSun} d="M52.5 18.5h15v4h-15z" />
      </g>
      <g data-move="train">
        <path className={s.ink} d="M14 62h40l6 6v8H14zM24 62v-5h12v5M60 68h8M68 64h30v12H68z" />
        <path className={s.soft} d="M20 66h8v5h-8zM34 66h8v5h-8zM74 67h7v5h-7zM86 67h7v5h-7z" />
        <circle className={s.ink} cx="22" cy="78" r="3" />
        <circle className={s.ink} cx="46" cy="78" r="3" />
        <circle className={s.ink} cx="76" cy="78" r="3" />
        <circle className={s.ink} cx="92" cy="78" r="3" />
      </g>
      <path className={s.soft} d="M6 82.4 114 82" />
    </>
  ),
  // Sangam: the campus app in a phone, with a chat and a heart
  sangam: (
    <>
      <path className={s.wash} d="M44 10h32v70H44z" />
      <path className={s.ink} d="M45 8.6c0-1.4 1-2.4 2.4-2.4h25.4c1.4 0 2.4 1 2.4 2.4l.2 72.6c0 1.4-1 2.4-2.4 2.4H47.6c-1.4 0-2.4-1-2.4-2.4Z" />
      <path className={s.soft} d="M56 10.4h8M48 16h24M48 74h24M52 22h16M52 28h12M52 34h14" />
      <path className={s.soft} d="M52 44l4-4 4 4 4-4 4 4M52 56h16" />
      <g data-move="bubble">
        <path className={s.ink} d="M80 22h26c1.6 0 2.6 1 2.6 2.6v10c0 1.6-1 2.6-2.6 2.6H90l-5 5v-5h-5c-1.6 0-2.6-1-2.6-2.6v-10C77.4 23 78.4 22 80 22Z" />
        <path className={s.soft} d="M83 28h20M83 32.4h13" />
      </g>
      <g data-move="heart">
        <path className={s.washSun} d="M24 50c-6-5-10-8-10-12 0-3 2-5 5-5 2 0 4 1 5 3 1-2 3-3 5-3 3 0 5 2 5 5 0 4-4 7-10 12Z" />
        <path className={s.ink} d="M24 50c-6-5-10-8-10-12 0-3 2-5 5-5 2 0 4 1 5 3 1-2 3-3 5-3 3 0 5 2 5 5 0 4-4 7-10 12Z" />
      </g>
    </>
  ),
  // RMS: an offline back office on a laptop: the day's purchases, and the receipt they print
  rms: (
    <>
      <path className={s.wash} d="M26 14h68v42H26z" />
      <path className={s.ink} d="M25.4 12.8 94.8 13.2 94.4 56.6 25.8 56.4ZM14 60.4h92l-6 7H20Z" />
      <path className={s.soft} d="M32 21h22M32 28h30M32 35h26M32 42h30M32 49h18M74 21v28M80 28h8M80 35h6M80 42h8" />
      <path className={s.soft} d="M52 63.6h16" />
      <g data-move="receipt">
        <path className={s.ink} d="M86 60v20l3-2 3 2 3-2 3 2 3-2V60" />
        <path className={s.soft} d="M89 65h9M89 69h7M89 73h9" />
      </g>
      <path className={s.washSun} d="M98 6.6c3 0 5 2 5 5s-2 5-5 5-5-2-5-5 2-5 5-5Z" />
      <path className={s.soft} d="M96 11.6h4M98 9.6v4" />
    </>
  ),
  // Wordoo: an open storybook, with letters rising out of it
  wordoo: (
    <>
      <path className={s.wash} d="M18 40c14-6 28-6 42 2 14-8 28-8 42-2v34c-14-6-28-6-42 2-14-8-28-8-42-2Z" />
      <path className={s.ink} d="M17.6 40.4c14-6.4 28.4-6 42.4 2 14-8 28.4-8.4 42.4-2l.2 34c-14.2-6.2-28.4-5.8-42.6 2.2-14.2-8-28.4-8.4-42.6-2.2Z" />
      <path className={s.ink} d="M60 42.4v34" />
      <path className={s.soft} d="M24 48c10-3 20-3 30 1M24 55c10-3 20-3 30 1M24 62c10-3 20-3 30 1M66 49c10-4 20-4 30-1M66 56c10-4 20-4 30-1M66 63c10-4 20-4 30-1" />
      <g data-move="letters">
        <text className={s.letter} x="36" y="30">a</text>
        <text className={s.letter} x="56" y="22">b</text>
        <text className={s.letter} x="76" y="30">c</text>
        <path className={s.washSun} d="M94 10l2 4.4 4.6.4-3.6 3 1.2 4.6L94 20l-4.2 2.4 1.2-4.6-3.6-3 4.6-.4Z" />
        <path className={s.ink} d="M94 10l2 4.4 4.6.4-3.6 3 1.2 4.6L94 20l-4.2 2.4 1.2-4.6-3.6-3 4.6-.4Z" />
      </g>
    </>
  ),
  // PrithviNet: the Earth, a leaf, and a sensor sending readings
  prithvinet: (
    <>
      <circle className={s.wash} cx="54" cy="48" r="28" />
      <circle className={s.ink} cx="54" cy="48" r="28.4" />
      <g data-move="globe">
        <path className={s.soft} d="M54 20c-10 8-10 48 0 56M54 20c10 8 10 48 0 56M28 40h52M27 56h54" />
        <path className={s.ink} d="M40 30c4 2 6 6 4 10s2 6 6 6M62 56c3-3 8-2 10 2" />
      </g>
      <path className={s.washSun} d="M84 70c0-10 8-16 18-16 0 10-8 16-18 16Z" />
      <path className={s.ink} d="M84 70c0-10 8-16 18-16 0 10-8 16-18 16ZM84 70l10-9" />
      <g data-move="waves">
        <path className={s.ink} d="M92 14v14" />
        <circle className={s.ink} cx="92" cy="12" r="2" />
        <path className={s.soft} d="M86 7c-2 3-2 7 0 10M98 7c2 3 2 7 0 10M82 3c-4 5-4 13 0 18M102 3c4 5 4 13 0 18" />
      </g>
    </>
  ),
  // Midnight NFT Auction: a sealed bid under a gavel, at midnight
  auction: (
    <>
      <path className={s.wash} d="M20 46h56v32H20z" />
      <path className={s.ink} d="M19.6 45.6 76.4 46 76 78.4 20 78Z" />
      <path className={s.ink} d="M20 46l28 18 28-18" />
      <circle className={s.washSun} cx="48" cy="66" r="5" />
      <circle className={s.ink} cx="48" cy="66" r="5.2" />
      <g data-move="gavel">
        <path className={s.ink} d="M74 22l14-14 8 8-14 14ZM84 26l18 18" />
        <path className={s.ink} d="M100 42.6l3.4 3.4" />
      </g>
      <path className={s.soft} d="M80 70h28" />
      <path className={s.ink} d="M24 10c-6 2-8 9-4 14s11 4 13-1c-6 1-11-5-9-13Z" />
      <path className={s.soft} d="M38 12h2M42 20h2M34 30h2" />
    </>
  ),
  // TimeLock: a padlock whose body is a clock: answers stay locked until time is up
  timelock: (
    <>
      <path className={s.wash} d="M34 40h52v40H34z" />
      <path className={s.ink} d="M44 40V28c0-9 7-16 16-16s16 7 16 16v12" />
      <path className={s.ink} d="M33.6 39.6 86.4 40 86 80.4 34 80Z" />
      <circle className={s.ink} cx="60" cy="60" r="13" />
      <path className={s.soft} d="M60 49v2M60 69v2M49 60h2M69 60h2" />
      <g data-move="hand">
        <path className={s.ink} d="M60 60V51" />
      </g>
      <path className={s.ink} d="M60 60h6" />
      <circle className={s.washSun} cx="60" cy="60" r="2" />
      <path className={s.soft} d="M98 22l8-2M100 32h8M96 12l6-5" />
    </>
  ),
  // Copilot CLI: a terminal, a prompt and a cursor
  terminal: (
    <>
      <path className={s.wash} d="M14 14h92v62H14z" />
      <path className={s.ink} d="M13.6 13.6 106.4 14 106 76.4 14 76Z" />
      <path className={s.ink} d="M14 23h92" />
      <circle className={s.soft} cx="20" cy="18.6" r="1.6" />
      <circle className={s.soft} cx="26" cy="18.6" r="1.6" />
      <circle className={s.soft} cx="32" cy="18.6" r="1.6" />
      <path className={s.ink} d="M22 33l6 4-6 4" />
      <path className={s.soft} d="M32 41h30M22 50h50M22 57h40M22 64h46" />
      <g data-move="cursor">
        <path className={s.washSun} d="M66 36h7v7h-7z" />
        <path className={s.ink} d="M66 36h7v7h-7z" />
      </g>
    </>
  ),
  // the generic sheet: for a project without a symbol of its own
  sheet: (
    <>
      <path className={s.wash} d="M34 10h40l12 12v58H34z" />
      <path className={s.ink} d="M34 10h40l12 12v58H34zM74 10v12h12" />
      <path className={s.soft} d="M42 32h36M42 40h36M42 48h30M42 56h34M42 64h24" />
      <g data-move="pencil">
        <path className={s.ink} d="M88 76l18-30 5 3-18 30-6 3Z" />
      </g>
    </>
  ),
};
