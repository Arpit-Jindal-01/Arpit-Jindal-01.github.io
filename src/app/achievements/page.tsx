import { pageMeta } from "@/data/seo";
import { TrophyCabinet } from "@/components/rooms/achievements/TrophyCabinet";
import { RoomShell } from "@/components/rooms/RoomShell";
import { rooms } from "@/data/rooms";
import styles from "@/components/rooms/room.module.css";

const room = rooms.find((r) => r.slug === "achievements")!;

export const metadata = pageMeta({
  title: "Achievements — Arpit Jindal",
  description: "Food Costa, Arpit's first client, plus HackBIOS 2K26 (4th of 80 finalist teams), Jigyasa Business Quiz at IIM Indore (top 8 of 500+), the Risein Bootcamp bounty and IndiaAI Impact Summit 2026 volunteering.",
  path: "/achievements",
});

export default function Page() {
  return (
    <RoomShell room={room} intro={<p className={styles.lede}>My trophy cabinet. Five wins so far, each with its certificate, and my first client on the top shelf.</p>}>
      <TrophyCabinet />
    </RoomShell>
  );
}
