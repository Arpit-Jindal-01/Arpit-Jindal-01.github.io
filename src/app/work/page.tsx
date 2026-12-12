import { pageMeta } from "@/data/seo";
import { RoomShell } from "@/components/rooms/RoomShell";
import { ProjectWall } from "@/components/work/wall/ProjectWall";
import { rooms } from "@/data/rooms";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "work")!;

export const metadata = pageMeta({
  title: "Work — Arpit Jindal",
  description: "The project wall: projects by Arpit Jindal, framed around his desk: Wordoo, Sangam, Copilot CLI for Beginners, PrithviNet, TimeLock Predictions, TrackZa, RMS and Midnight NFT Auction.",
  path: "/work",
});

export default function Page() {
  return (
    <RoomShell room={room} intro={<p className={styles.lede}>Everything I have built hangs on this wall. Choose a frame, and I will put it on my screen.</p>}>
      <ProjectWall />
    </RoomShell>
  );
}
