/** Brand rules for chain pages and map status. Matching is tight so independent shops are not pulled into a national brand. */

export const AIR_STATUS = {
  confirmed: {
    label: "Confirmed free",
    hint: "The place’s own description, or its store page on the company’s site, says the air is free.",
    color: "#1E8A4C",
  },
  chain: {
    label: "Usually free (chain)",
    hint: "The company publishes a free-air or free pressure-check policy.",
    color: "#D9A400",
  },
  law: {
    label: "Free by state law",
    hint: "Public listing in California or Connecticut, where fuel retailers must offer free air.",
    color: "#2563C9",
  },
  tire: {
    label: "Tire shop, staff fill",
    hint: "A tire shop. Staff usually check pressure during store hours.",
    color: "#1B1C1F",
  },
  unconfirmed: {
    label: "Unconfirmed",
    hint: "Listed for free tire air, without a free-air sentence or a published chain policy.",
    color: "#9A9A9A",
  },
};

export const FREE_STATUSES = new Set(["confirmed", "chain", "law", "tire"]);

export const BRANDS = [
  { id: "discount-tire", name: "Discount Tire", policy: true, named: true, match: (n) => /^(discount tire|america'?s tire)$/i.test(n) },
  { id: "les-schwab", name: "Les Schwab", policy: true, named: true, match: (n) => /^les schwab\b/i.test(n) },
  { id: "quiktrip", name: "QuikTrip", policy: true, named: true, storePageFree: true, match: (n) => /^quik\s?trip\b/i.test(n) },
  { id: "costco", name: "Costco", policy: true, named: true, match: (n) => /^costco\b/i.test(n) },
  { id: "stewarts", name: "Stewart's Shops", policy: true, named: true, match: (n) => /^stewart'?s shops\b/i.test(n) },
  { id: "wawa", name: "Wawa", policy: false, named: true, match: (n) => /^wawa\b/i.test(n) },
  { id: "sheetz", name: "Sheetz", policy: false, named: true, match: (n) => /^sheetz\b/i.test(n) },
  { id: "loves", name: "Love's", policy: false, named: true, match: (n) => /^love'?s travel stop\b/i.test(n) },
  { id: "kwik-trip", name: "Kwik Trip", policy: false, named: true, match: (n) => /^kwik (trip|star)\b/i.test(n) },
  { id: "royal-farms", name: "Royal Farms", policy: false, named: true, match: (n) => /^royal farms\b/i.test(n) },
  { id: "quickchek", name: "QuickChek", policy: false, named: false, match: (n) => /^quickchek\b/i.test(n) },
  { id: "pilot", name: "Pilot / Flying J", policy: false, named: false, match: (n) => /^(pilot travel center|flying j travel center)\b/i.test(n) },
  { id: "firestone", name: "Firestone Complete Auto Care", policy: false, named: false, match: (n) => /^firestone complete auto care\b/i.test(n) },
  { id: "mavis", name: "Mavis Discount Tire", policy: false, named: false, match: (n) => /^mavis (discount tire|tires & brakes)\b/i.test(n) },
  { id: "big-o", name: "Big O Tires", policy: false, named: false, match: (n) => /^big o tires\b/i.test(n) },
  { id: "pep-boys", name: "Pep Boys", policy: false, named: false, match: (n) => /^pep boys\b/i.test(n) },
  { id: "belle-tire", name: "Belle Tire", policy: false, named: false, match: (n) => /^belle tire\b/i.test(n) },
  { id: "monro", name: "Monro Auto Service", policy: false, named: false, match: (n) => /^monro\b/i.test(n) },
  { id: "town-fair", name: "Town Fair Tire", policy: false, named: false, match: (n) => /^town fair tire\b/i.test(n) },
  { id: "tire-discounters", name: "Tire Discounters", policy: false, named: false, match: (n) => /^tire discounters\b/i.test(n) },
  { id: "tires-plus", name: "Tires Plus", policy: false, named: false, match: (n) => /^tires plus\b/i.test(n) },
  { id: "goodyear", name: "Goodyear Auto Service", policy: false, named: false, match: (n) => /^goodyear auto service\b/i.test(n) },
  { id: "midas", name: "Midas", policy: false, named: false, match: (n) => /^midas\b/i.test(n) },
  { id: "tire-choice", name: "Tire Choice", policy: false, named: false, match: (n) => /^tire choice\b/i.test(n) },
  { id: "big-brand", name: "Big Brand Tire & Service", policy: false, named: false, match: (n) => /^big brand tire\b/i.test(n) },
  { id: "express-oil", name: "Express Oil Change & Tire Engineers", policy: false, named: false, match: (n) => /^express oil change & tire engineers\b/i.test(n) },
  { id: "tire-kingdom", name: "Tire Kingdom", policy: false, named: false, match: (n) => /^tire kingdom\b/i.test(n) },
  { id: "mr-tire", name: "Mr. Tire", policy: false, named: false, match: (n) => /^mr\. tire\b/i.test(n) },
  { id: "ntb", name: "NTB", policy: false, named: false, match: (n) => /^ntb\b/i.test(n) },
  { id: "vip", name: "VIP Tires & Service", policy: false, named: false, match: (n) => /^vip tires\b/i.test(n) },
  { id: "just-tires", name: "Just Tires", policy: false, named: false, match: (n) => /^just tires\b/i.test(n) },
  { id: "ta", name: "TA", policy: false, named: false, match: (n) => /^ta (truck service|travel center|express)\b/i.test(n) },
];

export const ABSENT_BRANDS = ["Buc-ee's"];

export function matchBrand(name) {
  const text = String(name || "").trim();
  return BRANDS.find((brand) => brand.match(text)) || null;
}

export function textSignals(description, reviewsTags) {
  const blob = `${description || ""} ${reviewsTags || ""}`;
  const free = /\bfree air\b|\bfree pressure check\b|\bair is free\b|\bcomplimentary air\b|\bfree air pump\b|\bfree air for tires\b/i.test(blob);
  const paid = /\bpaid air\b|\bpay for air\b|\bcoin-?operated air\b|\bquarters for air\b/i.test(blob);
  return { free, paid };
}

const MEMBERS = /costco|sam'?s club|bj'?s wholesale|cardlock|card lock/i;

export function airStatusFor(record, signals) {
  const inLawState = record.stateCode === "CA" || record.stateCode === "CT";
  if (inLawState && !MEMBERS.test(record.name)) return "law";
  if (signals?.paid && !signals?.free) return "paid";
  if (signals?.free) return "confirmed";
  // QuikTrip lists "Free Air" under Location Services on its own store pages.
  if (BRANDS.find((brand) => brand.id === record.chain)?.storePageFree) return "confirmed";
  if (record.policy) return "chain";
  if (record.kind === "tire") return "tire";
  return "unconfirmed";
}
