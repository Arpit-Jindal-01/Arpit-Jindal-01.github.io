// After `next build` (static export): remove the empty <meta name="next-size-adjust" content="">
// Next adds to every page, from both the HTML and the React payload. Nothing in the client reads it.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
const out = path.resolve(process.argv[2] ?? "out");
let n = 0;
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html") || f.endsWith(".txt")) {
      const s = readFileSync(p, "utf8");
      // the tag in the HTML, and the same element in the React payload (escaped inside the
      // inline scripts, plain in the .txt files used for client-side navigation)
      const t = s
        .replace(/<meta name="next-size-adjust" content=""\/?>/g, "")
        .replace(/,\[\\"\$\\",\\"meta\\",null,\{\\"name\\":\\"next-size-adjust\\",\\"content\\":\\"\\"\}\]/g, "")
        .replace(/,\["\$","meta",null,\{"name":"next-size-adjust","content":""\}\]/g, "")
        .replace(/^(\w+):\["\$","meta",null,\{"name":"next-size-adjust","content":""\}\]$/gm, "$1:null");
      if (t !== s) writeFileSync(p, t), n++;
    }
  }
};
walk(out);
console.log(`postbuild: removed next-size-adjust from ${n} pages`);
