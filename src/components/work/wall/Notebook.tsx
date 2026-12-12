"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { projects, type Project } from "@/data/projects";
import { paper } from "@/components/sound/sound";
import s from "./notebook.module.css";

/**
 * THE INVENTOR'S NOTEBOOK: the notebooks on the desk open into a sketchbook, one spread per
 * project, in the wall's order. Everything in it is the project's own data from
 * data/projects.ts (the idea, how it is built, its hardest problem, what it taught, its stack),
 * written out as pencil notes and a small architecture sketch. Nothing is invented.
 *
 * Pages turn like paper: the page lifts from the spine and turns over in 3D, with the next page's
 * words on its back, a shadow sweeping across the page beneath and the fold darkening as it
 * passes the middle. While a page is turning, nothing else can start one.
 */

export type NotebookHandle = { open: (from?: HTMLElement | null) => void };
const TURN_MS = 1000;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = () => window.matchMedia("(max-width: 700px)").matches;
const firstSentence = (t: string) => (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim();

function LeftPage({ p, n }: { p: Project; n: number }) {
  return (
    <section className={s.left} aria-label={`${p.name}: how it is built`}>
      <p className={s.kicker}>
        {String(n + 1).padStart(2, "0")} · {p.kicker}
      </p>
      <h3 className={s.name}>{p.name}</h3>
      <p className={s.head}>how it is built</p>
      <ol className={s.arch}>
        {p.architecture.slice(0, 6).map((a) => (
          <li key={a.label} className={s.box}>
            <span className={s.boxLabel}>{a.label}</span>
          </li>
        ))}
      </ol>
      <p className={s.stack}>
        <span className={s.head}>built with</span> {p.stack.slice(0, 6).join(" · ")}
      </p>
      <p className={s.head}>the idea</p>
      <p className={s.note}>{firstSentence(p.intro)}</p>
    </section>
  );
}
function RightPage({ p }: { p: Project }) {
  return (
    <section className={s.right} aria-label={`${p.name}: notes`}>
      {p.challenges[0] && (
        <>
          <p className={s.head}>the hard part</p>
          <p className={s.noteTitle}>{p.challenges[0].title}</p>
          <p className={s.note}>{firstSentence(p.challenges[0].body)}</p>
        </>
      )}
      {p.takeaways.length > 0 && (
        <>
          <p className={s.head}>what it taught me</p>
          <ul className={s.learned}>
            {p.takeaways.slice(0, 2).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

type Turn = { dir: 1 | -1; to: number; single: boolean };

export const Notebook = forwardRef<NotebookHandle, { order: string[] }>(function Notebook({ order }, ref) {
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const list = order.map((id) => projects.find((p) => p.slug === id)).filter((p): p is Project => !!p);

  useImperativeHandle(ref, () => ({
    open(from) {
      opener.current = from ?? null;
      window.clearTimeout(timer.current);
      setTurn(null);
      setPage(0);
      dlg.current?.showModal();
      paper(0.6);
    },
  }));

  const close = useCallback(() => dlg.current?.close(), []);

  const go = useCallback(
    (dir: 1 | -1) => {
      const to = page + dir;
      if (to < 0 || to >= list.length || turn) return;
      paper(0.75);
      if (calm()) {
        setPage(to);
        return;
      }
      setTurn({ dir, to, single: narrow() });
      timer.current = window.setTimeout(() => {
        setPage(to);
        setTurn(null);
      }, TURN_MS);
    },
    [page, list.length, turn],
  );

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => opener.current?.focus();
    const onClick = (e: MouseEvent) => {
      if (e.target === d) close();
    };
    d.addEventListener("close", onClose);
    d.addEventListener("click", onClick);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("click", onClick);
      window.clearTimeout(timer.current);
    };
  }, [close]);

  const cur = list[page];
  const nxt = turn ? list[turn.to] : null;
  // what lies flat while a page turns: forwards, the next right page is already underneath the
  // turning one; backwards, the previous left page is. On a phone (one page) the whole next page is.
  const flatLeft = turn && turn.dir === -1 && !turn.single ? nxt : cur;
  const flatRight = turn && turn.dir === 1 && !turn.single ? nxt : cur;
  const shown = turn?.single ? nxt : null;
  return (
    <dialog ref={dlg} className={s.dialog} aria-labelledby="nb-title" data-notebook onKeyDown={(e) => (e.key === "ArrowRight" ? go(1) : e.key === "ArrowLeft" ? go(-1) : null)}>
      <div className={s.book}>
        <h2 id="nb-title" className={s.srOnly}>
          The inventor&apos;s notebook
        </h2>
        {cur && (
          <div className={s.spread} data-page={(turn ? list[turn.to] : cur).slug} data-turning={turn ? (turn.dir === 1 ? "next" : "back") : undefined}>
            <div className={s.flat}>
              {shown ? (
                <>
                  <LeftPage p={shown} n={turn!.to} />
                  <RightPage p={shown} />
                </>
              ) : (
                <>
                  <div className={s.half} data-side="left">
                    {flatLeft && <LeftPage p={flatLeft} n={turn && turn.dir === -1 ? turn.to : page} />}
                    {turn && turn.dir === -1 && <span className={s.cast} aria-hidden="true" />}
                  </div>
                  <div className={s.half} data-side="right">
                    {flatRight && <RightPage p={flatRight} />}
                    {turn && turn.dir === 1 && <span className={s.cast} aria-hidden="true" />}
                  </div>
                </>
              )}
            </div>
            {turn && nxt && (
              <div className={s.leaf} data-dir={turn.dir === 1 ? "next" : "back"} data-single={turn.single ? "" : undefined} aria-hidden="true">
                <div className={s.face} data-face="front">
                  {turn.single ? (
                    <>
                      <LeftPage p={cur} n={page} />
                      <RightPage p={cur} />
                    </>
                  ) : turn.dir === 1 ? (
                    <RightPage p={cur} />
                  ) : (
                    <LeftPage p={cur} n={page} />
                  )}
                  <span className={s.fold} />
                </div>
                <div className={s.face} data-face="back">
                  {!turn.single && (turn.dir === 1 ? <LeftPage p={nxt} n={turn.to} /> : <RightPage p={nxt} />)}
                  <span className={s.fold} />
                </div>
              </div>
            )}
          </div>
        )}
        <div className={s.bar}>
          <button type="button" className={s.turn} onClick={() => go(-1)} disabled={page === 0} data-nb-back>
            ← Turn back
          </button>
          <span className={s.count} aria-live="polite">
            page {(turn ? turn.to : page) + 1} of {list.length}
          </span>
          <button type="button" className={s.turn} onClick={() => go(1)} disabled={page === list.length - 1} data-nb-next>
            Turn the page →
          </button>
        </div>
        <button type="button" className={s.close} onClick={close} data-nb-close aria-label="Close the notebook and return to the studio">
          Close ×
        </button>
      </div>
    </dialog>
  );
});
