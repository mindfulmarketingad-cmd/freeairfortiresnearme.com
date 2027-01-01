import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, normalize } from "node:path";
import { DIRECTIONS_SCRIPT } from "../lib/directions-script.js";
import { displayFieldValues, isMissingValue, sanitizeHours, sanitizeLocation } from "../lib/missing.js";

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
  for (const field of ["name", "city", "state", "stateCode", "lat", "lng", "lastChecked", "id"]) {
    if (loc[field] == null || loc[field] === "") fail(`missing ${field} on ${loc.name}`);
  }
  if (typeof loc.notes !== "string") fail(`notes must be a string on ${loc.name}`);
  if (/Listed in Google Maps results/.test(loc.notes)) fail(`boilerplate note on ${loc.name}`);
  const clean = sanitizeLocation(loc);
  for (const value of displayFieldValues(clean)) {
    if (typeof value === "string" && value.trim() && isMissingValue(value)) {
      fail(`missing-value token survived sanitizing on ${loc.name}: ${JSON.stringify(value)}`);
    }
  }
  if (clean.hours) {
    const hours = sanitizeHours(clean.hours);
    for (const ranges of Object.values(hours || {})) {
      for (const range of ranges) {
        if (isMissingValue(range)) fail(`missing-value hours token on ${loc.name}: ${JSON.stringify(range)}`);
      }
    }
  }
  for (const field of ["address", "county", "postalCode", "phone", "website", "notes"]) {
    const value = loc[field];
    if (typeof value === "string" && value.trim() && isMissingValue(value)) {
      fail(`dataset ${field} is a missing-value token on ${loc.name}: ${JSON.stringify(value)}`);
    }
  }
  if (loc.airStatus === "paid") fail(`paid listing kept: ${loc.name}`);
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
if (!home.includes("https://tiles.openfreemap.org")) fail("homepage is missing the OpenFreeMap preconnect");
if (home.includes("basemaps.cartocdn.com")) fail("homepage still preconnects to CARTO basemap tiles");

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

const year = String(new Date().getFullYear());
function pageH1(file) {
  const html = readFileSync(file, "utf8");
  return (html.match(/<h1[^>]*>(.*?)<\/h1>/is)?.[1] || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');
}
function expectPattern(file, label) {
  if (!existsSync(file)) {
    fail(`missing programmatic page ${label}`);
    return;
  }
  const heading = pageH1(file);
  if (!heading.includes("Free Air For Tires") || !heading.includes(year) || !heading.includes("Updated")) {
    fail(`title pattern missing on ${label}: ${heading.slice(0, 140)}`);
  }
}

const stateNames = new Map();
const cityKeys = new Map();
for (const loc of locations) {
  stateNames.set(loc.stateSlug, loc.state);
  const key = `${loc.stateSlug}/${loc.citySlug}`;
  if (!cityKeys.has(key)) cityKeys.set(key, `${loc.city}, ${loc.stateCode}`);
}
for (const [slug, name] of stateNames) {
  const file = join(out, "states", slug, "index.html");
  expectPattern(file, `state ${slug}`);
  if (existsSync(file) && !pageH1(file).includes(name)) fail(`state name missing in h1 ${slug}`);
}
for (const [key, label] of cityKeys) {
  const file = join(out, "states", key, "index.html");
  expectPattern(file, `city ${key}`);
  if (existsSync(file) && !pageH1(file).includes(label.split(",")[0])) fail(`city name missing in h1 ${key}`);
}
for (const slug of ["northeast", "southeast", "midwest", "southwest", "west"]) {
  const file = join(out, "regions", slug, "index.html");
  expectPattern(file, `region ${slug}`);
  const url = `${origin}/regions/${slug}/`;
  if (!locs.includes(url)) fail(`region missing from sitemap: ${slug}`);
}
if (!locs.includes(`${origin}/regions/`)) fail("regions hub missing from sitemap");
if (!locs.includes(`${origin}/free-air/`)) fail("free-air hub missing from sitemap");
if (!locs.includes(`${origin}/zips/`)) fail("zip hub missing from sitemap");
if (!existsSync(join(out, "states", "california", "free", "index.html"))) fail("California free-air page missing");
if (!existsSync(join(out, "states", "connecticut", "free", "index.html"))) fail("Connecticut free-air page missing");
expectPattern(join(out, "free-air", "index.html"), "free-air hub");

const parts = (url) => new URL(url).pathname.split("/").filter(Boolean);
const placeUrls = locs.filter((url) => {
  const bits = parts(url);
  return bits.length === 4 && bits[0] === "states";
});
if (placeUrls.length < locations.length) fail(`expected one place page per listing in the sitemap, got ${placeUrls.length}`);
const samplePlace = placeUrls[0];
if (samplePlace) {
  const html = readFileSync(urlToFile(samplePlace), "utf8");
  if (!html.includes("place-map") || !html.includes("Get directions")) {
    fail(`listing minimap missing on ${samplePlace}`);
  }
  if (!/aria-label="Map of [^"]+"/.test(html) && !/title="Map of [^"]+"/.test(html)) {
    fail(`listing minimap is missing a descriptive label on ${samplePlace}`);
  }
  const directions = [...html.matchAll(/<a\b[^>]*\bdata-directions\b[^>]*>/gi)];
  if (directions.length < 2) fail(`listing page is missing directions data attributes on ${samplePlace}`);
  for (const tag of directions) {
    if (!/href="https:\/\/www\.google\.com\/maps\/dir\/\?api=1&amp;destination=/.test(tag[0])
      && !/href="https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/.test(tag[0])) {
      fail(`listing directions href is not the Google Maps URL on ${samplePlace}: ${tag[0]}`);
    }
    if (!/\bdata-lat="[^"]+"/.test(tag[0]) || !/\bdata-lng="[^"]+"/.test(tag[0])) {
      fail(`listing directions link is missing coordinates on ${samplePlace}`);
    }
  }
  if (!html.includes("MacIntel") || !html.includes("maps.apple.com/?daddr=")) {
    fail(`directions script missing on ${samplePlace}`);
  }
}
const zipUrls = locs.filter((url) => /^\/zips\/\d{5}\/$/.test(new URL(url).pathname));
if (zipUrls.length < 200) fail(`expected ZIP pages in the sitemap, got ${zipUrls.length}`);
const sampleZip = zipUrls[0];
if (sampleZip) expectPattern(urlToFile(sampleZip), "zip sample");

function decodeHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}
function metaContent(html, name) {
  const match = html.match(new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`, "i"))
    || html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:name|property)="${name}"`, "i"));
  return decodeHtml(match?.[1] || "");
}
const titleCounts = new Map();
let longDescriptions = 0;
let grammarHits = 0;
const grammar = /\b1 (?:tire shops|gas stations|places|cities|stops|locations|listings|other stops)\b/i;
for (const loc of locs) {
  const file = urlToFile(loc);
  const html = readFileSync(file, "utf8");
  const title = decodeHtml((html.match(/<title>(.*?)<\/title>/is) || [])[1] || "");
  const description = metaContent(html, "description");
  const h1s = html.match(/<h1[\s>]/gi) || [];
  const canonical = (html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) || html.match(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i) || [])[1] || "";
  if (!title) fail(`missing title ${loc}`);
  if (h1s.length !== 1) fail(`expected one h1 on ${loc}, found ${h1s.length}`);
  if (!canonical.startsWith(origin)) fail(`canonical off-site or missing ${loc}: ${canonical}`);
  if (!metaContent(html, "og:title")) fail(`missing og:title ${loc}`);
  if (!metaContent(html, "twitter:title")) fail(`missing twitter:title ${loc}`);
  if (description.length > 160) longDescriptions += 1;
  if (grammar.test(description) || grammar.test(title) || grammar.test(pageH1(file))) grammarHits += 1;
  if (/\d{4}-\d{2}-\d{2}/.test(description)) fail(`ISO date in description ${loc}`);
  titleCounts.set(title, (titleCounts.get(title) || 0) + 1);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const block of ld) {
    try { JSON.parse(block[1]); } catch { fail(`invalid JSON-LD ${loc}`); }
  }
}
const duplicateTitles = [...titleCounts.entries()].filter(([, count]) => count > 1);
if (duplicateTitles.length) {
  fail(`${duplicateTitles.length} duplicate titles, e.g. ${duplicateTitles[0][0]} (${duplicateTitles[0][1]})`);
}
if (longDescriptions) fail(`${longDescriptions} meta descriptions are over 160 characters`);
if (grammarHits) fail(`${grammarHits} singular/plural grammar issues in titles or descriptions`);
const robots = readFileSync(join(out, "robots.txt"), "utf8");
if (!robots.includes(`${origin}/sitemap.xml`)) fail("robots.txt is missing the canonical sitemap");
const freeSample = readFileSync(join(out, "states", "california", "free", "index.html"), "utf8");
if (/in California free air/i.test(freeSample)) fail("California free-air title is still awkward");

let doublePeriods = 0;
let mojibakePages = 0;
const mojibake = /â€|Ã©|Ã¨|Ã±|Ã¡|Ã¼|Ã¶/;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const title = decodeHtml((html.match(/<title>(.*?)<\/title>/is) || [])[1] || "");
  const description = metaContent(html, "description");
  const heading = pageH1(file);
  const visible = decodeHtml(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
  if (title.includes("..") || description.includes("..") || heading.includes("..") || visible.includes("..")) {
    doublePeriods += 1;
    if (doublePeriods <= 3) fail(`double period in ${file.replace(out, "")}`);
  }
  if (mojibake.test(html)) {
    mojibakePages += 1;
    if (mojibakePages <= 3) fail(`mojibake in ${file.replace(out, "")}`);
  }
  const missingToken = /(?:·|&middot;|&#183;)\s*(?:<!-- -->)?\s*(None|nan|null|undefined)\b/i;
  if (missingToken.test(html) || missingToken.test(visible)) {
    fail(`missing-value token rendered in ${file.replace(out, "")}`);
  }
}
if (doublePeriods > 3) fail(`${doublePeriods} pages still contain a double period`);
if (mojibakePages > 3) fail(`${mojibakePages} pages still contain mojibake`);

const placeMapSource = readFileSync(join(root, "lib", "place-map.js"), "utf8");
if (!placeMapSource.includes("https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}")) {
  fail("listingDirectionsHref must keep the Google Maps coordinates URL");
}
if (!placeMapSource.includes("encodeURIComponent(query)")) {
  fail("listingDirectionsHref must fall back to an encoded address");
}
if (!DIRECTIONS_SCRIPT.includes("MacIntel") || !DIRECTIONS_SCRIPT.includes("maxTouchPoints") || !DIRECTIONS_SCRIPT.includes("maps.apple.com/?daddr=")) {
  fail("directions script must detect iPadOS and rewrite to Apple Maps");
}
if (!DIRECTIONS_SCRIPT.includes("data-lat") || !DIRECTIONS_SCRIPT.includes("data-address") || !DIRECTIONS_SCRIPT.includes("removeAttribute(\"target\")")) {
  fail("directions script must read data attributes and drop target on mobile");
}
if (!home.includes("MacIntel") || !home.includes("maps.apple.com/?daddr=")) {
  fail("homepage is missing the directions script");
}

let directionsLinks = 0;
let googleDirections = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const tags = [...html.matchAll(/<a\b[^>]*\bdata-directions\b[^>]*>/gi)];
  directionsLinks += tags.length;
  for (const tag of tags) {
    if (/google\.com\/maps\/dir\/\?api=1/.test(tag[0])) googleDirections += 1;
    else fail(`directions link lost the Google Maps href in ${file.replace(out, "")}`);
    if (/maps\.apple\.com/.test(tag[0])) fail(`static directions href should stay on Google Maps in ${file.replace(out, "")}`);
  }
  if (/google\.com\/maps\/dir\/\?api=1/.test(html) && !html.includes("data-directions") && />(?:Directions|Get directions)</.test(html)) {
    fail(`directions link missing data-directions in ${file.replace(out, "")}`);
  }
}
if (directionsLinks < locations.length) fail(`expected directions links on listing pages, found ${directionsLinks}`);
if (googleDirections !== directionsLinks) fail("every static directions link must keep the Google Maps href");

function walkExt(dir, ext, files = []) {
  if (!existsSync(dir)) return files;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walkExt(path, ext, files);
    else if (name.endsWith(ext)) files.push(path);
  }
  return files;
}
const builtJs = walkExt(join(out, "_next"), ".js").map((file) => readFileSync(file, "utf8")).join("\n");
if (!builtJs.includes("https://tiles.openfreemap.org/styles/liberty")) {
  fail("built JavaScript is missing the OpenFreeMap Liberty style");
}
if (builtJs.includes("basemaps.cartocdn.com") || builtJs.includes("carto.com/attributions")) {
  fail("built JavaScript still requests CARTO basemap tiles");
}
if (!/openstreetmap\.org\/copyright/i.test(builtJs)) fail("built JavaScript is missing the OpenStreetMap attribution link");

if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  console.error(`${errors.length} validation error(s)`);
  process.exit(1);
}
console.log(`ok: ${locations.length} listings, ${locs.length} sitemap urls, ${htmlFiles.length} html files, ${directionsLinks} directions links`);
