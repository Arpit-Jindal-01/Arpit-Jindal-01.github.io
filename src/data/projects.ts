// Project case studies for the Work room.
// Content (not code or design) taken from Concept 01's reviewed project data, which was
// built from each repository's README, Arpit's résumé, the live demos and his decisions.
// Nothing here is invented. Private repositories are never linked. RMS images exclude staff
// names and salary data. Where no screenshot exists, the room shows an original pencil sketch
// that is labelled as an illustration.

export type Shot = {
  src: string;
  alt: string;
  w: number;
  h: number;
  fit?: "cover" | "contain";
  bg?: string;
  caption?: string;
};

export type ArtKind = "rms" | "prithvinet" | "timelock";

export type Project = {
  slug: string;
  index: string;
  name: string;
  fullName?: string;
  kicker: string;
  tagline: string;
  year: string;
  role: string;
  team: string;
  status: string;
  /** Layout weight in the /work gallery. */
  size: "xl" | "lg" | "md" | "tall";
  cover: Shot | null;
  art?: ArtKind;
  intro: string;
  problem: string;
  context: string;
  solution: string;
  experience: string[];
  contribution: string[];
  architecture: { label: string; detail: string }[];
  stack: string[];
  features: string[];
  shots: Shot[];
  challenges: { title: string; body: string }[];
  results: { value: string; label: string }[];
  takeaways: string[];
  links: { label: string; href: string; kind: "live" | "repo" | "article" }[];
  source: "public" | "private" | "team" | "none";
  note?: string;
  /** A client's own words. `quote` stays empty until the client has actually given one (never written for them). */
  testimonial?: { who: string; quote?: string };
  related: string[];
};

export const projects: Project[] = [
  {
    slug: "trackza",
    index: "01",
    name: "TrackZa",
    kicker: "SaaS · Full-stack",
    tagline: "One kitchen board for every train-food app.",
    year: "2026",
    role: "Solo — product, design, full-stack",
    team: "Solo",
    status: "Live demo",
    size: "xl",
    cover: {
      src: "/projects/trackza/landing.webp",
      alt: "TrackZa landing page: 'One train. Many apps. One kitchen board.' next to a live board of arriving trains and their orders.",
      w: 1440,
      h: 900,
    },
    intro:
      "A multi-tenant SaaS that turns order emails from train-food aggregator apps into live restaurant orders — and runs the kitchen, delivery, cash, billing and settlements from that one record.",
    problem:
      "Restaurants that deliver food to train passengers take orders from many aggregator apps. None of them share an API. Each one just emails the kitchen, so orders live in an inbox, get missed, and money is reconciled by hand.",
    context:
      "Orders arrive from platforms such as Zoop, Gofoodieonline, RailRestro, RajBhog Khana, HomeBytes and Yatri Restro, while IRCTC sends its own notices. Every one of them writes its emails differently, and a single order can be modified or cancelled by a later email.",
    solution:
      "TrackZa makes the order the one central record. Every channel — manual entry or an imported aggregator email — produces the same standard TrackZa order, and every screen works on that one record.",
    experience: [
      "An aggregator email lands in the restaurant's Gmail.",
      "TrackZa reads the inbox every 30 seconds — read-only, with an app password.",
      "A platform-specific reader turns the email into a standard TrackZa order.",
      "Kitchen, delivery, cash and billing screens all work on that same order.",
      "Settlements and reports reconcile each platform's own totals.",
    ],
    contribution: [
      "Designed and built the whole product: domain model, order engine, import pipeline, UI and admin console.",
      "Wrote the product spec and shipped milestones M0–M5.",
      "Wrote 110+ Vitest tests, including parser tests against real email fixtures and RLS tests against a real database.",
    ],
    architecture: [
      { label: "Gmail over IMAP", detail: "Polled every 30 s, read-only; app password encrypted at rest" },
      { label: "Raw email store", detail: "De-duplicated by Message-ID and content" },
      { label: "Platform readers", detail: "Zoop, RailRestro, Yatri Restro and more; IRCTC matching" },
      { label: "Order engine", detail: "The only module allowed to create or change orders" },
      { label: "PostgreSQL + RLS", detail: "Every query inside withTenant(); no BYPASSRLS role" },
      { label: "Next.js app", detail: "Kitchen, delivery, cash, billing, settlements, reports" },
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "PostgreSQL", "Drizzle ORM", "Vitest", "Supabase", "Vercel"],
    features: [
      "Email-import pipeline that reads a restaurant's Gmail over IMAP every 30 seconds.",
      "Platform-specific readers for Zoop, Gofoodieonline, RailRestro, RajBhog Khana, HomeBytes and Yatri Restro; IRCTC notices matched by IRCTC number.",
      "Kitchen, delivery, cash, billing and printing, platform settlements, multi-outlet, analytics and an activity log.",
      "Platform admin console with audited, read-only support sessions that need a reason and expire after 30 minutes.",
      "Subscription plans and trials.",
    ],
    shots: [
      { src: "/projects/trackza/dashboard.webp", w: 2000, h: 1040, alt: "TrackZa dashboard: a greeting, Gmail and live-update status chips, cards for orders today, sales today, orders waiting and cash to collect, and a Live orders panel with tabs from Pending to Delivered.", caption: "The dashboard: today at a glance, with live orders by stage." },
      { src: "/projects/trackza/analytics.webp", w: 2000, h: 1040, alt: "TrackZa analytics page with 7, 30 and 90-day ranges, cards for delivered sales, orders received, average order and cancelled share, and a line chart of sales per day.", caption: "Analytics: sales, orders and trends over time." },
      { src: "/projects/trackza/payouts.webp", w: 2000, h: 1040, alt: "TrackZa payout statements page: statements read automatically from email, an upload box for a platform's PDF statement, and a 'What happens' panel explaining how paid, unlisted and missing orders are handled.", caption: "Payout statements confirm deliveries against what each platform paid. (Email address blurred.)" },
    ],
    challenges: [
      {
        title: "One engine, many doors",
        body: "Only the order engine may create orders or change status, amounts or payments. Manual entry and every email reader call into it, so a Zoop order and a walk-in order obey exactly the same rules.",
      },
      {
        title: "Tenant isolation in the database, not the UI",
        body: "Every tenant query runs inside withTenant(), a transaction scoped by PostgreSQL row-level security. The app connects as a role without BYPASSRLS, and the migrate script refuses one that has it.",
      },
      {
        title: "Duplicate, modified and cancelled emails",
        body: "Each email is stored first, de-duplicated by Message-ID and content, then read. Each platform's own totals win: tax mode follows the email and sub-₹1 rounding becomes a visible round-off line.",
      },
      {
        title: "Secrets at rest",
        body: "Gmail app passwords are encrypted with a 32-byte key before they are stored; the poller can be switched off with one environment flag.",
      },
    ],
    results: [
      { value: "6+", label: "aggregator platforms imported" },
      { value: "30 s", label: "inbox polling interval" },
      { value: "110+", label: "Vitest tests" },
      { value: "M0–M5", label: "milestones shipped" },
    ],
    takeaways: [
      "Put the rules in one place: a single order engine means every channel obeys the same rules.",
      "Enforce isolation where it can't be bypassed — in the database role and its policies.",
      "Test against real inputs: the parsers are tested on real email fixtures.",
    ],
    links: [{ label: "trackza-demo.vercel.app", href: "https://trackza-demo.vercel.app", kind: "live" }],
    source: "private",
    related: ["rms", "sangam"],
  },
  {
    slug: "sangam",
    index: "02",
    name: "Sangam",
    kicker: "Campus app · Web + Android",
    tagline: "The campus super-app for IIIT Naya Raipur.",
    year: "2026",
    role: "Full-stack — web, API, Android shell",
    team: "Solo",
    status: "Live download page",
    size: "tall",
    cover: {
      src: "/projects/sangam/logo-mark.webp",
      alt: "The Sangam logo: a white S-shaped mark with a purple link between its two curves.",
      w: 238,
      h: 208,
      fit: "contain",
      bg: "#0A0B10",
    },
    intro:
      "Sangam — Hindi for 'confluence' — puts a feed, memes, dares, matchmaking and real-time chat in one app that only verified IIIT Naya Raipur students can join.",
    problem:
      "Campus life at IIIT Naya Raipur was scattered across group chats and outside apps that anyone could join. Students wanted one place that was only for verified students.",
    context:
      "The audience is a single campus. Access had to be limited to college email addresses, and the app had to reach students on Android as well as on the web.",
    solution:
      "One React app, served from the web and wrapped in a thin Capacitor shell for Android, backed by an Express + Socket.IO API and Supabase. Sign-in only works with an @iiitnr.edu.in email and a one-time code.",
    experience: [
      "Sign in with an @iiitnr.edu.in address and a one-time code.",
      "Scroll a public or anonymous feed, or full-screen meme reels.",
      "Take on dares with coin prizes, submit proof, and let the community vote.",
      "Match with other students; a mutual match opens a private chat.",
      "Chat in real time with photos, voice notes, reactions and read receipts.",
    ],
    contribution: [
      "Built the React app, the Express + Socket.IO API, the Supabase schema and the Capacitor Android shell.",
      "Set up deployment across Vercel (app), Render (API), Supabase and Resend (login codes).",
      "Restricted sign-up to college addresses and integrated Supabase auth and storage.",
    ],
    architecture: [
      { label: "React + Vite app", detail: "On Vercel; the Capacitor shell loads it as the Android app" },
      { label: "Express + Socket.IO API", detail: "On Render; rate limits and upload checks" },
      { label: "Supabase", detail: "Postgres with RLS on every table, auth, storage" },
      { label: "Resend", detail: "One-time login codes to @iiitnr.edu.in addresses" },
    ],
    stack: ["React", "Vite", "Tailwind", "Capacitor", "Node.js", "Express", "TypeScript", "Socket.IO", "Supabase", "Resend"],
    features: [
      "Public or anonymous feed with reactions and comments; full-screen meme reels.",
      "Dares with coin prizes: accept, submit proof, approve or dispute, with community voting.",
      "Matchmaking, with mutual matches opening a private chat.",
      "Real-time chat with photos, voice notes, reactions and read receipts over Socket.IO.",
      "Question of the Day, coins, badges, leaderboard, reports and an admin dashboard.",
    ],
    shots: [
      { src: "/projects/sangam/landing.png", w: 430, h: 900, alt: "Sangam's mobile download page with the app icon, a Download for Android button and notes for people updating from an older version.", caption: "The live download page at sangamapp.xyz." },
      { src: "/projects/sangam/login.webp", w: 884, h: 1604, alt: "Sangam sign-in screen asking for a college email, noting that only @iiitnr.edu.in addresses are accepted, with a Send OTP button.", caption: "Sign-in: college email and a one-time code." },
      { src: "/projects/sangam/consent.webp", w: 900, h: 1602, alt: "'Before We Begin' screen with required Terms of Service and Privacy Policy checkboxes and an optional notifications checkbox.", caption: "Consent before first use." },
      { src: "/projects/sangam/feed.webp", w: 900, h: 1064, alt: "Sangam feed with a Dares banner and an anonymous post showing emoji reactions, votes and a React button.", caption: "The feed, with dares and reactions." },
      { src: "/projects/sangam/create.webp", w: 850, h: 1598, alt: "Create sheet offering an anonymous post, a normal post or a meme.", caption: "Post anonymously, with your name, or as a meme." },
      { src: "/projects/sangam/match.webp", w: 898, h: 1600, alt: "Match screen with Discover and Previously passed tabs and a list of student cards with View profile, pass and like buttons; names and photos are blurred.", caption: "Matchmaking. (Other students' details blurred.)" },
      { src: "/projects/sangam/chat.webp", w: 900, h: 1604, alt: "A private chat with dated messages and a shared meme card with a View meme button; the other person's name and the meme photo are blurred.", caption: "Real-time chat with shared memes. (Details blurred.)" },
      { src: "/projects/sangam/profile.webp", w: 900, h: 1600, alt: "Arpit's Sangam profile with his photo, handle, branch and year, a short bio, coins, matches and featured badges, above the bottom tab bar.", caption: "A profile with coins, matches and badges." },
    ],
    challenges: [
      {
        title: "Ship once, update everywhere",
        body: "The Android app is a thin Capacitor shell that loads the website, so every web deploy updates installed apps on their next launch. A new APK is only needed for native changes.",
      },
      {
        title: "Locked-down data path",
        body: "Row-level security is on for every table and only the API's service role reads or writes data. The API rate-limits sign-in, writes and chat, and checks uploads by file content and size.",
      },
    ],
    results: [
      { value: "@iiitnr", label: "verified-only sign-in" },
      { value: "6", label: "feature areas in one app" },
      { value: "v1.6", label: "Android build" },
    ],
    takeaways: [
      "A thin native shell over the web app turns every deploy into an update for installed apps.",
      "Keep the data path narrow: RLS everywhere, and only the API's service role touches data.",
    ],
    links: [{ label: "sangamapp.xyz", href: "https://www.sangamapp.xyz/download", kind: "live" }],
    source: "private",
    related: ["trackza", "prithvinet"],
  },
  {
    slug: "rms",
    index: "03",
    name: "RMS",
    fullName: "Restaurant Management System",
    kicker: "Client work · Offline desktop app",
    tagline: "An offline back office that runs on the restaurant's own laptop.",
    year: "2026",
    role: "Design, build and installation",
    team: "Client project",
    status: "In daily use since 13 Nov 2026",
    size: "md",
    cover: {
      src: "/projects/rms/logo.png",
      alt: "The client restaurant's logo: a cartoon chef beside the words 'FoodCosta — Restaurant Manager'.",
      w: 524,
      h: 144,
      fit: "contain",
      bg: "#000000",
    },
    intro:
      "A restaurant management system built for a client restaurant: daily purchases, staff attendance and payroll, running offline on the restaurant's own laptop with all business data kept on site.",
    problem:
      "The restaurant needed its daily purchases, staff attendance and payroll in one tool — one that runs on its own laptop and keeps its business data on the premises.",
    context:
      "Purchases are paid in several ways (cash, UPI, card and udhaar, or credit), price lists already live in spreadsheets, and salary data should only be visible to the owner.",
    solution:
      "An offline desktop app with a React front end and an Express + SQLite back end, packaged as a branded Windows zip that needs no installation and carries its own verified Node.js runtime.",
    experience: [
      "Unzip the branded package on the restaurant's laptop — nothing to install.",
      "Log in as Owner, Manager or Staff.",
      "Enter daily purchases (kharcha), or import a price list from Excel or CSV.",
      "Mark attendance and run payroll with advances, partial payments and pending balances.",
      "Export date-wise purchase reports as CSV, and back up all data in one click.",
    ],
    contribution: [
      "Designed, built and installed the app at the client's restaurant.",
      "Built purchase entry, attendance and payroll, role logins and the owner lock on salary data.",
      "Packaged it as a no-install Windows zip so the same app can be rebuilt for other restaurants.",
    ],
    architecture: [
      { label: "React + Vite UI", detail: "TypeScript and Tailwind CSS" },
      { label: "Express API", detail: "Runs locally on the restaurant's laptop" },
      { label: "SQLite", detail: "All business data stays on site" },
      { label: "Bundled Node.js", detail: "Verified against official checksums" },
      { label: "Windows zip", detail: "Branded, no install, one-click backup" },
    ],
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Express", "SQLite"],
    features: [
      "Daily purchase (kharcha) entry with an Excel/CSV price-list import.",
      "Cash, UPI, Card and Udhaar payment modes.",
      "Date-wise purchase reports exported as CSV.",
      "Staff attendance and payroll with a 30-day salary method, advances, partial payments and pending balances.",
      "Owner, Manager and Staff logins, with an owner password lock on salary data.",
      "One-click data backup.",
    ],
    shots: [
      { src: "/projects/rms/1_login.webp", w: 1280, h: 800, alt: "Sign-in screen: a 'Sign in to station' card asking for manager or owner credentials, with the note 'Works offline • All data stays on this computer'.", caption: "Sign-in for Owner, Manager or Staff — offline, data stays on the laptop." },
      { src: "/projects/rms/2_kharcha.webp", w: 1280, h: 800, alt: "Daily Kharcha screen for 29 Nov 2026 with Items, Today and History tabs, item search, New and Excel buttons, and a list of items with per-unit prices and Add buttons.", caption: "Daily purchases (kharcha): pick items from the price list." },
      { src: "/projects/rms/3_adding_items.webp", w: 1280, h: 800, alt: "Adding items: cooking oil set to 1 litre, and a running total bar showing ₹614 for 4 items with Undo and Review buttons.", caption: "Set quantities; a running total follows you." },
      { src: "/projects/rms/4_review.png", w: 1280, h: 800, alt: "'Check your purchase' dialog listing paneer, milk, tomato and cooking oil with quantities and prices, payment options Cash, UPI, Card and Udhaar, an optional bill photo, and a ₹614 total.", caption: "Review, choose the payment mode, confirm." },
      { src: "/projects/rms/5_history.webp", w: 1280, h: 800, alt: "Purchase history for November 2026: the month's total split into cash and udhaar, a Report button, and the items bought on 29 Nov 2026.", caption: "Monthly history with cash and udhaar totals." },
      { src: "/projects/rms/6_report.png", w: 1280, h: 800, alt: "Purchase report dialog for 1–29 Nov 2026 with quick date ranges, a table of items with quantity and price, and a Download CSV button.", caption: "Date-wise purchase report, exported as CSV." },
      { src: "/projects/rms/9_mobile.webp", w: 390, h: 844, fit: "contain", bg: "#0B0B0C", alt: "Daily Kharcha screen at phone width: the item list with Add buttons and bottom tabs for Kharcha and Staff.", caption: "The same screen at phone width." },
    ],
    challenges: [
      {
        title: "Offline by design",
        body: "The app runs entirely on the restaurant's laptop, so the business data never leaves the premises and the app does not depend on an internet connection.",
      },
      {
        title: "Installable by anyone",
        body: "A branded, no-install Windows zip with a bundled Node.js runtime — verified against official checksums — means setup needs no developer on site.",
      },
    ],
    results: [
      { value: "13 Nov 2026", label: "in daily use since" },
      { value: "3", label: "role logins: Owner, Manager, Staff" },
      { value: "4", label: "payment modes" },
    ],
    takeaways: [
      "For a small business, 'runs on our own laptop' can matter more than the cloud.",
      "Packaging is part of the product: a no-install zip made rollout — and reuse — possible.",
    ],
    links: [],
    testimonial: { who: "The owner, Food Costa, Gangapur City" },
    source: "none",
    note: "Client work for a restaurant. Screenshots and logo are shown with the client's agreement. Staff names and salary data are deliberately left out.",
    related: ["trackza", "prithvinet"],
  },
  {
    slug: "wordoo",
    index: "04",
    name: "Wordoo",
    kicker: "EdTech · Illustration",
    tagline: "A story-world reading adventure for children with dyslexia.",
    year: "2026",
    role: "Visual world & documentation; co-built the app",
    team: "Team of 3",
    status: "Team project",
    size: "lg",
    cover: {
      src: "/projects/wordoo/logo.jpg",
      alt: "Wordoo logo: Milo the fox in a blue cape pointing at a smiling star, above the colourful word 'WORDOO', with a castle behind.",
      w: 1000,
      h: 666,
      fit: "contain",
      bg: "#FFFFFF",
    },
    intro:
      "A multilingual reading app for children aged 5–10 that first screens how a child reads, then adapts six mini-games to their level — wrapped in a storybook world Arpit drew.",
    problem:
      "Most reading apps give every child the same game. Children aged 5–10 who struggle with reading need practice that meets them at their level, in a language they speak at home.",
    context:
      "The players are young children, so assessment has to feel like play; their parents need a clear, non-clinical picture of progress. The app is explicitly not a diagnostic tool.",
    solution:
      "An English and Hindi storybook adventure: a screening battery first, then six adaptive mini-games as the child helps Milo the fox rescue the Story Keepers, with a parent report alongside.",
    experience: [
      "A short, DALI-aligned screening sets the child's starting level.",
      "The child joins Milo the fox to rescue the Story Keepers.",
      "Six mini-games adapt their difficulty to the child.",
      "Stars, treasures and badges reward progress.",
      "Parents get weekly check-ins and a clear, non-clinical skill report.",
    ],
    contribution: [
      "Created the game's visual world: 48 illustrated characters, scenes and props.",
      "Wrote the storybook-style project documentation.",
      "Co-built the app in a team of three.",
    ],
    architecture: [
      { label: "Flutter app (Dart)", detail: "Material 3; Android and web" },
      { label: "AppState", detail: "One ChangeNotifier via provider, saved as JSON" },
      { label: "Engines", detail: "Screening battery, scorer, item factory, personaliser, report" },
      { label: "Device speech", detail: "flutter_tts + speech_to_text; no backend" },
    ],
    stack: ["Flutter", "Dart", "Android", "Web"],
    features: [
      "DALI-aligned screening battery before play begins.",
      "Six playable mini-games that adapt difficulty to each child.",
      "English and Hindi language packs.",
      "Stars, treasures and badges; weekly check-ins and a parent report.",
      "Explicitly not a diagnostic tool — it never labels a child.",
    ],
    shots: [
      { src: "/projects/wordoo/app-start.webp", alt: "Wordoo's start screen: the Wordoo logo, 'A Reading Adventure Just for You!', a castle under a rainbow, a child and Milo the fox, and a Let's Start button.", w: 626, h: 1242, fit: "contain", bg: "#1A1510", caption: "The start screen." },
      { src: "/projects/wordoo/app-story.webp", alt: "Story scene: Gumsum the storm cloud looms over the floating islands, saying in Hindi that it is fed up with the nightly stories.", w: 766, h: 1536, fit: "contain", bg: "#1A1510", caption: "The story begins, in Hindi." },
      { src: "/projects/wordoo/app-skill-map.webp", alt: "Grown-up view of a child's skill map: phonological awareness, grapheme–phoneme, decoding, word recognition, spelling and reading comprehension, each marked strong, developing or needs support.", w: 800, h: 1511, fit: "contain", bg: "#1A1510", caption: "The skill map for grown-ups." },
      { src: "/projects/wordoo/app-world-map.webp", alt: "World map of islands: Sound Forest, Symbol Valley, Word Ocean, Word Village and Treasure Island, each with its progress, and a Quests button.", w: 768, h: 1536, fit: "contain", bg: "#1A1510", caption: "The world map of islands." },
      { src: "/projects/wordoo/app-honeycomb.webp", alt: "Treasure Island, level 1: the empty honeycomb spelling game, with letter tiles g, o, o, d and bees carrying letters.", w: 773, h: 1536, fit: "contain", bg: "#1A1510", caption: "A spelling mini-game." },
      { src: "/projects/wordoo/still.map.storm.webp", alt: "Illustrated floating island with a stone temple caged in storm clouds — a scene from Wordoo's world.", w: 466, h: 566, fit: "contain", bg: "#1A1510", caption: "Storm island." },
      { src: "/projects/wordoo/char.milo.cheer.webp", alt: "Milo the fox, Wordoo's guide character, cheering.", w: 281, h: 385, fit: "contain", bg: "#1A1510", caption: "Milo, the guide." },
      { src: "/projects/wordoo/char.gumsum.villain.webp", alt: "Gumsum, the storm-cloud villain of Wordoo.", w: 1343, h: 1313, fit: "contain", bg: "#1A1510", caption: "Gumsum, the storm-cloud villain." },
      { src: "/projects/wordoo/bg.island.observatory.webp", alt: "Painted observatory island scene from Wordoo.", w: 941, h: 1673, fit: "contain", bg: "#1A1510", caption: "Observatory island." },
      { src: "/projects/wordoo/bg.cut.aksharpur.webp", alt: "Painted background scene from Wordoo's world.", w: 941, h: 1673, fit: "contain", bg: "#1A1510", caption: "Background scene." },
    ],
    challenges: [
      {
        title: "A world, not a worksheet",
        body: "Every screen needed to feel like a page of the same storybook — consistent characters, painted scenes and props — so that assessment feels like an adventure to a five-year-old.",
      },
    ],
    results: [
      { value: "48", label: "illustrated characters, scenes & props" },
      { value: "6", label: "adaptive mini-games" },
      { value: "2", label: "languages" },
    ],
    takeaways: [
      "For young users, the visual world is the interface — consistency is what makes it feel safe.",
      "Be explicit about what a tool is not: Wordoo never labels a child.",
    ],
    links: [{ label: "Team repository on GitHub", href: "https://github.com/aryanjain281005/wordoo", kind: "repo" }],
    source: "team",
    related: ["prithvinet", "copilot-cli"],
  },
  {
    slug: "prithvinet",
    index: "05",
    name: "PrithviNet",
    kicker: "Civic tech · Dashboards",
    tagline: "Environmental intelligence for citizens and officers.",
    year: "2026",
    role: "Main contributor — dashboards & workflows",
    team: "2 contributors",
    status: "Academic prototype · live demo",
    size: "md",
    cover: {
      src: "/projects/prithvinet/logo.webp",
      alt: "PrithviNet logo: a shield around a globe with a sprouting plant and a satellite, above the words 'Environmental Intelligence Access'.",
      w: 1536,
      h: 1024,
    },
    intro:
      "A role-based platform where citizens, regional officers, officers and a head administrator explore pollution indicators by region — and where a citizen's report reaches the officer responsible.",
    problem:
      "Environmental data is hard for residents and local authorities to access, interpret and act on in one place — and a pollution complaint has to reach the right officer to matter.",
    context:
      "Four kinds of users need different views of the same regional data, from a resident checking their area to a head administrator overseeing every region.",
    solution:
      "Role-oriented dashboards over a map-based regional view, with citizen reporting routed to the relevant regional team, plus charts and PDF export.",
    experience: [
      "Pick a role: citizen, regional officer, officer or head administrator.",
      "Explore indicators such as SO₂ and oxygen levels region by region on a map.",
      "As a citizen, file a report about a local issue.",
      "The report is routed to the relevant regional team.",
      "Officers review charts and export tables as PDF.",
    ],
    contribution: [
      "Built the role-based dashboards for citizens, regional officers and administrators.",
      "Designed the map-based monitoring and citizen-reporting workflows so local issues reach the right officer.",
    ],
    architecture: [
      { label: "React 18 + Vite", detail: "Role dashboards, Recharts, map view, PDF export" },
      { label: "Python backend", detail: "Routes, services and models, with a data simulator" },
      { label: "Four roles", detail: "Citizen · regional officer · officer · head admin" },
    ],
    stack: ["React 18", "Vite", "TypeScript", "Tailwind CSS", "Recharts", "Material UI", "Python"],
    features: [
      "Role-oriented dashboards for four roles.",
      "Map-based regional view of indicators such as SO₂ and oxygen levels.",
      "Citizen reporting routed to the relevant regional team.",
      "Charts and PDF export of tables.",
    ],
    shots: [
      { src: "/projects/prithvinet/dashboard.webp", w: 2000, h: 1015, alt: "PrithviNet regional dashboard: air, water, noise and overall risk index cards, a monitoring station panel, and current readings such as PM2.5, PM10, CO2, NO2, pH and turbidity.", caption: "Regional dashboard: risk indices and current readings for a station." },
      { src: "/projects/prithvinet/time-machine.webp", w: 2000, h: 1016, alt: "Pollution Time Machine screen with a date timeline and playback controls, a map panel and risk indicator cards.", caption: "Pollution Time Machine: step through past and predicted readings." },
      { src: "/projects/prithvinet/air.webp", w: 2000, h: 997, alt: "Atmospheric monitoring screen with average PM2.5, PM10, CO2 and NO2 cards, a regional air quality bar chart and a radar chart of pollutants against WHO safe limits.", caption: "Air monitoring against WHO limits." },
      { src: "/projects/prithvinet/compliance.webp", w: 2000, h: 1015, alt: "Industrial compliance monitor with summary cards, a horizontal bar chart of compliance score by facility and a pollution-intensity chart.", caption: "Industrial compliance by facility." },
      { src: "/projects/prithvinet/biodiversity.webp", w: 2000, h: 1022, alt: "Biodiversity and ecosystem monitoring screen with index cards, an ecosystem health radar chart and a treemap of habitat coverage by biome.", caption: "Biodiversity and habitat coverage." },
      { src: "/projects/prithvinet/login.webp", w: 2000, h: 990, alt: "PrithviNet sign-in screen with an access-role picker set to Admin, email and password fields and an Enter system button.", caption: "Role-based sign-in." },
    ],
    challenges: [
      {
        title: "Honest prototypes",
        body: "The README separates what is implemented from what depends on real sensor feeds and forecast models — and notes that role boundaries must be enforced on the server, not by hiding pages.",
      },
    ],
    results: [
      { value: "4", label: "user roles" },
      { value: "Map", label: "regional monitoring view" },
    ],
    takeaways: [
      "Design one dataset for several audiences by starting from each role's question.",
      "Role boundaries belong on the server; hiding a page is not access control.",
    ],
    links: [
      { label: "prithvinet-demo.netlify.app", href: "https://prithvinet-demo.netlify.app/", kind: "live" },
      { label: "Repository on GitHub", href: "https://github.com/Arpit-Jindal-01/Prithvinet-E-Cell", kind: "repo" },
    ],
    source: "public",
    note: "Academic prototype — sensor feeds and forecasting depend on the configured data sources. Values in the screenshots are prototype data, not real measurements.",
    related: ["sangam", "rms"],
  },
  {
    slug: "midnight-nft-auction",
    index: "06",
    name: "Midnight NFT Auction",
    kicker: "Web3 · Zero-knowledge",
    tagline: "Sealed bids with zero-knowledge contracts.",
    year: "2026",
    role: "Solo — contracts & front end",
    team: "Solo",
    status: "Prototype",
    size: "lg",
    cover: {
      src: "/projects/nft/auction.webp",
      alt: "Midnight NFT Auction app with a connected wallet card and two settled auctions in the marketplace.",
      w: 1800,
      h: 985,
    },
    intro:
      "A privacy-first NFT auction prototype on Midnight Network: Compact smart contracts model the full lifecycle with confidential bids, and a React app walks through it end to end.",
    problem:
      "On public chains every bid is visible in real time, so bidders can snipe and whales can wait out everyone else.",
    context:
      "Midnight Network's Compact language supports zero-knowledge, privacy-preserving contract logic — a natural fit for sealed-bid auctions.",
    solution:
      "Compact contracts that model creation, bidding, closure and settlement with confidential bids, compiled to JavaScript and driven by a React prototype with wallet simulation.",
    experience: [
      "Connect a (simulated) wallet.",
      "Create an auction for an NFT.",
      "Place sealed bids that other bidders can't see.",
      "Close the auction and settle it.",
      "Review the transaction history.",
    ],
    contribution: ["Wrote and compiled the Compact contracts and built the React prototype end to end."],
    architecture: [
      { label: "Compact contracts", detail: "Auction lifecycle with privacy-preserving bids" },
      { label: "Compiled JS", detail: "Contracts compiled to JavaScript" },
      { label: "React 18 + Vite", detail: "Wallet simulation, marketplace, history" },
      { label: "Local ledger state", detail: "Simulated in the UI — not a mainnet deployment" },
    ],
    stack: ["React 18", "Vite", "Midnight Compact", "Zero-knowledge proofs"],
    features: [
      "Auction creation, bidding, closure and settlement.",
      "Wallet simulation and transaction history.",
      "Compact contracts compiled to JavaScript, modelling privacy-preserving bids.",
    ],
    shots: [
      {
        src: "/projects/nft/auction.webp",
        alt: "Marketplace view with a connected wallet card and two settled auctions.",
        w: 1800,
        h: 985,
        caption: "Marketplace with settled auctions.",
      },
      { src: "/projects/nft/wallet.webp", alt: "Wallet card: connected, with a testnet address and a balance of 31337 tNIGHT.", w: 1600, h: 806, caption: "A connected testnet wallet." },
      { src: "/projects/nft/actions.webp", alt: "Empty marketplace beside the Auction Status panel and the four actions: create auction, place bid, end auction, settle auction.", w: 1600, h: 804, caption: "Status and the four auction actions." },
      { src: "/projects/nft/settle-confirm.webp", alt: "An ended auction with a 200 tNIGHT highest bid and a dialog asking to settle it.", w: 1600, h: 796, caption: "Settling an ended auction." },
      { src: "/projects/nft/settled.webp", alt: "Confirmation that the auction was settled and 200 tNIGHT received.", w: 1600, h: 727, caption: "Settled: the funds are received." },
    ],
    challenges: [
      {
        title: "Saying exactly what it is",
        body: "The README is explicit that the UI simulates ledger state locally and is not a mainnet deployment — the contracts and UX are the deliverable.",
      },
    ],
    results: [
      { value: "ZK", label: "privacy-preserving bids" },
      { value: "4", label: "lifecycle stages" },
    ],
    takeaways: ["A prototype earns trust by stating its limits — here, a simulated ledger."],
    links: [{ label: "Repository on GitHub", href: "https://github.com/Arpit-Jindal-01/NFT-Auction-Private", kind: "repo" }],
    source: "public",
    related: ["timelock", "trackza"],
  },
  {
    slug: "timelock",
    index: "07",
    name: "TimeLock Predictions",
    kicker: "Web3 · Smart contract",
    tagline: "Prediction markets where answers stay locked on-chain until time is up.",
    year: "2025",
    role: "Solo — smart contract & front end",
    team: "Solo",
    status: "Stellar testnet",
    size: "md",
    cover: {
      src: "/projects/timelock/logo.webp",
      alt: "TimeLock Predictions logo: an hourglass with a rising chart and linked blocks inside a rounded purple icon.",
      w: 1536,
      h: 1024,
    },
    intro:
      "A prediction market on Stellar Soroban: answers and stakes are sealed in a Rust smart contract until an unlock time, then winners claim proportional payouts.",
    problem:
      "In ordinary prediction markets people can change position until the last moment, which invites hedging and manipulation.",
    context:
      "Soroban smart contracts on Stellar can enforce time and payouts in code, so the rules don't depend on trusting an operator.",
    solution:
      "Commit answers and stakes to a Soroban contract and seal them until the unlock time. Nobody can withdraw, switch sides or resolve early; winners claim proportional payouts.",
    experience: [
      "Connect Freighter, or enter a public key manually.",
      "Create a prediction with a fee, an initial stake and an unlock time.",
      "Stake YES or NO — the choice is locked once made.",
      "After the unlock time, the admin resolves the prediction.",
      "Winners claim their proportional payout.",
    ],
    contribution: [
      "Wrote the Rust contract (create, stake, resolve, claim, treasury) with 10 passing unit tests.",
      "Deployed it to Stellar testnet.",
      "Built the animated web front end and the wallet integration.",
    ],
    architecture: [
      { label: "Web front end", detail: "HTML/CSS/JS with Chart.js analytics" },
      { label: "Wallet", detail: "Freighter or manual public key, via Stellar SDK" },
      { label: "Soroban contract (Rust)", detail: "Create · stake · resolve · claim · treasury" },
      { label: "Stellar testnet", detail: "RPC + Horizon, XLM token" },
    ],
    stack: ["Rust", "Soroban", "Stellar SDK", "Freighter", "JavaScript", "Chart.js"],
    features: [
      "Create a prediction: a 50 XLM creation fee plus a 100 XLM initial stake, with an unlock time at least an hour away.",
      "Stake YES or NO (minimum 100 XLM); the choice can't be changed once it's locked.",
      "Admin resolution, then proportional claims for winners; a 5% platform fee goes to the treasury.",
      "Freighter wallet or manual public key, with live XLM balance from the network.",
      "Analytics dashboard with four Chart.js charts, and a profile with history and stats.",
    ],
    shots: [
      { src: "/projects/timelock/app.webp", w: 1358, h: 1159, alt: "TimeLock Predictions app: Connect Freighter Wallet and Dev Mode buttons, summary cards, and a Create New Prediction form with a question, unlock date and time, initial prediction, cost and rules.", caption: "Creating a prediction: question, unlock time, your side, and the cost." },
      { src: "/projects/timelock/dev-mode.webp", w: 1600, h: 870, alt: "TimeLock connected in dev mode on a fresh testnet deployment: zero predictions, zero active, 0 XLM treasury, and the create form.", caption: "Connected in dev mode, on a fresh deployment." },
      { src: "/projects/timelock/predictions.webp", w: 1600, h: 873, alt: "Predictions tab with search, a status filter, a My Predictions toggle and sorting; no predictions yet.", caption: "Search, filter and sort predictions." },
      { src: "/projects/timelock/analytics.webp", w: 1600, h: 867, alt: "Analytics tab: total volume, unique users, average pool size, activity rate, prediction statistics and the YES vs NO distribution, all at zero on a fresh deployment.", caption: "Platform analytics." },
      { src: "/projects/timelock/history.webp", w: 1600, h: 863, alt: "My History tab with filters for predictions created, stakes placed and claims made; no transactions yet.", caption: "Your own transaction history." },
    ],
    challenges: [
      { title: "Time as a rule, not a promise", body: "The unlock time is enforced inside the contract, so even the admin can't resolve a prediction before it opens." },
      { title: "Spam resistance", body: "Creating a market costs a fee and an initial stake, so throwaway questions are expensive." },
    ],
    results: [
      { value: "10/10", label: "contract unit tests" },
      { value: "Testnet", label: "Stellar Soroban" },
      { value: "5%", label: "platform fee" },
    ],
    takeaways: ["If a rule matters, put it in the contract — the unlock time binds even the admin."],
    links: [{ label: "Repository on GitHub", href: "https://github.com/Arpit-Jindal-01/TimeLock-Predictions", kind: "repo" }],
    source: "public",
    note: "Testnet only. The GitHub Pages demo does not currently load, so only the repository is linked. Figures in the screenshot are testnet demo values.",
    related: ["midnight-nft-auction", "copilot-cli"],
  },
  {
    slug: "copilot-cli",
    index: "08",
    name: "Copilot CLI for Beginners",
    kicker: "Dev tooling · Writing",
    tagline: "Plain English in, shell commands out — learning the terminal with an AI pair.",
    year: "2026",
    role: "Solo — workflow, helper script, article",
    team: "Solo",
    status: "Published article",
    size: "md",
    cover: {
      src: "/projects/copilot/terminal-1.webp",
      alt: "Terminal session where GitHub Copilot CLI suggests a shell command for a plain-English task.",
      w: 1400,
      h: 486,
      fit: "contain",
      bg: "#0A0D14",
    },
    intro:
      "A beginner workflow for GitHub Copilot CLI: describe a task in plain English, read Copilot's explanation, then decide whether to run the command. Documented with a helper script and a DEV article.",
    problem:
      "Beginners usually know what they want to do in a terminal (say, 'count the folders here') but not which command does it — and a command copied without explanation teaches nothing.",
    context:
      "GitHub Copilot CLI can suggest and explain shell commands. The question was how a beginner should use it so they learn, rather than paste.",
    solution:
      "A workflow that makes the explanation step the default before anything runs, guided by a helper script and written up as a DEV article with real terminal screenshots.",
    experience: [
      "Describe the task in plain English.",
      "Copilot suggests a shell command.",
      "Ask Copilot to explain each part of it.",
      "Decide, then run — helper.sh guides the flow.",
    ],
    contribution: [
      "Designed the beginner workflow and wrote the helper script.",
      "Documented it with real terminal screenshots.",
      "Wrote and published a DEV article explaining the approach.",
    ],
    architecture: [
      { label: "You", detail: "Describe the task in plain English" },
      { label: "Copilot CLI", detail: "Suggests a shell command" },
      { label: "Explain", detail: "Copilot walks through each part" },
      { label: "Run", detail: "The human decides, then executes" },
    ],
    stack: ["Shell", "Bash", "GitHub Copilot CLI"],
    features: [
      "Describe a task in plain English and get a relevant shell command.",
      "Example: 'count number of folders' → find . -maxdepth 1 -type d | wc -l",
      "Step-by-step explanation of every suggested command.",
      "A helper script (helper.sh) that guides the interactive flow.",
    ],
    shots: [
      { src: "/projects/copilot/terminal-1.webp", alt: "Copilot CLI suggesting a shell command for a plain-English task.", w: 1400, h: 486, fit: "contain", bg: "#0A0D14", caption: "Suggest." },
      { src: "/projects/copilot/terminal-3.webp", alt: "Copilot CLI explaining a suggested command step by step.", w: 1400, h: 514, fit: "contain", bg: "#0A0D14", caption: "Explain." },
    ],
    challenges: [
      {
        title: "Human in the loop",
        body: "The key learning: Copilot CLI works best when the beginner reads the explanation before running anything. The workflow is built to make that the default.",
      },
    ],
    results: [
      { value: "EN → sh", label: "plain English to shell" },
      { value: "1", label: "published DEV article" },
    ],
    takeaways: ["Copilot CLI works best when the beginner reads the explanation before running anything."],
    links: [
      { label: "Repository on GitHub", href: "https://github.com/Arpit-Jindal-01/copilot-cli-beginner-workflow", kind: "repo" },
      {
        label: "Read the DEV article",
        href: "https://dev.to/arpitjindal01/using-github-copilot-cli-as-a-beginner-to-translate-english-into-shell-commands-3h4e",
        kind: "article",
      },
    ],
    source: "public",
    note: "A learning walkthrough. Copilot CLI itself is GitHub's tool; the workflow, script and article are Arpit's.",
    related: ["timelock", "wordoo"],
  },
];

export const otherWork = [
  {
    name: "eSim Tool Manager",
    blurb: "Automated tool manager for eSim that installs, updates and configures Ngspice, KiCad and more — a FOSSEE screening task.",
    stack: ["Python"],
    year: "2026",
    note: "Private repository",
  },
] as const;

export const featuredSlugs = ["trackza", "sangam", "rms", "wordoo"] as const;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
