import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import fs from "fs";
const routes = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/work", "/work/rms", "/about", "/journey", "/toolbox", "/achievements", "/contact"];
const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new"] });
const rows = [];
for (const r of routes) {
  for (const formFactor of ["mobile", "desktop"]) {
    const cfg = formFactor === "desktop"
      ? { extends: "lighthouse:default", settings: { formFactor: "desktop", screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } }
      : undefined;
    const res = await lighthouse("http://localhost:3012" + r, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices", "seo"] }, cfg);
    const lhr = res.lhr;
    const c = lhr.categories;
    const a = lhr.audits;
    const fails = Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== "informative" && x.scoreDisplayMode !== "notApplicable" && x.scoreDisplayMode !== "manual").map((x) => x.id);
    rows.push({ r, formFactor, perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100), lcp: a["largest-contentful-paint"].displayValue, cls: a["cumulative-layout-shift"].displayValue, tbt: a["total-blocking-time"].displayValue, fails });
    fs.writeFileSync(`lh-${formFactor}-${r.replace(/\W+/g, "_") || "home"}.json`, JSON.stringify(lhr));
  }
}
await chrome.kill();
for (const x of rows) console.log(`${x.r.padEnd(14)} ${x.formFactor.padEnd(7)} P${x.perf} A${x.a11y} BP${x.bp} SEO${x.seo}  LCP ${x.lcp}  CLS ${x.cls}  TBT ${x.tbt}  ${x.fails.join(",")}`);
