import { pageMeta } from "@/data/seo";
import { Remembers } from "@/components/rooms/about/Remembers";
import { RoomShell } from "@/components/rooms/RoomShell";
import { rooms } from "@/data/rooms";
import { POSITIONING } from "@/data/personal";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "about")!;

export const metadata = pageMeta({
  title: "About — Arpit Jindal",
  description: "Arpit Jindal: full-stack developer and B.Tech CSE student at IIIT Naya Raipur. What he builds, how he works and where he studies.",
  path: "/about",
});

export default function Page() {
  return (
    <RoomShell room={room} intro={<p className={styles.lede}>{POSITIONING}</p>}>
      <Remembers />
    </RoomShell>
  );
}
