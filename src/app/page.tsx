import { Corridor } from "@/components/corridor/Corridor";
import { Intro } from "@/components/intro/Intro";
import { ReplayIntro } from "@/components/intro/ReplayIntro";
import { LightControl } from "@/components/light/LightControl";
import { DoodleBoard } from "@/components/doodle/DoodleBoard";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1} className={styles.page}>
        <h1 id="corridor-title" tabIndex={-1} className={styles.srOnly}>
          Arpit Jindal — choose a door
        </h1>
        <Corridor />
        <p className={styles.hint} data-chrome>
          ← pick a door →
        </p>
        <ReplayIntro />
        <LightControl />
      </main>
      <DoodleBoard />
      <Intro />
    </>
  );
}
