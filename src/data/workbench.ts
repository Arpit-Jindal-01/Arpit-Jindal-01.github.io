// What happens on the workbench when a tool is taken off the pegboard.
// Every example below is a small piece written for this page to show the
// kind of work each tool does for Arpit. None of it is copied from a project
// repository, and the page says so under the screen. Outputs are what the
// example code prints.

/** Logo files live in /public/logos (Devicon, MIT; Simple Icons, CC0). "pencil:*" are hand-drawn icons for ideas that have no logo. */
export type Logo =
  | "typescript" | "javascript" | "python" | "rust" | "c" | "cplusplus" | "react" | "nextjs" | "tailwindcss" | "vitejs"
  | "html5" | "css3" | "nodejs" | "express" | "socketio" | "fastapi" | "postgresql" | "supabase" | "sqlite" | "mongodb"
  | "git" | "github" | "vscode" | "vitest" | "vercel" | "capacitor" | "zod" | "drizzle" | "stellar"
  | "pencil:sql" | "pencil:mail" | "pencil:rest" | "pencil:wallet" | "pencil:moon" | "pencil:tree" | "pencil:classes"
  | "pencil:table" | "pencil:brush" | "pencil:megaphone" | "pencil:pen";

/** type: at the keyboard. think: works it out first, then types. draw: pen on the tablet. */
export type Act = "type" | "think" | "draw";

export type Bench = {
  logos: Logo[];
  act: Act;
  /** what the man at the desk is doing, finishing "Arpit is …" */
  doing: string;
  file: string;
  /** "code" shows an editor, "shell" a terminal, "doc" a page of writing */
  mode: "code" | "shell" | "doc";
  code: string;
  out?: string[];
  /** a live result instead of (or as well as) printed output */
  live?: "counter" | "pill" | "card" | "milo" | "poster";
  href?: { label: string; to: string };
  /** replaces the default note under the bench */
  fine?: string;
};

const work = (slug: string, label: string) => ({ label, to: `/work/${slug}` });

export const bench: Record<string, Bench> = {
  /* ---------------------------------------------------------- languages */
  TypeScript: {
    logos: ["typescript"],
    act: "type",
    doing: "catching a bug before it ships",
    file: "order.ts",
    mode: "code",
    code: `type Order = {
  id: string;
  channel: "dine-in" | "online";
  total: number;
};

const o: Order = { id: "A1", channel: "online", total: 420 };
o.total = "free";`,
    out: ["error TS2322: Type 'string' is not", "assignable to type 'number'."],
    href: work("trackza", "TypeScript in TrackZa"),
  },
  JavaScript: {
    logos: ["javascript"],
    act: "type",
    doing: "turning odds into something people can read",
    file: "odds.js",
    mode: "code",
    code: `const odds = [0.42, 0.58];
const shown = odds.map((p) => Math.round(p * 100) + "%");
console.log(shown.join(" vs "));`,
    out: ["42% vs 58%"],
    href: work("timelock", "JavaScript in TimeLock"),
  },
  Python: {
    logos: ["python"],
    act: "type",
    doing: "crunching a list in three lines",
    file: "scores.py",
    mode: "code",
    code: `scores = [72, 88, 95, 64]
top = sorted(scores, reverse=True)[:3]
print(top, sum(top) / len(top))`,
    out: ["[95, 88, 72] 85.0"],
    href: work("prithvinet", "Python in PrithviNet"),
  },
  SQL: {
    logos: ["pencil:sql"],
    act: "type",
    doing: "asking the database a question",
    file: "report.sql",
    mode: "code",
    code: `SELECT channel, COUNT(*) AS orders
FROM orders
GROUP BY channel
ORDER BY orders DESC;`,
    out: [" channel | orders", "---------+-------", " online  |     42", " dine-in |     17"],
    href: work("trackza", "SQL in TrackZa"),
  },
  Rust: {
    logos: ["rust"],
    act: "type",
    doing: "counting down to when a market unlocks",
    file: "lib.rs",
    mode: "code",
    code: `fn days_left(now: u64, unlock: u64) -> u64 {
    unlock.saturating_sub(now) / 86_400
}

fn main() {
    println!("{}", days_left(0, 864_000));
}`,
    out: ["10"],
    href: work("timelock", "Rust in TimeLock"),
  },
  "C · C++": {
    logos: ["c", "cplusplus"],
    act: "think",
    doing: "finding the biggest number, the classic way",
    file: "max.cpp",
    mode: "code",
    code: `#include <iostream>

int main() {
  int a[] = {5, 2, 9, 1};
  int best = a[0];
  for (int x : a) if (x > best) best = x;
  std::cout << best << "\\n";
}`,
    out: ["9"],
  },

  /* ---------------------------------------------------------- frontend */
  React: {
    logos: ["react"],
    act: "type",
    doing: "building a component (go on, click it)",
    file: "Counter.tsx",
    mode: "code",
    code: `function Counter() {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => setN(n + 1)}>
      clicked {n} times
    </button>
  );
}`,
    live: "counter",
    href: work("sangam", "React in Sangam"),
  },
  "Next.js": {
    logos: ["nextjs"],
    act: "type",
    doing: "pre-rendering every page of this site",
    file: "app/work/[slug]/page.tsx",
    mode: "code",
    code: `export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}`,
    out: ["✓ Generating static pages (18/18)"],
    href: work("trackza", "Next.js in TrackZa"),
  },
  "Tailwind CSS": {
    logos: ["tailwindcss"],
    act: "type",
    doing: "styling a button without leaving the markup",
    file: "Cta.tsx",
    mode: "code",
    code: `<button className="rounded-full bg-stone-900 px-5 py-2
  text-white hover:bg-orange-700">
  Let's talk
</button>`,
    live: "pill",
    href: work("sangam", "Tailwind in Sangam"),
  },
  Vite: {
    logos: ["vitejs"],
    act: "type",
    doing: "spinning up a new app in seconds",
    file: "zsh",
    mode: "shell",
    code: `$ npm create vite@latest app -- --template react-ts
$ cd app && npm install
$ npm run dev`,
    out: ["VITE ready", "➜  Local:   http://localhost:5173/"],
    href: work("rms", "Vite in RMS"),
  },
  "HTML · CSS": {
    logos: ["html5", "css3"],
    act: "type",
    doing: "laying out a card by hand",
    file: "card.html",
    mode: "code",
    code: `<article class="card">
  <h2>Hello</h2>
  <p>Plain HTML, plain CSS.</p>
</article>
<style>
  .card { padding: 16px; border: 2px solid; }
</style>`,
    live: "card",
    href: work("timelock", "HTML and CSS in TimeLock"),
  },

  /* ---------------------------------------------------------- backend */
  "Node.js · Express": {
    logos: ["nodejs", "express"],
    act: "type",
    doing: "standing up an API",
    file: "server.js",
    mode: "code",
    code: `import express from "express";

const app = express();
app.get("/health", (req, res) => res.json({ ok: true }));
app.listen(3000);`,
    out: ["$ curl localhost:3000/health", '{"ok":true}'],
    href: work("sangam", "Express in Sangam"),
  },
  "Socket.IO": {
    logos: ["socketio"],
    act: "type",
    doing: "wiring up live chat",
    file: "chat.js",
    mode: "code",
    code: `io.on("connection", (socket) => {
  socket.on("join", (room) => socket.join(room));
  socket.on("message", (msg) => {
    io.to(msg.room).emit("message", msg);
  });
});`,
    out: ['→ "hi!" sent to #general', "← everyone in the room sees it at once"],
    href: work("sangam", "Socket.IO in Sangam"),
  },
  FastAPI: {
    logos: ["fastapi"],
    act: "type",
    doing: "writing a typed Python endpoint",
    file: "main.py",
    mode: "code",
    code: `from fastapi import FastAPI

app = FastAPI()

@app.get("/stations/{sid}")
def station(sid: int):
    return {"id": sid, "status": "online"}`,
    out: ["GET /stations/7  200 OK", '{"id":7,"status":"online"}'],
    href: work("prithvinet", "FastAPI in PrithviNet"),
  },
  "IMAP / email parsing": {
    logos: ["pencil:mail"],
    act: "type",
    doing: "turning order emails into orders",
    file: "inbox.ts",
    mode: "code",
    code: `for await (const mail of client.fetch("1:*", { source: true })) {
  const order = parseOrder(mail.source);
  if (order) await saveOrder(order);
}`,
    out: ["mail in → order parsed → saved"],
    href: work("trackza", "Email orders in TrackZa"),
  },
  "REST APIs": {
    logos: ["pencil:rest"],
    act: "think",
    doing: "sketching a clean API",
    file: "routes.md",
    mode: "doc",
    code: `GET     /api/orders       list them
POST    /api/orders       create one
PATCH   /api/orders/:id   change one
DELETE  /api/orders/:id   remove one`,
    out: ["POST /api/orders → 201 Created"],
  },

  /* ---------------------------------------------------------- databases */
  PostgreSQL: {
    logos: ["postgresql"],
    act: "think",
    doing: "locking each tenant into its own rows",
    file: "0007_rls.sql",
    mode: "code",
    code: `ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_only ON orders
  USING (tenant_id = current_setting('app.tenant')::uuid);`,
    out: ["-- every restaurant now sees only its own orders"],
    href: work("trackza", "Row-level security in TrackZa"),
  },
  Supabase: {
    logos: ["supabase"],
    act: "type",
    doing: "fetching the latest posts",
    file: "feed.ts",
    mode: "code",
    code: `const { data, error } = await supabase
  .from("posts")
  .select("id, title")
  .order("created_at", { ascending: false })
  .limit(5);`,
    out: ["5 rows, newest first"],
    href: work("sangam", "Supabase in Sangam"),
  },
  "Drizzle ORM": {
    logos: ["drizzle"],
    act: "type",
    doing: "describing a table in TypeScript",
    file: "schema.ts",
    mode: "code",
    code: `export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull(),
  total: integer("total").notNull(),
});`,
    out: ["$ drizzle-kit generate", "✓ migration written"],
    href: work("trackza", "Drizzle in TrackZa"),
  },
  SQLite: {
    logos: ["sqlite"],
    act: "type",
    doing: "saving stock with no internet at all",
    file: "stock.js",
    mode: "code",
    code: `const db = new Database("rms.db");

db.prepare("INSERT INTO stock (item, qty) VALUES (?, ?)")
  .run("Paneer", 12);`,
    out: ["saved on this computer, offline"],
    href: work("rms", "SQLite in RMS"),
  },
  MongoDB: {
    logos: ["mongodb"],
    act: "type",
    doing: "storing a document",
    file: "users.js",
    mode: "code",
    code: `await db.collection("users").insertOne({ name: "Arpit" });
const n = await db.collection("users").countDocuments();
console.log(n);`,
    out: ["1"],
  },

  /* ---------------------------------------------------------- tools */
  "Git · GitHub": {
    logos: ["git", "github"],
    act: "type",
    doing: "opening a pull request",
    file: "zsh",
    mode: "shell",
    code: `$ git switch -c feat/export
$ git commit -am "Add export button"
$ git push -u origin feat/export
$ gh pr create --fill`,
    out: ["✓ Pull request opened"],
  },
  "VS Code": {
    logos: ["vscode"],
    act: "type",
    doing: "flying through the editor",
    file: "shortcuts",
    mode: "doc",
    code: `⌘P     open any file
⌘⇧F    search the whole project
F2     rename a symbol everywhere
⌥↑     move a line up`,
    out: ["that's most of the day, really"],
  },
  Vitest: {
    logos: ["vitest"],
    act: "think",
    doing: "proving one tenant can't see another",
    file: "rls.test.ts",
    mode: "code",
    code: `test("a tenant only sees its own orders", async () => {
  const rows = await asTenant("A").select().from(orders);
  expect(rows.every((r) => r.tenantId === "A")).toBe(true);
});`,
    out: ["✓ rls.test.ts (1 test)", "Test Files  1 passed"],
    href: work("trackza", "Tests in TrackZa"),
  },
  Vercel: {
    logos: ["vercel"],
    act: "type",
    doing: "shipping to production",
    file: "zsh",
    mode: "shell",
    code: `$ vercel --prod`,
    out: ["Building…", "✓ Production deployment ready"],
    href: work("trackza", "TrackZa's live demo"),
  },
  Capacitor: {
    logos: ["capacitor"],
    act: "type",
    doing: "turning a web app into an Android app",
    file: "zsh",
    mode: "shell",
    code: `$ npm run build
$ npx cap sync android
$ npx cap open android`,
    out: ["✓ Android project updated"],
    href: work("sangam", "Sangam on Android"),
  },
  Zod: {
    logos: ["zod"],
    act: "type",
    doing: "refusing bad input at the door",
    file: "order.schema.ts",
    mode: "code",
    code: `const Order = z.object({
  item: z.string().min(1),
  qty: z.number().int().positive(),
});

Order.parse({ item: "Tea", qty: -2 });`,
    out: ["ZodError: qty: Number must be greater than 0"],
  },

  /* ---------------------------------------------------------- web3 */
  Soroban: {
    logos: ["stellar", "rust"],
    act: "think",
    doing: "running the contract's tests",
    file: "zsh",
    mode: "shell",
    code: `$ cargo test`,
    out: ["running 10 tests", "test result: ok. 10 passed; 0 failed"],
    href: work("timelock", "TimeLock's contract"),
  },
  "Stellar SDK · Freighter": {
    logos: ["stellar", "pencil:wallet"],
    act: "type",
    doing: "connecting a wallet",
    file: "wallet.ts",
    mode: "code",
    code: `const { address } = await requestAccess();
const signed = await signTransaction(xdr, {
  networkPassphrase: Networks.TESTNET,
});`,
    out: ["wallet connected · testnet"],
    href: work("timelock", "Wallets in TimeLock"),
  },
  "Midnight Compact": {
    logos: ["pencil:moon"],
    act: "think",
    doing: "sealing a bid so nobody can peek",
    file: "auction.compact",
    mode: "code",
    code: `witness secretBid(): Uint<64>;

export circuit commitBid(): [] {
  const bid = secretBid();
  assert(bid > 0, "Bid must be positive");
  commitment = disclose(persistentHash<Uint<64>>(bid));
}`,
    out: ["only the hash goes public; the bid stays secret"],
    href: work("midnight-nft-auction", "Midnight NFT Auction"),
  },

  /* ---------------------------------------------------------- CS */
  "Data structures & algorithms": {
    logos: ["pencil:tree"],
    act: "think",
    doing: "halving the problem until it's solved",
    file: "search.py",
    mode: "code",
    code: `def binary_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9], 7))`,
    out: ["3"],
  },
  "Object-oriented programming": {
    logos: ["pencil:classes"],
    act: "think",
    doing: "modelling things as objects",
    file: "shapes.ts",
    mode: "code",
    code: `abstract class Shape {
  abstract area(): number;
}

class Circle extends Shape {
  constructor(private r: number) { super(); }
  area() { return Math.PI * this.r ** 2; }
}

console.log(new Circle(1).area().toFixed(2));`,
    out: ["3.14"],
  },
  DBMS: {
    logos: ["pencil:table"],
    act: "think",
    doing: "normalising a schema",
    file: "schema.sql",
    mode: "code",
    code: `CREATE TABLE tenants (id uuid PRIMARY KEY);

CREATE TABLE orders (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants (id)
);`,
    out: ["-- one fact, one place, linked by keys"],
    href: work("trackza", "TrackZa's schema"),
  },

  /* ---------------------------------------------------------- design */
  Illustration: {
    logos: ["pencil:brush"],
    act: "draw",
    doing: "drawing Milo, Wordoo's fox",
    file: "milo.png",
    mode: "doc",
    code: "",
    live: "milo",
    href: work("wordoo", "48 drawings for Wordoo"),
    fine: "The pencil sketch is a warm-up drawn for this page. The finished Milo is my own drawing from Wordoo.",
  },
  "Branding & launch material": {
    logos: ["pencil:megaphone"],
    act: "draw",
    doing: "laying out a launch poster",
    file: "launch-poster.fig",
    mode: "doc",
    code: "",
    live: "poster",
    fine: "A layout sketch made for this page. The real launch material was made at SIGMOYD.",
  },
  "Product writing": {
    logos: ["pencil:pen"],
    act: "type",
    doing: "writing words people actually read",
    file: "launch-copy.md",
    mode: "doc",
    code: `# Say the one thing

Lead with what changes for the reader.
Cut every word that doesn't earn its place.
End with one clear next step.`,
  },
};
