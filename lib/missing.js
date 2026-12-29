const MISSING_TOKENS = new Set(["none", "nan", "null", "undefined"]);

const OPTIONAL_TEXT_FIELDS = [
  "address",
  "county",
  "postalCode",
  "phone",
  "website",
  "photo",
  "streetView",
  "category",
  "subtypes",
  "locationLink",
  "placeId",
  "googleId",
];

/** True when a source field is blank or a Python/JSON stand-in such as "None". */
export function isMissingValue(value) {
  if (value == null) return true;
  if (typeof value === "number") return !Number.isFinite(value);
  if (typeof value !== "string") return false;
  const text = value.trim();
  return !text || MISSING_TOKENS.has(text.toLowerCase());
}

export function presentText(value) {
  if (isMissingValue(value)) return "";
  return String(value).trim();
}

export function sanitizeHours(hours) {
  if (!hours || typeof hours !== "object" || Array.isArray(hours)) return null;
  const next = {};
  for (const [day, ranges] of Object.entries(hours)) {
    if (isMissingValue(day) || !Array.isArray(ranges)) continue;
    const clean = ranges.map((range) => presentText(range)).filter(Boolean);
    if (clean.length) next[day] = clean;
  }
  return Object.keys(next).length ? next : null;
}

/**
 * Drop missing-value tokens from optional listing fields so the UI can omit
 * the value and its separator. Identity fields used in URLs and titles stay put.
 */
export function sanitizeLocation(loc) {
  const next = { ...loc };
  for (const field of OPTIONAL_TEXT_FIELDS) {
    if (!(field in next)) continue;
    next[field] = presentText(next[field]) || null;
  }
  next.notes = presentText(next.notes);
  next.hours = sanitizeHours(next.hours);
  return next;
}

export function displayFieldValues(loc) {
  return [
    loc.address,
    loc.county,
    loc.city,
    loc.state,
    loc.stateCode,
    loc.postalCode,
    loc.phone,
    loc.website,
    loc.notes,
    loc.category,
    loc.subtypes,
  ];
}
