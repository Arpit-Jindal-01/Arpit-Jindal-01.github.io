import Image from "next/image";
import type { ArtKind, Shot } from "@/data/projects";
import { SketchBorder } from "./Sketch";
import { ProjectArt } from "./ProjectArt";
import styles from "./frame.module.css";

type Props = {
  seed: string;
  shot: Shot | null;
  art?: ArtKind;
  /** CSS aspect ratio of the mat, e.g. "16 / 10". Omit to fill the parent's height. */
  ratio?: string;
  sizes: string;
  preload?: boolean;
  decorative?: boolean;
  /** Screens that play inside the mat while the picture is "live" (hovered, focused, or centred on a phone). */
  live?: Shot[];
};

/** A picture in a paper mat with a pencil-drawn frame. */
export function Frame({ seed, shot, art, ratio, sizes, preload, decorative, live }: Props) {
  return (
    <div className={styles.frame} style={ratio ? { aspectRatio: ratio } : { height: "100%" }}>
      <div className={styles.mat} style={shot?.bg ? { background: shot.bg } : undefined}>
        {shot ? (
          <Image
            src={shot.src}
            alt={decorative ? "" : shot.alt}
            width={shot.w}
            height={shot.h}
            sizes={sizes}
            preload={preload}
            loading={preload ? "eager" : undefined}
            className={styles.img}
            style={
              shot.fit === "contain"
                ? // never upscale a letterboxed image past its real size
                  { objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }
                : { objectFit: "cover" }
            }
          />
        ) : art ? (
          <>
            <ProjectArt kind={art} />
            <span className={styles.artLabel}>pencil sketch · no screenshots published</span>
          </>
        ) : null}
        {live && live.length > 0 && (
          <div className={styles.live} data-live-screens aria-hidden="true">
            {live.map((s) => (
              <Image
                key={s.src}
                src={s.src}
                alt=""
                width={s.w}
                height={s.h}
                sizes={sizes}
                loading="lazy"
                className={styles.liveImg}
                style={{ objectFit: s.h > s.w * 1.05 || s.fit === "contain" ? "contain" : "cover", background: s.bg }}
              />
            ))}
            <span className={styles.liveCount} data-live-count />
          </div>
        )}
      </div>
      <SketchBorder seed={seed} className={styles.border} />
    </div>
  );
}
