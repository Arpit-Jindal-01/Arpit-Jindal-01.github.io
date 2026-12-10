import type { Room } from "@/data/rooms";
import { RoomArrival } from "./RoomArrival";
import styles from "./room.module.css";

/** Frame for every room: the arrival hand-off, then the room's heading and contents. */
export function RoomShell({ room, intro, children }: { room: Room; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className={styles.room}>
      <RoomArrival slug={room.slug} />
      <p className={styles.kicker}>Room · {room.side} wall</p>
      <h1 className={styles.title}>{room.label[0] + room.label.slice(1).toLowerCase()}</h1>
      <p className={styles.note}>{room.note}</p>
      {intro}
      {children}
    </main>
  );
}
