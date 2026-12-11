/**
 * Build the slim listings dataset for FreeAirForTiresNearMe.
 *
 * Primary source: an Outscraper Google Maps export (categories
 * "Free Tire Air" and "Free Air For Tires"). The raw CSV is not
 * committed. Optional JSON in data/incoming/ is merged afterward
 * (OpenStreetMap extracts, chain-locator rows) and deduped.
 *
 *   node scripts/build-data.mjs --csv /path/to/export.csv
 *   node scripts/build-data.mjs --csv /path/to/export.csv --zcta /path/to/zcta.zip
 *   node scripts/build-data.mjs --merge data/incoming/osm.json
 *   node scripts/build-data.mjs --add-csv new-export.csv [--add-csv more.csv] --checked 2026-12-11
 *
 * --csv rebuilds from the export, then merges every data/incoming/*.json.
 * --merge keeps data/locations.json and dedupes the given files into it.
 * --add-csv keeps data/locations.json and dedupes new Outscraper exports into it,
 * reading each row exactly as --csv does (same status and free-air rules).
 * A record wins when it has more filled fields. Ties keep the Outscraper row.
 * place_id, google_id, the same normalized name within 50 meters, or the same
 * address and zip with one name a prefix of the other (within 150 meters, new
 * --add-csv rows only, so existing listings keep their pages) counts
 * as the same place.
 */

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BRANDS, airStatusFor, matchBrand, textSignals } from "../lib/brands.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LAST_CHECKED = "2026-12-10";
// Date stamped on rows read in this run. --checked YYYY-MM-DD overrides it for --add-csv runs.
let checkedOn = LAST_CHECKED;

const STATE_NAMES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const NAME_BY_STATE = Object.fromEntries(
  Object.entries(STATE_NAMES).map(([code, name]) => [name.toLowerCase(), code]),
);

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : "";
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : raw.startsWith("www.") ? `https://${raw}` : "";
  if (!withScheme) return null;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function postalCode(value) {
  let raw = String(value || "").trim();
  if (!raw) return null;
  if (/^\d+\.0$/.test(raw)) raw = raw.slice(0, -2);
  raw = raw.split("-")[0].trim();
  if (!/^\d{3,5}$/.test(raw)) return null;
  return raw.padStart(5, "0");
}

function num(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseHours(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const hours = {};
    for (const [day, ranges] of Object.entries(parsed)) {
      if (!Array.isArray(ranges)) continue;
      const clean = ranges.map((r) => String(r).trim()).filter(Boolean);
      if (clean.length) hours[day] = clean;
    }
    return Object.keys(hours).length ? hours : null;
  } catch {
    return null;
  }
}

function chainFor(name) {
  return matchBrand(name)?.id || null;
}

function shortHours(hours) {
  if (!hours || typeof hours !== "object") return "";
  const order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const label = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const groups = [];
  order.forEach((day, index) => {
    const ranges = hours[day];
    if (!ranges?.length) return;
    const text = ranges.join(", ");
    const prev = groups.at(-1);
    if (prev && prev.text === text && prev.end === index - 1) {
      prev.end = index;
    } else {
      groups.push({ start: index, end: index, text });
    }
  });
  return groups
    .map((group) => {
      const span = group.start === group.end ? label[group.start] : `${label[group.start]}–${label[group.end]}`;
      return `${span} ${group.text}`;
    })
    .join(" · ");
}

function kindFor(type, subtypes, category) {
  const text = `${type || ""} ${subtypes || ""} ${category || ""}`.toLowerCase();
  if (/\bgas station\b|truck stop/.test(text)) return "gas";
  if (/tire shop|tyre/.test(text)) return "tire";
  return "other";
}

function isPublicFuel(record) {
  if (record.kind !== "gas") return false;
  if (/costco|sam'?s club|bj'?s wholesale|cardlock|card lock/i.test(record.name)) return false;
  return true;
}

function notesFor(record) {
  const parts = [];
  if (record.status === "CLOSED_TEMPORARILY") {
    parts.push("Google lists this place as temporarily closed.");
  }
  if (record.chain === "discount-tire") {
    parts.push("Discount Tire says its stores check and top off tire pressure for free during store hours, including tires bought elsewhere.");
  } else if (record.chain === "les-schwab") {
    parts.push("Les Schwab says every location will check tire pressure and top off the air for free.");
  } else if (record.chain === "quiktrip") {
    parts.push("QuikTrip lists Free Air under Location Services on its own store pages.");
  } else if (record.chain === "costco") {
    if (/gas station/i.test(record.name)) {
      parts.push("Costco says the self-inflation station is open during gas-station hours. Fueling is for members.");
    } else if (/wholesale/i.test(record.name)) {
      parts.push("Costco warehouses are for members. A self-inflation station is described for locations with a Tire Center.");
    } else {
      parts.push("Costco’s Tire Center FAQ says there is a self-inflation station open during gas-station hours. Membership applies.");
    }
  } else if (record.chain === "stewarts") {
    parts.push("Stewart’s Shops says every gas station offers free air and that no purchase is required.");
  }
  if (record.stateCode === "CA" && isPublicFuel(record)) {
    parts.push("California requires public service stations to provide free air to customers who buy fuel, during operating hours.");
  } else if (record.stateCode === "CT" && isPublicFuel(record)) {
    parts.push("Connecticut requires licensed fuel retailers to provide a free public air compressor during business hours.");
  }
  return parts.join(" ");
}

function richness(record) {
  const fields = [
    "name", "address", "city", "county", "state", "postalCode", "phone", "website",
    "rating", "reviews", "hours", "photo", "streetView", "category", "subtypes",
    "locationLink", "placeId", "googleId",
  ];
  return fields.reduce((score, key) => {
    const value = record[key];
    if (value == null || value === "") return score;
    if (typeof value === "object" && !Object.keys(value).length) return score;
    return score + 1;
  }, 0);
}

function haversineMeters(a, b) {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function normName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function bucketKey(lat, lng) {
  return `${lat.toFixed(2)}|${lng.toFixed(2)}`;
}

function mergeRecords(primary, secondary) {
  const merged = { ...primary };
  for (const [key, value] of Object.entries(secondary)) {
    const current = merged[key];
    const empty = current == null || current === "" || (typeof current === "object" && current && !Object.keys(current).length);
    if (empty && value != null && value !== "") merged[key] = value;
  }
  merged.notes = notesFor(merged);
  return merged;
}

function dedupe(records) {
  const byPlace = new Map();
  const byGoogle = new Map();
  const buckets = new Map();
  const output = [];

  function index(record, slot) {
    if (record.placeId) byPlace.set(record.placeId, slot);
    if (record.googleId) byGoogle.set(record.googleId, slot);
    const key = bucketKey(record.lat, record.lng);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(slot);
  }

  function findNameMatch(record) {
    const name = normName(record.name);
    const latBin = Number(record.lat.toFixed(2));
    const lngBin = Number(record.lng.toFixed(2));
    for (let dLat = -1; dLat <= 1; dLat += 1) {
      for (let dLng = -1; dLng <= 1; dLng += 1) {
        const slots = buckets.get(`${(latBin + dLat * 0.01).toFixed(2)}|${(lngBin + dLng * 0.01).toFixed(2)}`);
        if (!slots) continue;
        for (const slot of slots) {
          const other = output[slot];
          if (!other) continue;
          const otherName = normName(other.name);
          if (otherName === name && haversineMeters(record, other) <= 50) return slot;
          // Same street address and zip, with one name a prefix of the other
          // (e.g. "Circle K" and "Circle K | Truck Stop"), within 150 meters.
          const sameAddress =
            record.address && other.address &&
            normName(record.address) === normName(other.address) &&
            String(record.postalCode || "") === String(other.postalCode || "");
          const prefixName = otherName.startsWith(name) || name.startsWith(otherName);
          if (record._incoming && sameAddress && prefixName && haversineMeters(record, other) <= 150) return slot;
        }
      }
    }
    return -1;
  }

  for (const record of records) {
    let slot = record.placeId ? byPlace.get(record.placeId) : undefined;
    if (slot == null && record.googleId) slot = byGoogle.get(record.googleId);
    if (slot == null) {
      const named = findNameMatch(record);
      slot = named >= 0 ? named : undefined;
    }
    if (slot == null) {
      index(record, output.length);
      output.push(record);
      continue;
    }
    const existing = output[slot];
    const preferNew = richness(record) > richness(existing);
    let merged = preferNew ? mergeRecords(record, existing) : mergeRecords(existing, record);
    if (!existing._incoming && record._incoming) {
      // A listing already on the site keeps its id and URL slugs.
      merged = { ...merged, id: existing.id, stateSlug: existing.stateSlug, citySlug: existing.citySlug };
      delete merged._incoming;
    }
    output[slot] = merged;
    index(output[slot], slot);
  }
  return output.filter(Boolean).map((record) => {
    if (!record._incoming) return record;
    const { _incoming, ...rest } = record;
    return rest;
  });
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  return rows.filter((r) => r.length > 1).map((cells) => {
    const obj = {};
    header.forEach((key, index) => {
      obj[key] = cells[index] ?? "";
    });
    return obj;
  });
}

function fromOutscraper(row, dropped) {
  const status = String(row.business_status || "").trim();
  if (status === "CLOSED_PERMANENTLY") {
    dropped.closed += 1;
    return null;
  }
  if (String(row.country_code || "US").trim() && String(row.country_code).trim() !== "US") {
    dropped.country += 1;
    return null;
  }
  const name = String(row.name || "").trim();
  const lat = num(row.latitude);
  const lng = num(row.longitude);
  if (!name || lat == null || lng == null) {
    dropped.incomplete += 1;
    return null;
  }
  if (lat < 15 || lat > 72 || lng < -180 || lng > -60) {
    dropped.bounds += 1;
    return null;
  }
  let stateCode = String(row.state_code || "").trim().toUpperCase();
  if (!STATE_NAMES[stateCode]) {
    stateCode = NAME_BY_STATE[String(row.state || "").trim().toLowerCase()] || "";
  }
  if (!STATE_NAMES[stateCode]) {
    dropped.state += 1;
    return null;
  }
  const city = String(row.city || "").replace(/\s+/g, " ").trim();
  if (!city) {
    dropped.city += 1;
    return null;
  }
  const type = String(row.type || "").trim();
  if (/^postal code$/i.test(type)) {
    dropped.postalType += 1;
    return null;
  }
  const street = String(row.street || "").trim();
  const fullAddress = String(row.address || "").trim();
  const address = street || fullAddress.split(",")[0].trim();
  const rating = num(row.rating);
  const reviews = num(row.reviews);
  const query = String(row.query || "");
  const mapCategory = query.startsWith("Free Tire Air") ? "Free Tire Air" : "Free Air For Tires";
  const record = {
    id: String(row.place_id || "").trim(),
    placeId: String(row.place_id || "").trim() || null,
    googleId: String(row.google_id || "").trim() || null,
    name,
    address: address || null,
    city,
    county: String(row.county || "").trim() || null,
    state: STATE_NAMES[stateCode],
    stateCode,
    stateSlug: slugify(STATE_NAMES[stateCode]),
    citySlug: slugify(city),
    postalCode: postalCode(row.postal_code),
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    phone: String(row.phone || "").trim() || null,
    website: safeUrl(row.website),
    rating: reviews && rating != null ? Number(rating.toFixed(1)) : null,
    reviews: reviews ? Math.round(reviews) : null,
    hours: parseHours(row.working_hours),
    photo: safeUrl(row.photo),
    streetView: safeUrl(row.street_view),
    category: String(row.category || "").trim() || null,
    subtypes: String(row.subtypes || "").trim() || null,
    locationLink: safeUrl(row.location_link),
    status: status || "OPERATIONAL",
    source: "outscraper",
    lastChecked: checkedOn,
    mapCategory,
    chain: chainFor(name),
    policy: Boolean(matchBrand(name)?.policy),
    kind: kindFor(type, row.subtypes, row.category),
    airStatus: "unconfirmed",
    notes: "",
  };
  if (!record.id) {
    dropped.incomplete += 1;
    return null;
  }
  if (!record.citySlug) {
    dropped.city += 1;
    return null;
  }
  record.airStatus = airStatusFor(record, textSignals(row.description, row.reviews_tags));
  record.notes = notesFor(record);
  return record;
}

function fromExtra(row) {
  const name = String(row.name || "").trim();
  const lat = num(row.lat ?? row.latitude);
  const lng = num(row.lng ?? row.longitude);
  if (!name || lat == null || lng == null) return null;
  let stateCode = String(row.stateCode || row.state_code || "").trim().toUpperCase();
  if (!STATE_NAMES[stateCode]) {
    stateCode = NAME_BY_STATE[String(row.state || "").trim().toLowerCase()] || "";
  }
  if (!STATE_NAMES[stateCode]) return null;
  const city = String(row.city || "").replace(/\s+/g, " ").trim();
  if (!city) return null;
  const source = ["osm", "chain", "outscraper"].includes(row.source) ? row.source : "chain";
  const record = {
    id: String(row.placeId || row.place_id || row.id || "").trim(),
    placeId: String(row.placeId || row.place_id || "").trim() || null,
    googleId: String(row.googleId || row.google_id || "").trim() || null,
    name,
    address: String(row.address || "").trim() || null,
    city,
    county: String(row.county || "").trim() || null,
    state: STATE_NAMES[stateCode],
    stateCode,
    stateSlug: slugify(STATE_NAMES[stateCode]),
    citySlug: slugify(city),
    postalCode: postalCode(row.postalCode || row.postal_code),
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    phone: String(row.phone || "").trim() || null,
    website: safeUrl(row.website),
    rating: num(row.rating),
    reviews: num(row.reviews) ? Math.round(num(row.reviews)) : null,
    hours: row.hours && typeof row.hours === "object" ? row.hours : parseHours(row.working_hours),
    photo: safeUrl(row.photo),
    streetView: safeUrl(row.streetView || row.street_view),
    category: row.category || null,
    subtypes: row.subtypes || null,
    locationLink: safeUrl(row.locationLink || row.location_link),
    status: row.status === "CLOSED_TEMPORARILY" ? "CLOSED_TEMPORARILY" : "OPERATIONAL",
    source,
    lastChecked: String(row.lastChecked || LAST_CHECKED),
    mapCategory: row.mapCategory || "Free Tire Air",
    chain: row.chain || chainFor(name),
    policy: Boolean(row.policy || matchBrand(name)?.policy),
    kind: row.kind || kindFor(row.category, row.subtypes, ""),
    airStatus: row.airStatus || "unconfirmed",
    notes: "",
  };
  if (!record.id) {
    record.id = `${source}-${slugify(name)}-${record.lat.toFixed(4)}-${record.lng.toFixed(4)}`;
  }
  if (!row.airStatus) record.airStatus = airStatusFor(record, { free: false, paid: false });
  record.notes = row.notes || notesFor(record);
  return record;
}

function loadIncoming(paths) {
  const records = [];
  for (const path of paths) {
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    const list = Array.isArray(parsed) ? parsed : parsed.locations || [];
    for (const row of list) {
      const record = fromExtra(row);
      if (record) records.push(record);
    }
  }
  return records;
}

function incomingPaths(extraArgs) {
  const dir = join(root, "data", "incoming");
  const found = [];
  if (existsSync(dir)) {
    for (const name of readdirSync(dir)) {
      if (name.endsWith(".json")) found.push(join(dir, name));
    }
  }
  return [...found, ...extraArgs.filter(Boolean)];
}

function chooseCityLabels(records) {
  const groups = new Map();
  for (const record of records) {
    const key = `${record.stateCode}|${record.citySlug}`;
    if (!groups.has(key)) groups.set(key, new Map());
    const names = groups.get(key);
    names.set(record.city, (names.get(record.city) || 0) + 1);
  }
  const chosen = new Map();
  for (const [key, names] of groups) {
    const best = [...names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
    chosen.set(key, best);
  }
  for (const record of records) {
    record.city = chosen.get(`${record.stateCode}|${record.citySlug}`);
  }
}

function writeZcta(zipPath) {
  if (!zipPath || !existsSync(zipPath)) return 0;
  const text = execSync(`unzip -p ${JSON.stringify(zipPath)}`, {
    maxBuffer: 20 * 1024 * 1024,
  }).toString("utf8");
  const lines = text.split(/\r?\n/);
  const header = lines[0].replace(/^\uFEFF/, "").split("\t").map((cell) => cell.trim());
  const idI = header.indexOf("GEOID");
  const latI = header.indexOf("INTPTLAT");
  const lngI = header.indexOf("INTPTLONG");
  const out = {};
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const cells = line.split("\t");
    const id = cells[idI];
    const lat = Number(cells[latI]);
    const lng = Number(cells[lngI]);
    if (!/^\d{5}$/.test(id) || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    out[id] = [Number(lat.toFixed(4)), Number(lng.toFixed(4))];
  }
  const dest = join(root, "public", "data", "zcta.json");
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, JSON.stringify(out));
  return Object.keys(out).length;
}

function main() {
  const csvPath = arg("--csv");
  const addCsvPaths = process.argv.filter((value, index, all) => all[index - 1] === "--add-csv");
  if (arg("--checked")) checkedOn = arg("--checked");
  const mergeOnly = (hasFlag("--merge") || addCsvPaths.length > 0) && !csvPath;
  const zctaPath = arg("--zcta");
  const explicitExtras = process.argv.filter((value, index, all) => all[index - 1] === "--merge" && value.endsWith(".json"));
  let records = [];
  let previousClosed = 0;
  const dropped = { closed: 0, country: 0, incomplete: 0, bounds: 0, state: 0, city: 0, postalType: 0 };

  if (csvPath) {
    const table = parseCsv(readFileSync(resolve(csvPath), "utf8"));
    for (const row of table) {
      const record = fromOutscraper(row, dropped);
      if (record) records.push(record);
    }
  } else if (mergeOnly) {
    const current = JSON.parse(readFileSync(join(root, "data", "locations.json"), "utf8"));
    records = current.locations;
    previousClosed = current.droppedPermanentlyClosed || 0;
    for (const path of addCsvPaths) {
      const table = parseCsv(readFileSync(resolve(path), "utf8"));
      for (const row of table) {
        const record = fromOutscraper(row, dropped);
        if (record) {
          record._incoming = true;
          records.push(record);
        }
      }
    }
  } else {
    console.error("Pass --csv path/to/export.csv or --merge extra.json");
    process.exit(1);
  }

  const extras = loadIncoming(mergeOnly ? explicitExtras : incomingPaths(explicitExtras));
  const before = records.length;
  records = dedupe([...records, ...extras]);
  // Re-apply brand rules to kept listings, so a brand rule change reaches every page.
  for (const record of records) {
    if (record.airStatus === "chain" || record.airStatus === "confirmed") {
      if (BRANDS.find((brand) => brand.id === record.chain)?.storePageFree) {
        record.airStatus = airStatusFor(record, { free: false, paid: false });
        record.notes = notesFor(record);
      }
    }
  }
  // The directory lists free air only. Drop any place whose listing describes paid air.
  records = records.filter((record) => record.airStatus !== "paid");
  chooseCityLabels(records);
  records.sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city) || a.name.localeCompare(b.name));

  const cities = new Set(records.map((r) => `${r.stateSlug}/${r.citySlug}`));
  const states = new Set(records.map((r) => r.stateSlug));
  const indexableCities = new Set();
  const cityCounts = new Map();
  for (const record of records) cityCounts.set(`${record.stateSlug}/${record.citySlug}`, (cityCounts.get(`${record.stateSlug}/${record.citySlug}`) || 0) + 1);
  for (const [key, count] of cityCounts) if (count >= 3) indexableCities.add(key);

  const summary = {
    generated: checkedOn,
    listingCount: records.length,
    stateCount: states.size,
    cityCount: cities.size,
    indexableCityCount: indexableCities.size,
    droppedPermanentlyClosed: previousClosed + dropped.closed,
    mergedExtras: extras.length,
    dedupedAway: before + extras.length - records.length,
    sources: [...new Set(records.map((r) => r.source))].sort(),
    chains: records.reduce((acc, record) => {
      if (!record.chain) return acc;
      acc[record.chain] = (acc[record.chain] || 0) + 1;
      return acc;
    }, {}),
    airStatus: records.reduce((acc, record) => {
      acc[record.airStatus] = (acc[record.airStatus] || 0) + 1;
      return acc;
    }, {}),
  };

  mkdirSync(join(root, "data"), { recursive: true });
  mkdirSync(join(root, "public", "data"), { recursive: true });
  writeFileSync(join(root, "data", "locations.json"), JSON.stringify({ ...summary, locations: records }));
  writeFileSync(join(root, "data", "summary.json"), JSON.stringify(summary, null, 2));
  const search = records.map((r) => ({
    id: r.id,
    name: r.name,
    address: r.address,
    city: r.city,
    state: r.state,
    stateCode: r.stateCode,
    stateSlug: r.stateSlug,
    citySlug: r.citySlug,
    postalCode: r.postalCode,
    lat: r.lat,
    lng: r.lng,
    kind: r.kind,
    status: r.status,
    chain: r.chain,
    mapCategory: r.mapCategory,
  }));
  writeFileSync(join(root, "public", "data", "search-index.json"), JSON.stringify(search));
  const mapPoints = records.map((record) => ({
    id: record.id,
    name: record.name,
    address: record.address,
    city: record.city,
    state: record.state,
    stateCode: record.stateCode,
    stateSlug: record.stateSlug,
    citySlug: record.citySlug,
    lat: record.lat,
    lng: record.lng,
    phone: record.phone,
    hours: shortHours(record.hours),
    rating: record.rating,
    reviews: record.reviews,
    status: record.airStatus,
    chain: record.chain,
  }));
  writeFileSync(join(root, "public", "data", "map.json"), JSON.stringify(mapPoints));

  let zips = 0;
  if (zctaPath) zips = writeZcta(resolve(zctaPath));

  console.log(JSON.stringify({ ...summary, zips, dropped }, null, 2));
}

main();
