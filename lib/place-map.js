import { displayAddress } from "./format";

/** Real listing coordinates only. Returns null when lat/lng are missing or out of range. */
export function listingCoordinates(loc) {
  const lat = Number(loc?.lat);
  const lng = Number(loc?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/** Street, city, state, and ZIP joined for an address-based map query. Empty when none exist. */
export function listingAddressQuery(loc) {
  if (!loc) return "";
  const street = loc.address ? displayAddress(loc.address) : "";
  return [street, loc.city, loc.stateCode, loc.postalCode]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(", ");
}

export function listingMapLabel(loc, name) {
  const place = String(name || loc?.name || "this listing").trim();
  const city = String(loc?.city || "").trim();
  const state = String(loc?.stateCode || "").trim();
  if (city && state) return `Map of ${place} in ${city}, ${state}`;
  if (city) return `Map of ${place} in ${city}`;
  return `Map of ${place}`;
}

/** Google Maps directions using coordinates when present, otherwise the real address. */
export function listingDirectionsHref(loc) {
  const coords = listingCoordinates(loc);
  if (coords) {
    return `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;
  }
  const query = listingAddressQuery(loc);
  if (!query) return "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function listingMapEmbedSrc(loc) {
  const coords = listingCoordinates(loc);
  if (coords) {
    return `https://www.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`;
  }
  const query = listingAddressQuery(loc);
  if (!query) return "";
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}
