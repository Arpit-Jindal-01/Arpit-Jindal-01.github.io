import { pageMeta } from "@/data/seo";
import { Road } from "@/components/rooms/journey/Road";
import { Tags } from "@/components/rooms/journey/Tags";
import { RoomShell } from "@/components/rooms/RoomShell";
import { rooms } from "@/data/rooms";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "journey")!;

export const metadata = pageMeta({
  title: "Journey — Arpit Jindal",
  description: "Arpit Jindal's path so far: IIIT Naya Raipur, the SIGMOYD internship, the clubs and fests, HackBIOS 2K26 and every project, step by step.",
  path: "/journey",
});

export default function Page() {
  return (
    <RoomShell room={room} intro={<p className={styles.lede}>Fifteen stops so far, from the first day at IIIT Naya Raipur to a first client and a national hackathon. The tags first, then scroll down and the pencil draws the road as you go.</p>}>
      <Tags />
      <Road />
    </RoomShell>
  );
}
