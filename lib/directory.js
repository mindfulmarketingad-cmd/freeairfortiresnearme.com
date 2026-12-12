import { BRANDS } from "./brands";
import { brandList, locations, states } from "./catalog";
import { plural } from "./format";
import { MIN_INDEX } from "./site";

/** Build-time year so titles roll forward on the next export. */
export function directoryYear() {
  return new Date().getFullYear();
}

export function directoryTitle(place) {
  return `Free Air For Tires in ${place} ${directoryYear()} Updated`;
}

export function regionTitle(name) {
  return `Free Air For Tires in the ${name} ${directoryYear()} Updated`;
}

export function freeStateTitle(name) {
  return `Free Air For Tires in ${name}: Free Locations ${directoryYear()} Updated`;
}

/** Consumer regions. Every state code in the export belongs to one. */
export const REGIONS = [
  {
    slug: "northeast",
    name: "Northeast",
    covers: "New England and the Mid-Atlantic, from Maine through Pennsylvania",
    codes: ["CT", "ME", "MA", "NH", "NJ", "NY", "PA", "RI", "VT"],
  },
  {
    slug: "southeast",
    name: "Southeast",
    covers: "the South Atlantic and the inland South, including Washington, D.C.",
    codes: ["AL", "AR", "DE", "DC", "FL", "GA", "KY", "LA", "MD", "MS", "NC", "SC", "TN", "VA", "WV"],
  },
  {
    slug: "midwest",
    name: "Midwest",
    covers: "the Great Lakes and the Plains, from Ohio through the Dakotas and Kansas",
    codes: ["IL", "IN", "IA", "KS", "MI", "MN", "MO", "NE", "ND", "OH", "SD", "WI"],
  },
  {
    slug: "southwest",
    name: "Southwest",
    covers: "Arizona, New Mexico, Oklahoma, and Texas",
    codes: ["AZ", "NM", "OK", "TX"],
  },
  {
    slug: "west",
    name: "West",
    covers: "the Mountain states, the Pacific coast, Alaska, and Hawaii",
    codes: ["AK", "CA", "CO", "HI", "ID", "MT", "NV", "OR", "UT", "WA", "WY"],
  },
];

const CODE_TO_REGION = new Map();
for (const region of REGIONS) {
  for (const code of region.codes) CODE_TO_REGION.set(code, region);
}

export function regionForCode(code) {
  return CODE_TO_REGION.get(code) || null;
}

export function regionStates(region) {
  const codes = new Set(region.codes);
  return states.filter((state) => codes.has(state.code));
}

export function regionLocations(region) {
  return regionStates(region).flatMap((state) => state.locations);
}

export function coveragePhrase() {
  const stateOnly = states.filter((state) => state.code !== "DC").length;
  const dc = states.some((state) => state.code === "DC");
  return dc ? `${stateOnly} states and Washington, D.C.` : `${stateOnly} states`;
}

const FREE_AIR = new Set(["confirmed", "chain", "law"]);

export function isFreeAir(loc) {
  return FREE_AIR.has(loc.airStatus);
}

export function statusCounts(list) {
  const counts = { confirmed: 0, chain: 0, law: 0, tire: 0, unconfirmed: 0 };
  for (const loc of list) {
    if (counts[loc.airStatus] != null) counts[loc.airStatus] += 1;
  }
  return counts;
}

function statusClauses(list) {
  const counts = statusCounts(list);
  const parts = [];
  if (counts.confirmed) {
    parts.push(plural(counts.confirmed, "place whose listing says the air is free", "places whose listing says the air is free"));
  }
  if (counts.chain) {
    parts.push(plural(counts.chain, "place at a chain with a published free-air policy", "places at a chain with a published free-air policy"));
  }
  if (counts.law) parts.push(plural(counts.law, "place covered by state law", "places covered by state law"));
  if (counts.tire) parts.push(`${plural(counts.tire, "tire shop", "tire shops")}, where staff usually check pressure`);
  if (counts.unconfirmed) parts.push(plural(counts.unconfirmed, "place still unconfirmed", "places still unconfirmed"));
  return parts;
}

export function summarizeStatuses(list) {
  return statusClauses(list).join("; ");
}

export function directorySummary(list, subject) {
  const noun = list.length === 1 ? "place" : "places";
  const parts = statusClauses(list);
  const breakdown = parts.length ? `: ${parts.join("; ")}` : "";
  return `${subject} has ${list.length.toLocaleString("en-US")} ${noun}${breakdown}.`;
}

export function regionIntro(region, list) {
  const noun = list.length === 1 ? "place" : "places";
  const parts = statusClauses(list);
  const breakdown = parts.length ? `: ${parts.join("; ")}` : "";
  return `The ${region.name} covers ${region.covers}, with ${list.length.toLocaleString("en-US")} ${noun}${breakdown}.`;
}

const CHAIN_NAMES = new Map(BRANDS.map((brand) => [brand.id, brand.name]));
const CHAIN_PAGES = new Set(brandList().map((brand) => brand.id));

export function chainsIn(list) {
  const counts = new Map();
  for (const loc of list) {
    if (!loc.chain || !CHAIN_PAGES.has(loc.chain)) continue;
    counts.set(loc.chain, (counts.get(loc.chain) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, name: CHAIN_NAMES.get(id) || id, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function slugify(value) {
  const slug = String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || "place";
}

const slugById = new Map();
const placeByPath = new Map();

const nameBuckets = new Map();
for (const loc of locations) {
  const key = `${loc.stateSlug}/${loc.citySlug}/${slugify(loc.name)}`;
  if (!nameBuckets.has(key)) nameBuckets.set(key, []);
  nameBuckets.get(key).push(loc);
}
for (const [key, group] of nameBuckets) {
  const base = key.split("/").at(-1);
  for (const loc of group) {
    const suffix = String(loc.id).replace(/[^a-z0-9]/gi, "").slice(-8).toLowerCase();
    const slug = group.length === 1 ? base : `${base}-${suffix}`;
    slugById.set(loc.id, slug);
    placeByPath.set(`${loc.stateSlug}/${loc.citySlug}/${slug}`, loc);
  }
}

export function placeSlug(loc) {
  return slugById.get(loc.id) || "";
}

export function placePath(loc) {
  const slug = placeSlug(loc);
  if (!slug) return `/states/${loc.stateSlug}/${loc.citySlug}/#p-${loc.id}`;
  return `/states/${loc.stateSlug}/${loc.citySlug}/${slug}/`;
}

export function allPlaceParams() {
  return [...placeByPath.entries()].map(([key]) => {
    const [state, city, place] = key.split("/");
    return { state, city, place };
  });
}

export function getPlace(stateSlug, citySlug, slug) {
  return placeByPath.get(`${stateSlug}/${citySlug}/${slug}`) || null;
}

function zipGroups() {
  const groups = new Map();
  for (const loc of locations) {
    const zip = String(loc.postalCode || "");
    if (!/^\d{5}$/.test(zip)) continue;
    if (!groups.has(zip)) groups.set(zip, []);
    groups.get(zip).push(loc);
  }
  return [...groups.entries()]
    .map(([zip, list]) => ({ zip, locations: list }))
    .filter((entry) => entry.locations.length >= MIN_INDEX)
    .sort((a, b) => b.locations.length - a.locations.length || a.zip.localeCompare(b.zip));
}

export const zipPages = zipGroups();
const zipSet = new Set(zipPages.map((entry) => entry.zip));

export function hasZipPage(zip) {
  return zipSet.has(String(zip || ""));
}

export function getZip(zip) {
  return zipPages.find((entry) => entry.zip === zip) || null;
}

export function freeIn(list) {
  return list.filter(isFreeAir);
}

export function freeStatePages() {
  return states
    .map((state) => ({ state, locations: freeIn(state.locations) }))
    .filter((entry) => entry.locations.length >= MIN_INDEX);
}

export function getFreeState(slug) {
  return freeStatePages().find((entry) => entry.state.slug === slug) || null;
}

/** Order used on city pages: documented free air first, then tire shops, then unconfirmed. */
const STATUS_RANK = { confirmed: 0, chain: 1, law: 2, tire: 3, unconfirmed: 4 };

export function freeFirst(list) {
  return list
    .map((loc, index) => ({ loc, index }))
    .sort((a, b) => (STATUS_RANK[a.loc.airStatus] ?? 5) - (STATUS_RANK[b.loc.airStatus] ?? 5) || a.index - b.index)
    .map((entry) => entry.loc);
}

const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** True only when the listing's hours say "Open 24 hours" on all seven days. */
export function isOpen24h(loc) {
  const hours = loc?.hours;
  if (!hours || typeof hours !== "object") return false;
  return WEEK.every((day) => Array.isArray(hours[day]) && hours[day].some((range) => /open 24 hours/i.test(range)));
}
