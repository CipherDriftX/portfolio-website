#!/usr/bin/env node
// The visitor funnel from Vercel Web Analytics: who came, from where, how far
// they read the home page, and who clicked to email. Needs the Vercel CLI
// logged in (`npx vercel login` once). Usage:
//   node scripts/funnel.mjs            last 7 days
//   node scripts/funnel.mjs 30d        any --since value the CLI takes
// Steps come from src/components/Funnel.astro: /_go/* clicks, /_seen/* sections.
import { execFileSync } from "node:child_process";

const since = process.argv[2] || "7d";
const PROJECT = "portfolio-website";
const REAL = "NOT requestPath:/_*";

function metrics(args) {
  const out = execFileSync(
    "npx",
    ["-y", "vercel@latest", "metrics", "vercel.analytics.page_view.count", ...args,
      "--since", since, "--project", PROJECT, "-e", "production", "--format=json"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
  );
  const json = JSON.parse(out.slice(out.indexOf("{")));
  if (json.error) throw new Error(json.error.message);
  return json.summary || [];
}
const value = (row) => Number(Object.entries(row).find(([k]) => k.startsWith("vercel_"))?.[1] ?? 0);
const total = (args) => value(metrics(args)[0] || {});
const byGroup = (args, key) => Object.fromEntries(metrics(args).map((r) => [r[key] || "(none)", value(r)]));

const visitors = total(["--aggregation", "unique/visitorId", "--query", REAL]);
const views = total(["--query", REAL]);
const oneOnly = total(["--aggregation", "singleton/visitorId", "--query", REAL]);
const home = total(["--aggregation", "unique/visitorId", "--query", 'requestPath:"/"']);
const steps = byGroup(["--aggregation", "unique/visitorId", "--query", "requestPath:/_*", "--group-by", "requestPath"], "requestPath");
const refs = byGroup(["--query", REAL, "--group-by", "referrerHostname", "--limit", "8"], "referrerHostname");
const pages = byGroup(["--query", REAL, "--group-by", "requestPath", "--limit", "8"], "requestPath");

const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : "-");
const step = (p) => steps[p] || 0;
const emailed = step("/_go/email") + step("/_go/email-copy");

const rows = [
  ["Visitors", visitors, ""],
  ["Landed on or opened the home page", home, pct(home, visitors)],
  ["Home: reached Work", step("/_seen/work"), pct(step("/_seen/work"), home)],
  ["Home: reached About", step("/_seen/about"), pct(step("/_seen/about"), home)],
  ["Home: reached Contact (page end)", step("/_seen/contact"), pct(step("/_seen/contact"), home)],
  ["Saw one page only", oneOnly, pct(oneOnly, visitors)],
  ["Clicked the email link", step("/_go/email"), pct(step("/_go/email"), visitors)],
  ["Copied the email", step("/_go/email-copy"), pct(step("/_go/email-copy"), visitors)],
  ["Opened LinkedIn", step("/_go/linkedin"), pct(step("/_go/linkedin"), visitors)],
  ["Opened GitHub", step("/_go/github"), pct(step("/_go/github"), visitors)],
  ["Opened X", step("/_go/x"), pct(step("/_go/x"), visitors)],
  ["Opened a CV PDF", step("/_go/cv-pdf"), pct(step("/_go/cv-pdf"), visitors)],
];

const lines = [
  `## Funnel, last ${since}, www.aryanhaghighi.com`,
  "",
  `${views} page views from ${visitors} visitors. Email intent (click or copy): **${emailed}** (${pct(emailed, visitors)} of visitors). Unique visitors per step; one visitor can do several.`,
  "",
  "| Step | Visitors | Share |",
  "|---|---|---|",
  ...rows.map(([a, b, c]) => `| ${a} | ${b} | ${c} |`),
  "",
  "| Came from | Views |",
  "|---|---|",
  ...Object.entries(refs).map(([k, v]) => `| ${k} | ${v} |`),
  "",
  "| Page | Views |",
  "|---|---|",
  ...Object.entries(pages).map(([k, v]) => `| ${k} | ${v} |`),
  "",
  "Source: Vercel Web Analytics (production, bots removed by Vercel). Clicks and sections are counted since 2026-12-23.",
];
console.log(lines.join("\n"));
