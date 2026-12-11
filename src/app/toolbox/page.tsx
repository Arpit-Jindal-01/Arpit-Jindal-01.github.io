import { pageMeta } from "@/data/seo";
import { Workshop } from "@/components/rooms/toolbox/Workshop";
import { RoomShell } from "@/components/rooms/RoomShell";
import { rooms } from "@/data/rooms";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "toolbox")!;

export const metadata = pageMeta({
  title: "Toolbox — Arpit Jindal",
  description: "The languages, frameworks, databases and tools Arpit Jindal builds with, and the project each one was used in.",
  path: "/toolbox",
});

export default function Page() {
  return (
    <RoomShell room={room} intro={<p className={styles.lede}>My workshop. Every tool I build with hangs on the pegboard. Take one down and watch me put it to work, then follow it to the project where I used it.</p>}>
      <Workshop />
    </RoomShell>
  );
}
