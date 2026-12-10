"use client";

import gsap from "gsap";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { cover } from "@/components/transitions/page-turn";

/**
 * Brings the Work wall to life without changing how it hangs:
 * - a picture comes alive while it is hovered or focused (on touch screens, while it
 *   sits in the middle of the screen): its picture light comes on and the project's
 *   real screens play inside the frame, one after another;
 * - choosing a picture steps into it: the frame grows to fill the screen, becomes the
 *   paper sheet, and the case study turns that page away.
 * Screens load only once a picture comes alive, cycling pauses while the tab is hidden,
 * and with reduced motion a picture shows its next screen without cycling or zooming.
 */
export function WallLife() {
  const router = useRouter();

  useEffect(() => {
    const wall = document.querySelector<HTMLElement>("[data-wall]");
    if (!wall) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    let live: HTMLElement | null = null;
    let timer = 0;
    let n = 0;

    const show = () => {
      if (!live) return;
      const imgs = [...live.querySelectorAll<HTMLElement>("[data-live-screens] img")];
      if (!imgs.length) return;
      const k = n % imgs.length;
      imgs.forEach((im, j) => im.toggleAttribute("data-on", j === k));
      const c = live.querySelector("[data-live-count]");
      if (c) c.textContent = `${String(k + 1).padStart(2, "0")} / ${String(imgs.length).padStart(2, "0")}`;
    };
    const setLive = (el: HTMLElement | null) => {
      if (el === live) return;
      if (live) {
        live.removeAttribute("data-live");
        live.querySelectorAll("[data-on]").forEach((x) => x.removeAttribute("data-on"));
        const c = live.querySelector("[data-live-count]");
        if (c) c.textContent = "";
      }
      clearInterval(timer);
      timer = 0;
      live = el;
      n = 0;
      if (!el) return;
      el.setAttribute("data-live", "");
      // a frame for the screens to appear (display) before they fade in
      requestAnimationFrame(() => requestAnimationFrame(show));
      if (!calm.matches)
        timer = window.setInterval(() => {
          if (document.hidden) return;
          n++;
          show();
        }, 1800);
    };
    const pieceOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>("[data-piece]") : null);

    // mouse: hover; everyone: keyboard focus
    const over = (e: PointerEvent) => e.pointerType === "mouse" && setLive(pieceOf(e.target));
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && !wall.contains(document.activeElement) && setLive(null);
    const focusIn = (e: FocusEvent) => setLive(pieceOf(e.target));
    const focusOut = (e: FocusEvent) => !pieceOf(e.relatedTarget) && setLive(null);
    wall.addEventListener("pointerover", over);
    wall.addEventListener("pointerleave", leave);
    wall.addEventListener("focusin", focusIn);
    wall.addEventListener("focusout", focusOut);

    // touch screens: the picture in the middle of the screen is the live one
    let io: IntersectionObserver | null = null;
    const watch = () => {
      io?.disconnect();
      io = null;
      if (mouse.matches) return;
      io = new IntersectionObserver(
        (es) => {
          const hit = es.filter((x) => x.isIntersecting).pop();
          if (hit) setLive(hit.target as HTMLElement);
          else if (live && es.some((x) => x.target === live && !x.isIntersecting)) setLive(null);
        },
        { rootMargin: "-42% 0px -42% 0px" },
      );
      wall.querySelectorAll("[data-piece]").forEach((el) => io!.observe(el));
    };
    watch();
    mouse.addEventListener("change", watch);

    // step into the frame
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href^='/work/']");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
      const pic = a.querySelector<HTMLElement>("[data-picture]");
      if (!pic) return;
      e.preventDefault();
      const href = a.getAttribute("href")!;
      router.prefetch(href);
      const r = pic.getBoundingClientRect();
      const box = document.createElement("div");
      box.setAttribute("aria-hidden", "true");
      box.dataset.stepIn = "";
      box.style.cssText = `position:fixed;z-index:36;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;`;
      const copy = pic.cloneNode(true) as HTMLElement;
      copy.style.cssText = "width:100%;height:100%;transform:none;transition:none;";
      copy.removeAttribute("data-picture");
      // keep the frame's mat filling the copy, whatever shape the picture had
      const frame = copy.firstElementChild as HTMLElement | null;
      if (frame) frame.style.cssText += ";height:100%;aspect-ratio:auto;";
      box.appendChild(copy);
      document.body.appendChild(box);
      setLive(null);
      gsap
        .timeline({
          onComplete: () => {
            router.push(href);
            // the case study turns the sheet away; the copy is not needed under it
            requestAnimationFrame(() => box.remove());
          },
        })
        .to(wall, { opacity: 0.35, duration: 0.5, ease: "power1.out" }, 0)
        .to(box, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 0.8, ease: "power3.inOut" }, 0)
        // the paper sheet goes down under the full-screen picture, then the picture fades into it
        .call(cover, [], 0.7)
        .to(box, { opacity: 0, duration: 0.18, ease: "power1.in" }, 0.72);
    };
    wall.addEventListener("click", click);

    return () => {
      wall.removeEventListener("pointerover", over);
      wall.removeEventListener("pointerleave", leave);
      wall.removeEventListener("focusin", focusIn);
      wall.removeEventListener("focusout", focusOut);
      wall.removeEventListener("click", click);
      mouse.removeEventListener("change", watch);
      io?.disconnect();
      clearInterval(timer);
      gsap.set(wall, { clearProps: "opacity" });
    };
  }, [router]);

  return null;
}
