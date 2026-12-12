import { BRANDS } from "./brands";
import { locations, states } from "./catalog";
import { isFreeAir, isOpen24h } from "./directory";

/** Figures for the free tire air report. Everything is computed from data/locations.json at build time. */

export const REPORT_PATH = "/research/free-tire-air-report/";
export const REPORT_CSV = "/research/free-tire-air-by-state.csv";
export const REPORT_PUBLISHED = "2026-12-12";
export const REPORT_UPDATED = "2026-12-12";

export function pct(part, whole, digits = 1) {
  if (!whole) return "0%";
  return `${((part / whole) * 100).toFixed(digits)}%`;
}

function countBy(list, key) {
  const out = {};
  for (const item of list) {
    const value = key(item);
    out[value] = (out[value] || 0) + 1;
  }
  return out;
}

export function reportData() {
  const total = locations.length;
  const status = countBy(locations, (loc) => loc.airStatus);
  const kinds = countBy(locations, (loc) => loc.kind);
  const free = locations.filter(isFreeAir);
  const allDay = locations.filter(isOpen24h);
  const allDayFree = allDay.filter(isFreeAir);
  const gas = locations.filter((loc) => loc.kind === "gas");
  const gasFree = gas.filter(isFreeAir);
  const gasOutsideLaw = gas.filter((loc) => loc.stateCode !== "CA" && loc.stateCode !== "CT");
  const gasOutsideLawFree = gasOutsideLaw.filter(isFreeAir);
  const lawStates = free.filter((loc) => loc.airStatus === "law").length;
  const caFree = free.filter((loc) => loc.stateCode === "CA").length;
  const outside = locations.filter((loc) => loc.stateCode !== "CA" && loc.stateCode !== "CT");
  const outsideFree = outside.filter(isFreeAir);
  const lawStateListings = locations.length - outside.length;
  const lawStateFree = free.length - outsideFree.length;
  const cities = new Set(locations.map((loc) => `${loc.stateSlug}/${loc.citySlug}`)).size;
  const checkedDates = [...new Set(locations.map((loc) => loc.lastChecked).filter(Boolean))].sort();

  const brandName = new Map(BRANDS.map((brand) => [brand.id, brand]));
  const chainCounts = countBy(locations.filter((loc) => loc.chain), (loc) => loc.chain);
  const chains = Object.entries(chainCounts)
    .map(([id, count]) => {
      const brand = brandName.get(id);
      return { id, name: brand?.name || id, count, policy: Boolean(brand?.policy) };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const byState = states
    .map((state) => {
      const list = state.locations;
      const freeHere = list.filter(isFreeAir).length;
      return {
        slug: state.slug,
        name: state.name,
        code: state.code,
        listings: list.length,
        free: freeHere,
        share: list.length ? freeHere / list.length : 0,
        tire: list.filter((loc) => loc.airStatus === "tire").length,
        allDay: list.filter(isOpen24h).length,
      };
    })
    .sort((a, b) => b.free - a.free || b.listings - a.listings || a.name.localeCompare(b.name));

  const outsideLaw = byState.filter((row) => row.code !== "CA" && row.code !== "CT" && row.listings >= 20);
  const bestOutsideLaw = [...outsideLaw].sort((a, b) => b.share - a.share || b.free - a.free).slice(0, 5);

  return {
    total,
    status,
    kinds,
    free: free.length,
    allDay: allDay.length,
    allDayFree: allDayFree.length,
    allDayFreeListing: allDayFree.filter((loc) => loc.airStatus === "confirmed").length,
    allDayFreeLaw: allDayFree.filter((loc) => loc.airStatus === "law").length,
    allDayFreeChain: allDayFree.filter((loc) => loc.airStatus === "chain").length,
    gas: gas.length,
    gasFree: gasFree.length,
    gasOutsideLaw: gasOutsideLaw.length,
    gasOutsideLawFree: gasOutsideLawFree.length,
    lawStates,
    outside: outside.length,
    outsideFree: outsideFree.length,
    lawStateListings,
    lawStateFree,
    caFree,
    states: states.length,
    cities,
    checkedDates,
    chains,
    byState,
    bestOutsideLaw,
    oneIn: free.length ? Math.round(total / free.length) : 0,
  };
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function stateCsv() {
  const data = reportData();
  const header = ["state", "code", "listings", "documented_free", "documented_free_share", "tire_shops", "open_24_hours"];
  const rows = [...data.byState]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((row) => [row.name, row.code, row.listings, row.free, (row.share * 100).toFixed(1), row.tire, row.allDay]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}
