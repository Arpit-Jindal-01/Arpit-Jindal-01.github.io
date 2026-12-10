import type { ComponentType } from "react";
import type { Pt } from "@/components/corridor/sketch";
import type { MachineId } from "../machines";
import { BALLOT, BallotMachine, LEDGER, LedgerMachine, ORDERS, OrdersMachine } from "./BenchMachines";
import { COMMAND, CommandMachine } from "./CommandMachine";
import { CONNECTION, ConnectionMachine } from "./ConnectionMachine";
import { EARTH, EarthMachine } from "./EarthMachine";
import { LANGUAGE, LanguageMachine } from "./LanguageMachine";
import type { ArtProps, Note } from "./kit";
import { TIME_NOTES, TimeMachine } from "./TimeMachine";
import { TM } from "./time-art";

export type Meta = {
  /** The machine's centre, for the camera. */
  focus: Pt;
  /** Roughly how tall it is, in scene units: the camera walks up until it fills the window. */
  size: number;
  /** Where it stands (y), for the phone station's floor line. */
  floor: number;
  /** Its own frame, for the phone station. */
  crop: { x: number; y: number; w: number; h: number };
  /** Handwritten callouts (verified project facts only). */
  notes: Note[];
};

export const REGISTRY: Record<MachineId, { Art: ComponentType<ArtProps>; meta: Meta }> = {
  language: { Art: LanguageMachine, meta: LANGUAGE },
  connection: { Art: ConnectionMachine, meta: CONNECTION },
  command: { Art: CommandMachine, meta: COMMAND },
  earth: { Art: EarthMachine, meta: EARTH },
  time: { Art: TimeMachine, meta: { focus: [TM.x + TM.w / 2, 470], size: 520, floor: TM.floor, crop: TM.crop, notes: TIME_NOTES } },
  orders: { Art: OrdersMachine, meta: ORDERS },
  ledger: { Art: LedgerMachine, meta: LEDGER },
  ballot: { Art: BallotMachine, meta: BALLOT },
};
