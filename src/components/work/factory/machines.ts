/**
 * The Invention Factory's installations. Every machine stands for one real project in
 * `data/projects.ts`; the machine names are interface copy (a metaphor), not claims.
 * `bay` is where the machine stands in the 1600×900 hall drawing (its footprint on the
 * floor, used for the label and the hit area); `pipe` is the drive pipe from the engine.
 */
import type { Pt } from "@/components/corridor/sketch";

export type MachineId = "language" | "connection" | "command" | "earth" | "time" | "orders" | "ledger" | "ballot";

export type Machine = {
  id: MachineId;
  letter: string;
  name: string;
  slug: string;
  /** Five big installations, or three small prototypes on the workbench. */
  kind: "installation" | "bench";
  /** Hit area in scene units: x, y, w, h. */
  bay: { x: number; y: number; w: number; h: number };
  /** Where the label sits (scene units, top-left). */
  label: Pt;
};

export const MACHINES: Machine[] = [
  { id: "language", letter: "A", name: "The Language Machine", slug: "wordoo", kind: "installation", bay: { x: 190, y: 470, w: 250, h: 300 }, label: [196, 778] },
  { id: "connection", letter: "B", name: "The Connection Machine", slug: "sangam", kind: "installation", bay: { x: 452, y: 432, w: 196, h: 178 }, label: [452, 616] },
  { id: "command", letter: "C", name: "The Command Machine", slug: "copilot-cli", kind: "installation", bay: { x: 520, y: 640, w: 200, h: 128 }, label: [528, 852] },
  { id: "earth", letter: "D", name: "The Earth Machine", slug: "prithvinet", kind: "installation", bay: { x: 1086, y: 400, w: 172, h: 212 }, label: [1122, 618] },
  { id: "time", letter: "E", name: "The Time Machine", slug: "timelock", kind: "installation", bay: { x: 1284, y: 250, w: 190, h: 500 }, label: [1284, 758] },
  { id: "orders", letter: "F", name: "The Order Board", slug: "trackza", kind: "bench", bay: { x: 724, y: 700, w: 124, h: 96 }, label: [752, 852] },
  { id: "ledger", letter: "G", name: "The Back-Office Box", slug: "rms", kind: "bench", bay: { x: 850, y: 712, w: 88, h: 84 }, label: [852, 876] },
  { id: "ballot", letter: "H", name: "The Sealed Ballot Box", slug: "midnight-nft-auction", kind: "bench", bay: { x: 948, y: 712, w: 74, h: 84 }, label: [944, 852] },
];
