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

// GitHub Pages serves /work from work.html, but /work/ (and every other path with a trailing
// slash) looks for work/index.html and gets the 404 page. A tiny script at the very top of
// 404.html sends such a visit to the same address without the slash, keeping ?query and #hash.
// A real page never reaches 404.html, and a missing one without the slash just lands here again,
// so it cannot loop.
const notFound = path.join(out, "404.html");
const fix = `<script>(function(l){var p=l.pathname;if(p.length>1&&p.slice(-1)==="/"){l.replace(p.replace(/\\/+$/,"")+l.search+l.hash)}})(location)</script>`;
const h = readFileSync(notFound, "utf8");
if (!h.includes(fix)) {
  writeFileSync(notFound, h.replace(/<head>/, "<head>" + fix));
  console.log("postbuild: 404.html drops a trailing slash");
}
