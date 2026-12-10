# Phase 5: the remaining machines (waiting for approval)

All eight machines now stand in the hall, built on the Time Machine's pattern: hover or focus to wake one alone (colour, motion, handwritten notes); click to inspect (the camera walks up, the rest fades, the machine opens, the notebook sheet unfolds, the case study turns in); Back returns to the machine; on phones each machine has its own station.

| | Machine | Project | Drawn as | Awake | Open (inspect) |
|---|---|---|---|---|---|
| A | The Language Machine | Wordoo | open book on a lectern, letter hopper | R E A D tiles drop onto the page; Hindi letters drift | the plan: screening → games → report |
| B | The Connection Machine | Sangam | a little campus on a table, masts and threads | signals run along the threads, masts glow, people bob | React app · Express + Socket.IO · Supabase |
| C | The Command Machine | Copilot CLI for Beginners | teleprinter with a plain-English sheet | prints `find . -maxdepth 1 -type d \| wc -l` on tape; magnifier reads it; RUN blinks | the four workflow steps |
| D | The Earth Machine | PrithviNet | globe, satellite, house → tube → officer's desk | globe turns, satellite circles, a report runs down the tube | the four roles |
| F | The Order Board | TrackZa | pinned order tickets, an email envelope | an order leaves the envelope and joins the board | "one order, every screen" |
| G | The Back-Office Box | RMS | small laptop with a ledger | cursor blinks | "works offline" |
| H | The Sealed Ballot Box | Midnight NFT Auction | padlocked box with a slot | sealed bids drop in | "bids stay sealed" |

Every note comes from `data/projects.ts` (no invented numbers, users or status). The buildings in B are an illustration, not a map of the campus; D shows no readings, because PrithviNet's values are prototype data.

Code: `factory/machines/{kit,registry,LanguageMachine,ConnectionMachine,CommandMachine,EarthMachine,BenchMachines}.tsx`; Factory.tsx now drives every machine from the registry (camera size per machine, notes, phone stations); while inspecting, the other machines fade to 16 %. Bench bays were enlarged to cover the devices.

Note: while the lever runs, every machine is awake. Phase 7 will turn that into the full ACTIVATE ALL sequence.

QA: work 81/81 (15 new), matrix 156/156, rooms 128/128, doors 24/24. tsc is clean for the Work files (the one tsc error is in `_snapshots/about-study`, which belongs to another session). Reduced motion: 0 running machine animations. No console errors.
Known nit: at 1024 px the Connection Machine's notes sit over the left wall's pinned scraps, which is busy but readable.
