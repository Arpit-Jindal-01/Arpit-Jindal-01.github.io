"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import styles from "./corridor.module.css";

type Item = { id: string; label: string };

/** Fired whenever a door or a region takes the colour, so only one thing is ever coloured at a time. */
export const COLOUR_EVENT = "c2-colour";

const drawings = () => Array.from(document.querySelectorAll<SVGSVGElement>("#corridor-stage svg[data-cam]"));

/**
 * The corridor's surfaces and objects (walls, floor, ceiling, window, frames,
 * lamps, plant) colour in one at a time: hover with a mouse, tap on a phone
 * (tap again to let it go), or Tab to the keyboard pill and move with arrows.
 * Doors are handled by CorridorDoors and always win the pointer.
 */
export function CorridorRegions({ wide, tall }: { wide: Item[]; tall: Item[] }) {
  const [active, setActiveState] = useState<string | null>(null);
  const current = useRef<string | null>(null);

  const colour = useCallback((id: string | null, announce = true) => {
    if (current.current === id) return;
    current.current = id;
    setActiveState(id);
    for (const svg of drawings()) {
      svg.querySelectorAll("[data-region-wash][data-active]").forEach((g) => g.removeAttribute("data-active"));
      if (id) svg.querySelector(`[data-region-wash="${id}"]`)?.setAttribute("data-active", "");
      svg.querySelector("[data-plant]")?.toggleAttribute("data-bloom", id === "plant");
    }
    if (id && announce) document.dispatchEvent(new CustomEvent(COLOUR_EVENT, { detail: `region:${id}` }));
  }, []);

  useEffect(() => {
    let pointer = "mouse";
    // A mouse only colours a region once it has really moved: after the intro or the walk back out
    // of a room, a pointer left resting over the floor or ceiling must not colour it in by itself.
    let armed = (() => {
      // only a visit that arrives through the intro or back out of a room waits for the mouse to move
      if (document.documentElement.dataset.intro === "play") return false;
      try {
        return !sessionStorage.getItem("c2-return");
      } catch {
        return true;
      }
    })();
    const regionAt = (t: EventTarget | null) => (t as Element | null)?.closest?.("[data-region]") as SVGGElement | null;
    const off: (() => void)[] = [];
    const on = <K extends keyof DocumentEventMap>(t: Document, type: K, fn: (e: DocumentEventMap[K]) => void) => {
      t.addEventListener(type, fn);
      off.push(() => t.removeEventListener(type, fn));
    };

    on(document, "pointermove", (e) => {
      // the browser's own moves after a layout change report no movement; a hand on the mouse does
      if (armed || e.pointerType === "touch" || (e.movementX === 0 && e.movementY === 0)) return;
      armed = true;
      const g = regionAt(e.target);
      if (g) colour(g.dataset.region!);
    });
    on(document, "c2-settled" as keyof DocumentEventMap, () => {
      armed = false;
    });
    // a door took the colour: let go of any region
    on(document, COLOUR_EVENT as keyof DocumentEventMap, ((e: CustomEvent<string>) => {
      if (!e.detail.startsWith("region:")) colour(null, false);
    }) as never);
    // a tap anywhere that is not a region lets go too
    on(document, "pointerdown", (e) => {
      pointer = e.pointerType;
      if (e.pointerType === "touch" && !(e.target as Element).closest?.("[data-region]")) colour(null);
    });

    for (const svg of drawings()) {
      for (const g of svg.querySelectorAll<SVGGElement>("[data-region]")) {
        const id = g.dataset.region!;
        const enter = (e: PointerEvent) => armed && e.pointerType !== "touch" && colour(id);
        const leave = (e: PointerEvent) => e.pointerType !== "touch" && current.current === id && colour(null);
        const click = () => {
          if (pointer === "touch") colour(current.current === id ? null : id);
        };
        g.addEventListener("pointerenter", enter);
        g.addEventListener("pointerleave", leave);
        g.addEventListener("click", click);
        off.push(() => {
          g.removeEventListener("pointerenter", enter);
          g.removeEventListener("pointerleave", leave);
          g.removeEventListener("click", click);
        });
      }
    }
    return () => off.forEach((f) => f());
  }, [colour]);

  return (
    <>
      <Keys items={wide} layout="wide" active={active} colour={colour} className={styles.keysWide} />
      <Keys items={tall} layout="tall" active={active} colour={colour} className={styles.keysTall} />
    </>
  );
}

function Keys({
  items,
  layout,
  active,
  colour,
  className,
}: {
  items: Item[];
  layout: "wide" | "tall";
  active: string | null;
  colour: (id: string | null) => void;
  className: string;
}) {
  const [index, setIndex] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const ring = (id: string | null) => {
    const svg = document.querySelector(`#corridor-stage svg[aria-labelledby="${layout}-title"]`);
    svg?.querySelectorAll("[data-region][data-focus]").forEach((g) => g.removeAttribute("data-focus"));
    if (id) svg?.querySelector(`[data-region="${id}"]`)?.setAttribute("data-focus", "");
  };
  const move = (e: KeyboardEvent, i: number) => {
    const n = items.length;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    setIndex(to);
    refs.current[to]?.focus();
  };
  return (
    <div
      className={`${styles.regionKeys} ${className}`}
      role="toolbar"
      aria-label="Colour in the corridor"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          ring(null);
          colour(null);
        }
      }}
    >
      {items.map((it, i) => (
        <button
          key={it.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          tabIndex={i === index ? 0 : -1}
          aria-pressed={active === it.id}
          onFocus={() => {
            setIndex(i);
            ring(it.id);
            colour(it.id);
          }}
          onClick={() => colour(active === it.id ? null : it.id)}
          onKeyDown={(e) => move(e, i)}
        >
          {it.label}
        </button>
      ))}
      <span className={styles.keysHint} aria-hidden="true">
        ← → to colour another part
      </span>
    </div>
  );
}
