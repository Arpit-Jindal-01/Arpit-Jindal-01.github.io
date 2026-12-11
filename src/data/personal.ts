// Personal facts for the About, Journey, Toolbox, Achievements and Contact rooms.
// Sources: Arpit's résumé (Nov 2026), the profile audit (~/VS Code/Portfolio/docs/00-profile-audit.md)
// and the project repositories, plus decisions Arpit confirmed for this concept
// (APJ, LinkedIn /in/arpit-jindal-dev/, SIGMOYD title, CGPA 8.7, VS Code yes, Operating Systems no).
// Nothing here is invented. Where Arpit has not written something yet, `todo` marks it.

/** The one line that says what Arpit does: the intro sheet, the About room and every page's description. */
export const POSITIONING = "Full-stack developer who ships real products: SaaS, offline desktop systems and on-chain apps.";

export const profile = {
  name: "Arpit Jindal",
  location: "Raipur, India",
  intro:
    "Full-stack developer and second-year CSE student at IIIT Naya Raipur. I build products end to end, from the data model to the last pixel. So far that includes a multi-tenant SaaS, a campus app and an offline desktop system for a client restaurant.",
  email: "jindalarpit0228@gmail.com",
  resume: "/Arpit-Jindal-Resume.pdf",
  portrait: { src: "/about/portrait.jpg", w: 768, h: 768, alt: "Portrait of Arpit Jindal, smiling, wearing glasses and a black blazer." },
  links: {
    github: "https://github.com/Arpit-Jindal-01",
    linkedin: "https://www.linkedin.com/in/arpit-jindal-dev/",
  },
} as const;

export const education = {
  degree: "B.Tech, Computer Science & Engineering",
  school: "IIIT Naya Raipur",
  years: "2025 – 2029",
  cgpa: "8.7 / 10",
  fundamentals: ["Data structures and algorithms", "Object-oriented programming", "DBMS"],
} as const;

/** What the projects show I like building. Each line points at its evidence. */
export const building = [
  { title: "Systems that hold up", body: "Tenant isolation enforced by PostgreSQL row-level security, one order engine for every channel, and 110+ tests.", href: "/work/trackza", from: "TrackZa" },
  { title: "Things real people use", body: "A campus app with a live download page and an Android build, and an offline desktop app in daily use at a restaurant.", href: "/work/sangam", from: "Sangam · RMS" },
  { title: "Design and code together", body: "48 illustrated characters, scenes and props for a children's reading game, alongside the code.", href: "/work/wordoo", from: "Wordoo" },
] as const;

/** Areas the projects have covered (not a wish list: each has a project behind it). */
export const areas = [
  { area: "Multi-tenant web systems", from: "TrackZa" },
  { area: "Real-time apps", from: "Sangam" },
  { area: "Offline-first desktop software", from: "RMS" },
  { area: "Smart contracts and zero-knowledge", from: "TimeLock · Midnight" },
  { area: "Data dashboards", from: "PrithviNet" },
  { area: "Developer tooling", from: "Copilot CLI" },
] as const;

/** Working principles, each drawn from a documented decision in a project. Draft wording for Arpit. */
export const principles = [
  { no: "01", title: "One source of truth.", body: "Every channel goes through the same engine, so a rule is written once and obeyed everywhere.", from: "TrackZa's single order engine" },
  { no: "02", title: "Guard it where it can't be skipped.", body: "Access rules belong in the database and the server, not in hidden buttons.", from: "Row-level security in TrackZa and Sangam" },
  { no: "03", title: "Ship once, update everywhere.", body: "Prefer setups where one deploy reaches every user.", from: "Sangam's Capacitor shell" },
  { no: "04", title: "Human in the loop.", body: "Tools should explain before they act, especially for beginners.", from: "Copilot CLI for Beginners" },
] as const;

export const beyond = [
  { title: "Technical Head", body: "Money Matters Club, IIIT Naya Raipur (Sep 2026 – present): web tools and automations that replace manual club work." },
  { title: "Web Development Club", body: "Core member since Sep 2026: club projects built through Git and GitHub pull-request workflows." },
  { title: "Technovate", body: "Design team for IIIT Naya Raipur's tech fest (Mar 2026): promotional material for the fest." },
  { title: "Hack-a-Sol", body: "Sponsorship team for IIIT Naya Raipur's national hackathon (22 – 24 Nov 2026): reached out to companies and wrote sponsorship proposals." },
  { title: "Volunteer", body: "Digital India Talk, IndiaAI Impact Summit 2026: led student outreach and registrations, designed promotional material." },
] as const;

// ---------------------------------------------------------------- journey
export type Milestone = {
  id: string;
  date: string;
  year: "2025" | "2026";
  short: string;
  title: string;
  kind: "Education" | "Experience" | "Build" | "Recognition" | "Community";
  summary: string;
  role?: string;
  details: string[];
  /** Where the date comes from. */
  source: "Résumé" | "GitHub" | "Certificate" | "Arpit";
  href?: string;
};

// Chronological. Dates: "Résumé" = stated on the résumé; "GitHub" = the repository's creation month;
// "Certificate" = printed on the certificate Arpit supplied (public/certificates/); "Arpit" = told by Arpit (11 Dec 2026).
export const journey: Milestone[] = [
  { id: "iiitnr", date: "2025", year: "2025", short: "IIIT Naya Raipur", title: "Started B.Tech CSE at IIIT Naya Raipur", kind: "Education", summary: "Computer Science & Engineering, class of 2029.", role: "Student · CGPA 8.7 / 10", details: ["B.Tech, Computer Science & Engineering, 2025 – 2029."], source: "Résumé", href: "/about" },
  { id: "sigmoyd", date: "Oct – Dec 2025", year: "2025", short: "SIGMOYD", title: "Internship at SIGMOYD", kind: "Experience", summary: "Three months at an AI workflow-automation company.", role: "Product, Content & Design Intern", details: ["Wrote product communication and marketing content based on audience research.", "Designed branding and promotional material for product launches and campaigns."], source: "Résumé" },
  { id: "timelock", date: "Nov 2025", year: "2025", short: "TimeLock", title: "TimeLock Predictions", kind: "Build", summary: "A Rust smart contract on Stellar Soroban with time-locked answers.", role: "Sole contributor", details: ["Create, stake, resolve, claim and treasury functions.", "10 passing unit tests; deployed to testnet."], source: "GitHub", href: "/work/timelock" },
  { id: "jigyasa", date: "16 – 18 Jan 2026", year: "2026", short: "Jigyasa, IIM Indore", title: "Jigyasa Business Quiz · Iris'26, IIM Indore", kind: "Recognition", summary: "The quizzing event at Iris'26, IIM Indore.", role: "Top 8 of 500+ teams", details: ["Placed in the top 8 of more than 500 teams (résumé).", "Certificate of participation from Iris'26."], source: "Certificate", href: "/achievements" },
  { id: "indiaai", date: "29 Jan 2026", year: "2026", short: "IndiaAI Summit talk", title: "Digital India Talk Show · IndiaAI Impact Summit 2026", kind: "Community", summary: "A Digital India talk show on the IndiaAI Impact Summit 2026, at IIIT Naya Raipur, organised by NeGD (Ministry of Electronics and IT).", role: "Volunteer", details: ["Led student outreach and registrations.", "Designed promotional material."], source: "Certificate", href: "/achievements" },
  { id: "midnight", date: "Feb 2026", year: "2026", short: "Midnight", title: "Midnight NFT Auction", kind: "Build", summary: "Sealed-bid auctions modelled with zero-knowledge Compact contracts.", role: "Sole contributor", details: ["Compact contracts for the full auction lifecycle.", "React prototype with wallet simulation and history."], source: "GitHub", href: "/work/midnight-nft-auction" },
  { id: "prithvinet", date: "Mar 2026", year: "2026", short: "PrithviNet", title: "PrithviNet", kind: "Build", summary: "Role-based environmental monitoring and citizen reporting.", role: "Main contributor (20 of 23 commits)", details: ["Dashboards for four roles.", "Map-based regional view and routed citizen reports."], source: "GitHub", href: "/work/prithvinet" },
  { id: "technovate", date: "Mar 2026", year: "2026", short: "Technovate", title: "Technovate · IIIT Naya Raipur's tech fest", kind: "Community", summary: "The annual technical fest of IIIT Naya Raipur.", role: "Design team", details: ["Designed promotional material for the fest."], source: "Arpit" },
  { id: "sangam", date: "Apr 2026", year: "2026", short: "Sangam", title: "Sangam", kind: "Build", summary: "A campus super-app for verified IIIT Naya Raipur students.", role: "Solo: web, API and Android shell", details: ["React app, Express + Socket.IO API, Supabase, Capacitor Android shell.", "Sign-in limited to @iiitnr.edu.in addresses."], source: "GitHub", href: "/work/sangam" },
  { id: "clubs", date: "Sep 2026", year: "2026", short: "Clubs", title: "Money Matters Club and Web Development Club", kind: "Experience", summary: "Leading the Money Matters Club's technical work; a core member of the Web Development Club.", role: "Technical Head · Core member", details: ["Web tools and automations that replace manual club workflows.", "Club projects through Git and GitHub pull-request workflows."], source: "Résumé" },
  { id: "hackbios", date: "9 – 10 Oct 2026", year: "2026", short: "HackBIOS 2K26", title: "HackBIOS 3.0 (2K26)", kind: "Recognition", summary: "National hackathon at Shri Shankaracharya Technical Campus, Bhilai, with 200+ registered teams.", role: "Team Kavach · 4th of 80 finalist teams", details: ["200+ teams registered; 80 reached the finals (résumé).", "Certificate of appreciation for taking part."], source: "Certificate", href: "/achievements" },
  { id: "wordoo", date: "Oct 2026", year: "2026", short: "Wordoo", title: "Wordoo", kind: "Build", summary: "A reading adventure for children with dyslexia, built in a team of three.", role: "Illustration and documentation", details: ["Drew the visual world: 48 characters, scenes and props.", "Wrote the storybook-style documentation."], source: "GitHub", href: "/work/wordoo" },
  { id: "trackza", date: "Nov 2026", year: "2026", short: "TrackZa", title: "TrackZa", kind: "Build", summary: "Multi-tenant SaaS that turns aggregator emails into live restaurant orders.", role: "Builder", details: ["Milestones M0–M5 shipped.", "110+ Vitest tests; live demo on Vercel."], source: "GitHub", href: "/work/trackza" },
  { id: "rms", date: "13 Nov 2026", year: "2026", short: "RMS", title: "RMS goes into daily use", kind: "Build", summary: "An offline restaurant management system, installed at a client restaurant.", role: "Software Developer for Food Costa, my first client", details: ["Built from 1 to 13 November 2026; in daily use since 13 November.", "Purchases, attendance and payroll on the restaurant's own laptop, packaged as a no-install Windows zip."], source: "Certificate", href: "/work/rms" },
  { id: "hackasol", date: "22 – 24 Nov 2026", year: "2026", short: "Hack-a-Sol", title: "Hack-a-Sol · IIIT Naya Raipur's national hackathon", kind: "Community", summary: "IIIT Naya Raipur's flagship national-level hackathon.", role: "Sponsorship team", details: ["Reached out to companies and wrote sponsorship proposals."], source: "Arpit" },
];

// ---------------------------------------------------------------- journey: the hanging tags
/** Roles in clubs, fests and teams, as tags on a string at the top of the Journey room. Every
 *  line comes from the résumé, a certificate or Arpit himself (the same facts as the road below). */
export type RoleTag = { id: string; name: string; role: string; when: string; body: string };
export const roleTags: RoleTag[] = [
  { id: "money", name: "Money Matters Club", role: "Technical Head", when: "Sep 2026 – now", body: "Web tools and automations that replace manual club work." },
  { id: "webdev", name: "Web Dev Club", role: "Core member", when: "Sep 2026 – now", body: "Club projects built through Git and GitHub pull-request workflows." },
  { id: "technovate", name: "Technovate", role: "Design team", when: "Mar 2026", body: "Promotional material for IIIT Naya Raipur's tech fest." },
  { id: "hackasol", name: "Hack-a-Sol", role: "Sponsorship team", when: "22 – 24 Nov 2026", body: "Reached out to companies and wrote sponsorship proposals for IIIT Naya Raipur's national hackathon." },
  { id: "sigmoyd", name: "SIGMOYD", role: "Product, Content & Design Intern", when: "Oct – Dec 2025", body: "Product writing, branding and launch material at an AI workflow-automation company." },
  { id: "indiaai", name: "IndiaAI Summit", role: "Volunteer", when: "29 Jan 2026", body: "Led student outreach and registrations and designed promotional material for the Digital India talk show." },
];

// ---------------------------------------------------------------- toolbox
export type Tool = { name: string; where: string };
export type Drawer = { id: string; label: string; note: string; tools: Tool[] };

/** No ratings or percentages: every label says where it was used. */
export const drawers: Drawer[] = [
  {
    id: "languages",
    label: "Languages",
    note: "what I write",
    tools: [
      { name: "TypeScript", where: "TrackZa, Sangam, RMS and PrithviNet." },
      { name: "JavaScript", where: "TimeLock's web front end, with Chart.js." },
      { name: "Python", where: "PrithviNet's backend and the eSim Tool Manager." },
      { name: "SQL", where: "TrackZa's 27 SQL migrations." },
      { name: "Rust", where: "TimeLock's Soroban contract, with 10 passing unit tests." },
      { name: "C · C++", where: "On my résumé. No project on this site uses them yet." },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    note: "what you see",
    tools: [
      { name: "React", where: "TrackZa, Sangam, RMS, PrithviNet and Midnight." },
      { name: "Next.js", where: "TrackZa (Next.js 16), and this portfolio." },
      { name: "Tailwind CSS", where: "Sangam, RMS and PrithviNet." },
      { name: "Vite", where: "Sangam, RMS, PrithviNet and Midnight." },
      { name: "HTML · CSS", where: "TimeLock's front end; this site is plain CSS modules." },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    note: "what runs it",
    tools: [
      { name: "Node.js · Express", where: "Sangam's API and RMS's local server." },
      { name: "Socket.IO", where: "Sangam's real-time chat." },
      { name: "FastAPI", where: "PrithviNet's Python backend." },
      { name: "IMAP / email parsing", where: "TrackZa reads aggregator order emails over IMAP." },
      { name: "REST APIs", where: "The interface of every backend here." },
    ],
  },
  {
    id: "data",
    label: "Databases",
    note: "where it's kept",
    tools: [
      { name: "PostgreSQL", where: "TrackZa: tenant isolation with row-level security." },
      { name: "Supabase", where: "Hosted Postgres for TrackZa and Sangam." },
      { name: "Drizzle ORM", where: "TrackZa's schema and migrations." },
      { name: "SQLite", where: "RMS keeps everything offline in SQLite." },
      { name: "MongoDB", where: "On my résumé. Not used by the projects shown here." },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    note: "on the bench",
    tools: [
      { name: "Git · GitHub", where: "Every project; pull-request workflows in the Web Development Club." },
      { name: "VS Code", where: "My editor." },
      { name: "Vitest", where: "110+ tests guarding TrackZa." },
      { name: "Vercel", where: "TrackZa's live demo." },
      { name: "Capacitor", where: "Wraps Sangam as an Android app." },
      { name: "Zod", where: "On my résumé." },
    ],
  },
  {
    id: "web3",
    label: "Web3",
    note: "on-chain",
    tools: [
      { name: "Soroban", where: "TimeLock's smart contract, on Stellar testnet." },
      { name: "Stellar SDK · Freighter", where: "TimeLock's wallet connection." },
      { name: "Midnight Compact", where: "The zero-knowledge contracts in Midnight NFT Auction." },
    ],
  },
  {
    id: "cs",
    label: "CS fundamentals",
    note: "the theory",
    tools: [
      { name: "Data structures & algorithms", where: "CS fundamentals on my résumé." },
      { name: "Object-oriented programming", where: "CS fundamentals on my résumé." },
      { name: "DBMS", where: "CS fundamentals on my résumé; put to work in TrackZa's schema." },
    ],
  },
  {
    id: "design",
    label: "Design",
    note: "the other hand",
    tools: [
      { name: "Illustration", where: "48 characters, scenes and props for Wordoo." },
      { name: "Branding & launch material", where: "Product launches and campaigns at SIGMOYD; promotional material for Technovate, IIIT Naya Raipur's tech fest." },
      { name: "Product writing", where: "Product communication and marketing content at SIGMOYD." },
    ],
  },
];

// ---------------------------------------------------------------- achievements
export type Certificate = { src: string; w: number; h: number; alt: string; note: string };
export type Achievement = {
  id: string;
  title: string;
  event: string;
  detail: string;
  /** The pencil emblem pinned to the frame. */
  art: "client" | "medal" | "bounty" | "quiz" | "badge";
  date?: string;
  cert: Certificate;
  href?: { label: string; to: string };
  /** The huge words on its stage, the line under them, and the stamp that lands on the certificate. */
  big: string;
  sub: string;
  stamp: string;
  stats?: { n: number; prefix?: string; suffix?: string; label: string }[];
};

// In the order they happened: the ceremony ends with the first client.
// Titles and ranks come from the résumé; dates, places and organisers from the certificates.
// Where a certificate shows less than the résumé (e.g. participation, not the rank), `note` says so.
export const achievements: Achievement[] = [
  {
    id: "jigyasa",
    title: "Top 8 of 500+ teams",
    event: "Jigyasa Business Quiz · Iris'26, IIM Indore",
    detail: "The quizzing event at Iris'26, IIM Indore, where I placed in the top 8 of more than 500 teams.",
    art: "quiz",
    date: "16 – 18 Jan 2026",
    cert: { src: "/certificates/jigyasa.webp", w: 1536, h: 1079, alt: "Iris'26 certificate of participation for Arpit Jindal in Jigyasa, the quizzing event, 16–18 January 2026.", note: "Certificate of participation. The top-8 placing is from my résumé." },
    big: "Top 8",
    sub: "out of more than 500 teams at IIM Indore.",
    stamp: "Quizzed!",
    stats: [{ n: 500, suffix: "+", label: "teams" }, { n: 8, prefix: "Top ", label: "our placing" }],
  },
  {
    id: "indiaai",
    title: "Volunteer",
    event: "Digital India Talk Show · IndiaAI Impact Summit 2026",
    detail: "Led student outreach and registrations and designed promotional material for the talk show at IIIT Naya Raipur, organised by the National e-Governance Division (NeGD), Ministry of Electronics and IT.",
    art: "badge",
    date: "29 Jan 2026",
    cert: { src: "/certificates/indiaai.webp", w: 932, h: 652, alt: "Certificate of appreciation for Arpit Jindal's participation in the Digital India Talk Show on the IndiaAI Impact Summit 2026, 29 January 2026, IIIT Naya Raipur.", note: "Certificate of appreciation for participation." },
    big: "Volunteer",
    sub: "at the IndiaAI Impact Summit 2026 talk show.",
    stamp: "Thank you",
  },
  {
    id: "risein",
    title: "Technical bounty winner",
    event: "Rise In Bootcamp",
    detail: "Won a technical bounty at a Rise In bootcamp for a working solution to a real-world problem statement. The certificate shown is my graduation from the INTO the MIDNIGHT Bootcamp at IIIT Raipur, run by Rise In with Midnight.",
    art: "bounty",
    date: "8 Feb 2026",
    cert: { src: "/certificates/risein.webp", w: 1640, h: 1176, alt: "Rise In verified graduation certificate: Arpit Jindal graduated from the INTO the MIDNIGHT Bootcamp at IIIT Raipur, issued 8 February 2026.", note: "Verified graduation certificate from Rise In, issued 8 February 2026. The bounty itself is from my résumé." },
    big: "Bounty",
    sub: "won for a working solution to a real-world problem.",
    stamp: "Won",
  },
  {
    id: "hackbios",
    title: "4th of 80 finalist teams",
    event: "HackBIOS 3.0 (2K26) · SSTC Bhilai",
    detail: "A national hackathon with 200+ registered teams, held at Shri Shankaracharya Technical Campus and Shri Shankaracharya Professional University, Bhilai. My team, Kavach, finished 4th of the 80 finalist teams.",
    art: "medal",
    date: "9 – 10 Oct 2026",
    cert: { src: "/certificates/hackbios.webp", w: 1280, h: 890, alt: "HackBIOS 3.0 certificate of appreciation presented to Arpit Jindal of team Kavach, 9–10 October 2026.", note: "Certificate of appreciation for taking part. It does not state the rank; the 4th-place finish is from my résumé." },
    big: "4th",
    sub: "of 80 finalist teams, with team Kavach.",
    stamp: "Finalist",
    stats: [{ n: 200, suffix: "+", label: "teams registered" }, { n: 80, label: "finalist teams" }, { n: 4, suffix: "th", label: "our finish" }],
  },
  {
    id: "foodcosta",
    title: "Food Costa",
    event: "Software Developer · Food Costa, Gangapur City, Rajasthan",
    detail: "Designed and built an offline-first restaurant management system (RMS on this site) between 1 and 13 November 2026: inventory and purchases, expenses, staff and attendance, salary and payroll, reports, backup and restore. Delivered to the restaurant and in daily use since 13 November 2026.",
    art: "client",
    date: "1 – 13 Nov 2026",
    cert: { src: "/certificates/foodcosta.webp", w: 1085, h: 1536, alt: "Work completion certificate from Food Costa, dated 15 November 2026, confirming Arpit Jindal built the Food Costa Restaurant Management System as Software Developer.", note: "Work completion certificate, 15 November 2026, signed by the owner. The mobile number on the stamp is blurred." },
    href: { label: "See RMS, the system I built", to: "/work/rms" },
    big: "First client",
    sub: "A system in daily use since 13 November 2026.",
    stamp: "Delivered",
    stats: [{ n: 13, label: "days to build it" }, { n: 5, label: "areas: stock, expenses, staff, payroll, reports" }],
  },
];
