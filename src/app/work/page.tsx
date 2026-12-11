import { pageMeta } from "@/data/seo";
import { RoomShell } from "@/components/rooms/RoomShell";
import { Studio } from "@/components/work/studio/Studio";
import { rooms } from "@/data/rooms";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "work")!;

export const metadata = pageMeta({
  title: "Work — Arpit Jindal",
  description: "The inventor's studio: projects by Arpit Jindal, filed in a blueprint archive: Wordoo, Sangam, Copilot CLI for Beginners, PrithviNet, TimeLock Predictions, TrackZa, RMS and Midnight NFT Auction.",
  path: "/work",
});

export default function Page() {
  return (
    <RoomShell
      room={room}
      intro={<p className={styles.lede}>Welcome to the studio. Every project is filed as a blueprint in the cabinet. Open a drawer to see what I built.</p>}
    >
      <Studio />
    </RoomShell>
  );
}
