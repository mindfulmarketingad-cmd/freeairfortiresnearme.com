import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, normalize } from "node:path";

const root = process.cwd();
const out = join(root, "out");
const origin = "https://www.freeairfortiresnearme.com";
const errors = [];

function fail(message) {
  errors.push(message);
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (name.endsWith(".html")) files.push(path);
  }
  return files;
}

function urlToFile(url) {
  const parsed = new URL(url, origin);
  let path = decodeURIComponent(parsed.pathname);
  if (path.endsWith("/")) path += "index.html";
  else if (!path.split("/").pop().includes(".")) path += "/index.html";
  const file = normalize(join(out, path));
  if (!file.startsWith(out)) return "";
  return file;
}

const ads = readFileSync(join(root, "public", "ads.txt"), "utf8").trim();
const adsLines = ads.split(/\r?\n/).filter(Boolean);
if (adsLines.length !== 1 || adsLines[0] !== "google.com, pub-9332749804326149, DIRECT, f08c47fec0942fa0") {
  fail(`ads.txt must be exactly the AdSense line, found: ${JSON.stringify(ads)}`);
}

const data = JSON.parse(readFileSync(join(root, "data", "locations.json"), "utf8"));
const locations = data.locations;
if (!Array.isArray(locations) || locations.length < 2000) fail("expected at least 2000 listings");
const ids = new Set();
for (const loc of locations) {
  if (loc.status === "CLOSED_PERMANENTLY") fail(`closed listing kept: ${loc.name}`);
  if (!["outscraper", "osm", "chain"].includes(loc.source)) fail(`bad source on ${loc.name}`);
  for (const field of ["name", "city", "state", "stateCode", "lat", "lng", "notes", "lastChecked", "id"]) {
    if (loc[field] == null || loc[field] === "") fail(`missing ${field} on ${loc.name}`);
  }
  if (ids.has(loc.id)) fail(`duplicate id ${loc.id}`);
  ids.add(loc.id);
}

const home = readFileSync(join(out, "index.html"), "utf8");
if (!/free air for tires near me/i.test(home.match(/<h1[^>]*>(.*?)<\/h1>/is)?.[1] || "")) {
  fail("homepage h1 must contain the main keyword");
}
if (!home.includes("Free Air for Tires Near Me")) fail("homepage title or brand text missing");
if (!home.includes('name="google-adsense-account"') || !home.includes("ca-pub-9332749804326149")) {
  fail("AdSense account meta tag missing");
}
if (!home.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9332749804326149")) {
  fail("AdSense script missing");
}
if (!/<a[^>]*href="\/"[^>]*>\s*Home\s*<\/a>/i.test(home)) fail("visible Home link missing");
if (!home.includes('rel="canonical" href="https://www.freeairfortiresnearme.com/"') && !home.includes('rel="canonical" href="https://www.freeairfortiresnearme.com"')) {
  fail("homepage canonical missing");
}

const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
if (locs.length < 50) fail("sitemap is unexpectedly small");
const sitemapFiles = new Set();
for (const loc of locs) {
  if (!loc.startsWith(origin)) fail(`sitemap URL is off-site: ${loc}`);
  const file = urlToFile(loc);
  if (!file || !existsSync(file)) {
    fail(`sitemap lists a missing page: ${loc}`);
    continue;
  }
  sitemapFiles.add(file);
  const html = readFileSync(file, "utf8");
  if (/noindex/i.test(html)) fail(`sitemap includes a noindex page: ${loc}`);
}

const htmlFiles = walk(out);
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const noindex = /noindex/i.test(html);
  if (!noindex && !sitemapFiles.has(file) && !file.endsWith(`${join("out", "404.html")}`) && !file.endsWith("404.html")) {
    fail(`indexable page missing from sitemap: ${file}`);
  }
  const refs = [
    ...html.matchAll(/\b(?:href|src)="([^"]+)"/g),
  ].map((match) => match[1]);
  for (const ref of refs) {
    if (ref.startsWith("#") || ref.startsWith("mailto:") || ref.startsWith("tel:") || ref.startsWith("data:")) continue;
    let absolute = ref;
    if (ref.startsWith("//")) continue;
    if (/^https?:\/\//i.test(ref)) {
      if (!ref.startsWith(origin)) continue;
      absolute = ref;
    } else if (ref.startsWith("/")) {
      absolute = origin + ref;
    } else continue;
    const pathOnly = absolute.split("#")[0].split("?")[0];
    const target = urlToFile(pathOnly);
    if (!target || !existsSync(target)) fail(`broken internal link ${ref} in ${file.replace(root, "")}`);
  }
}

const thin = locations.reduce((map, loc) => {
  const key = `${loc.stateSlug}/${loc.citySlug}`;
  map.set(key, (map.get(key) || 0) + 1);
  return map;
}, new Map());
for (const [key, count] of thin) {
  if (count >= 3) continue;
  const url = `${origin}/states/${key}/`;
  if (locs.includes(url)) fail(`thin city in sitemap: ${url}`);
}

if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  console.error(`${errors.length} validation error(s)`);
  process.exit(1);
}
console.log(`ok: ${locations.length} listings, ${locs.length} sitemap urls, ${htmlFiles.length} html files`);
