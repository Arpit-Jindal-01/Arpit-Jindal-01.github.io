import type { Metadata } from "next";
import { Elevator } from "@/components/rooms/contact/Elevator";
import { RoomShell } from "@/components/rooms/RoomShell";
import { rooms } from "@/data/rooms";

const room = rooms.find((r) => r.slug === "contact")!;

export const metadata: Metadata = {
  title: "Contact — Arpit Jindal",
  description: "An impossible elevator to Arpit Jindal: email, GitHub, LinkedIn, résumé, and a letter that opens in your own email app.",
};

export default function Page() {
  return (
    <RoomShell room={room}>
      <Elevator />
    </RoomShell>
  );
}
