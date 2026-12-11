// THE ROOM THAT REMEMBERS — the About room's five chapters.
// Every fact here comes from personal.ts / projects.ts (résumé, certificates, repositories).
// Lines in Arpit's own voice are in `mine` below; the ones marked `draft` are Claude's drafts for him to edit.

import { achievements, beyond, building, education, journey, principles, profile, areas } from "./personal";

/**
 * Lines in Arpit's voice. Each `draft: true` line was written by Claude from the verified facts,
 * at Arpit's request, for him to edit or replace; it makes no new claims (no dates, ranks or stories).
 */
export type Voice = { text: string; draft?: true };

export const mine = {
  /** Ch01: how it started. */
  origin: {
    draft: true,
    text: "I like knowing how things work. The way I understand something best is to draw it out first, then build it. Code turned that habit into things people can actually use.",
  } as Voice,
  /** Ch04: what the challenges taught. */
  lessons: {
    draft: true,
    text: "Hackathons taught me to cut scope early and ship what works. Quizzing taught me to think fast and to be honest about what I don't know. And a first client taught me that software is only finished when someone uses it every day.",
  } as Voice,
  /** Ch04: the pile of unfinished ideas on the desk. */
  unfinished: {
    draft: true,
    text: "Half-built side projects and sketches I keep coming back to. Not every one will ship, and that's fine.",
  } as Voice,
  /** Ch05: what's next. */
  next: {
    draft: true,
    text: "Right now I'm going deeper into what my projects keep pointing at: systems that hold up, real-time apps and products people rely on every day. Next, I'd like to build alongside a team that ships to real users, and keep learning from people who've done it longer than I have.",
  } as Voice,
};

export type ChapterId = "beginning" | "campus" | "builder" | "challenges" | "next";

export type Chapter = {
  id: ChapterId;
  no: string;
  title: string;
  /** The handwritten line that appears on the wall. From the brief. */
  line: string;
  /** One short paragraph for the chapter page. Facts only. */
  page: string;
};

export const OPENING = ["A person is not built in a day.", "They’re built by everything that happens along the way."] as const;
export const CLOSING = "This story is still being written.";

export const chapters: Chapter[] = [
  {
    id: "beginning",
    no: "01",
    title: "The beginning",
    line: "Every journey starts with curiosity.",
    page: profile.intro,
  },
  {
    id: "campus",
    no: "02",
    title: "The campus",
    line: "Somewhere along the way, curiosity became a direction.",
    page: `${education.degree} at ${education.school}, ${education.years}.`,
  },
  {
    id: "builder",
    no: "03",
    title: "The builder",
    line: "I stopped just imagining things. I started building them.",
    page: building.map((b) => b.title).join(". ") + ".",
  },
  {
    id: "challenges",
    no: "04",
    title: "The challenges",
    line: "Not every attempt worked. Every attempt taught me something.",
    page: "Quizzes, hackathons, an internship and a first client. Each one is on the wall with what it actually was.",
  },
  {
    id: "next",
    no: "05",
    title: "What’s next",
    line: "Building now: TrackZa, RMS in daily use at Food Costa, and web tools for the Money Matters Club. Learning what it takes to keep software running for real users.",
    page: "This part of the room isn’t finished yet.",
  },
];

// Re-exported so the room only imports from here.
export { achievements, areas, beyond, building, education, journey, principles, profile };

// ---------------------------------------------------------------- things in the room
/**
 * What each object says when you look closer. Facts only from personal.ts / projects.ts
 * (résumé, certificates, repositories); `mine` lines are Arpit's drafted voice.
 */
export type ObjectNote = { title: string; note: string; href?: { label: string; to: string }; links?: { label: string; to: string }[] };

export const objectNotes: Record<string, ObjectNote> = {
  // every chapter
  shelf: {
    title: "The shelf",
    note: "It fills up as the story goes: books first, then small models of things I've built.",
    links: [
      { label: "Wordoo", to: "/work/wordoo" },
      { label: "Sangam", to: "/work/sangam" },
      { label: "RMS", to: "/work/rms" },
      { label: "PrithviNet", to: "/work/prithvinet" },
      { label: "TimeLock", to: "/work/timelock" },
    ],
    href: { label: "Everything in the Work room", to: "/work" },
  },
  // 01 the beginning
  portrait: { title: "Me, in pencil", note: "Drawn from my photo, like everything else in this room." },
  note: { title: "hi, I'm Arpit", note: "Full-stack developer and second-year CSE student at IIIT Naya Raipur." },
  sketches: { title: "Early sketches", note: mine.origin.text },
  notebook: { title: "The notebook", note: "Where an idea gets drawn out before it gets built." },
  books: { title: "The basics", note: "Data structures and algorithms, object-oriented programming and DBMS: the CS fundamentals on my résumé." },
  // 02 the campus
  campus: { title: "IIIT Naya Raipur", note: "B.Tech, Computer Science & Engineering, 2025 – 2029. CGPA 8.7 / 10." },
  milestones: { title: "The path so far", note: "2025: started B.Tech CSE. Mar 2026: design team for Technovate. Sep 2026: Technical Head of the Money Matters Club and a core member of the Web Development Club. Nov 2026: sponsorship team for Hack-a-Sol." },
  acadNotes: { title: "Class notes", note: "DSA, OOP and DBMS. DBMS got put to work in TrackZa's schema." },
  // 03 the builder
  codeWall: { title: "Web → API → database", note: "Sangam's shape: a React app, an Express and Socket.IO API, and Supabase underneath.", href: { label: "Sangam", to: "/work/sangam" } },
  laptop: { title: "What's on the screen", note: "TrackZa: a multi-tenant SaaS that turns aggregator emails into live restaurant orders, with 110+ tests.", href: { label: "TrackZa", to: "/work/trackza" } },
  protoPhone: { title: "A phone", note: "Sangam, the campus super-app for IIIT Naya Raipur, with an Android build.", href: { label: "Sangam", to: "/work/sangam" } },
  protoTill: { title: "A till", note: "RMS, an offline back office that runs on the restaurant's own laptop.", href: { label: "RMS", to: "/work/rms" } },
  protoChart: { title: "A chart", note: "PrithviNet: environmental monitoring and citizen reporting, with dashboards for four roles.", href: { label: "PrithviNet", to: "/work/prithvinet" } },
  protoChain: { title: "A chain", note: "TimeLock: a Rust smart contract on Stellar Soroban where answers stay locked until time is up.", href: { label: "TimeLock", to: "/work/timelock" } },
  protoBook: { title: "A storybook", note: "Wordoo, a reading adventure for children with dyslexia. I drew its 48 characters, scenes and props.", href: { label: "Wordoo", to: "/work/wordoo" } },
  // 04 the challenges
  certJigyasa: { title: "Jigyasa, IIM Indore", note: "Top 8 of 500+ teams at the Jigyasa Business Quiz, Iris'26, 16 – 18 Jan 2026.", href: { label: "Achievements", to: "/achievements" } },
  certIndiaai: { title: "IndiaAI Impact Summit 2026", note: "Volunteer at the Digital India talk show, 29 Jan 2026: student outreach, registrations and promotional material.", href: { label: "Achievements", to: "/achievements" } },
  certRisein: { title: "Rise In", note: "A technical bounty won at a Rise In bootcamp, for a working solution to a real-world problem.", href: { label: "Achievements", to: "/achievements" } },
  certSigmoyd: { title: "SIGMOYD", note: "Product, Content & Design Intern, Oct – Dec 2025: product writing, branding and launch material." },
  certHackbios: { title: "HackBIOS 3.0 (2K26)", note: "Team Kavach finished 4th of 80 finalist teams, out of 200+ registered, 9 – 10 Oct 2026.", href: { label: "Achievements", to: "/achievements" } },
  certFoodcosta: { title: "Food Costa, my first client", note: "An offline restaurant system built 1 – 13 Nov 2026 and in daily use since 13 November.", href: { label: "RMS", to: "/work/rms" } },
  teamNotes: { title: "Kavach", note: "The team's notes from HackBIOS 3.0." },
  medal: { title: "4th", note: "Of 80 finalist teams at HackBIOS 3.0, with team Kavach." },
  ideas: { title: "Unfinished ideas", note: mine.unfinished.text },
  // 05 what's next
  openNotebook: { title: "Blank pages", note: mine.next.text },
  stair: { title: "Steps not drawn yet", note: "This story is still being written." },
  doorOpen: { title: "The open door", note: "If you'd like to build something together, the door is open.", href: { label: "Contact", to: "/contact" } },
};
