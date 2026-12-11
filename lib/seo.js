import { AIR_STATUS } from "./brands";
import { locations } from "./catalog";
import { directoryYear } from "./directory";
import { displayAddress, displayName, formatChecked, sentenceJoin } from "./format";
import { LAST_CHECKED } from "./site";

const multiStateCities = new Set();
const cityStateCodes = new Map();
for (const loc of locations) {
  const city = loc.city.toLowerCase();
  if (!cityStateCodes.has(city)) cityStateCodes.set(city, new Set());
  cityStateCodes.get(city).add(loc.stateCode);
}
for (const [city, codes] of cityStateCodes) {
  if (codes.size > 1) multiStateCities.add(city);
}

function streetLabel(address) {
  return displayAddress(address).split(",")[0].trim();
}

function placeKey(loc) {
  return `${displayName(loc.name).toLowerCase()}|${loc.city.toLowerCase()}|${loc.stateCode}`;
}

const siblingsByKey = new Map();
for (const loc of locations) {
  const key = placeKey(loc);
  if (!siblingsByKey.has(key)) siblingsByKey.set(key, []);
  siblingsByKey.get(key).push(loc);
}

function cityLabel(loc) {
  return multiStateCities.has(loc.city.toLowerCase()) ? `${loc.city}, ${loc.stateCode}` : loc.city;
}

function placeQualifier(loc) {
  const siblings = siblingsByKey.get(placeKey(loc)) || [loc];
  if (siblings.length < 2) return "";
  const street = streetLabel(loc.address);
  const sameStreet = siblings.filter((item) => streetLabel(item.address).toLowerCase() === street.toLowerCase());
  if (street && sameStreet.length === 1) return street;
  if (street && loc.postalCode) return `${street}, ${loc.postalCode}`;
  if (loc.postalCode) return loc.postalCode;
  return "";
}

export function placeTitle(loc) {
  const name = displayName(loc.name);
  const qualifier = placeQualifier(loc);
  const place = qualifier ? `${name}, ${qualifier}` : name;
  return `Free Air For Tires at ${place}, ${cityLabel(loc)} ${directoryYear()} Updated`;
}

export function placeDescription(loc) {
  const name = displayName(loc.name);
  const street = streetLabel(loc.address);
  const status = AIR_STATUS[loc.airStatus]?.label || "Listed for free tire air";
  const where = street ? `${loc.city}, ${loc.stateCode}, ${street}` : `${loc.city}, ${loc.stateCode}`;
  return sentenceJoin([`${name} in ${where}`, status, `Updated ${formatChecked(loc.lastChecked)}`]);
}

export function checkedLine() {
  return `Updated ${LAST_CHECKED}.`;
}
