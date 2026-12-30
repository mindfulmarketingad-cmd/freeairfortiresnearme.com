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

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

/** Data attributes the shared directions script reads. Empty when the listing has no real destination. */
export function listingDirectionsAttrs(loc, name) {
  const href = listingDirectionsHref(loc);
  if (!href) return null;
  const attrs = { "data-directions": "" };
  const coords = listingCoordinates(loc);
  if (coords) {
    attrs["data-lat"] = String(coords.lat);
    attrs["data-lng"] = String(coords.lng);
  }
  const address = listingAddressQuery(loc);
  if (address) attrs["data-address"] = address;
  const label = String(name || loc?.name || "").trim();
  if (label) attrs["data-name"] = label;
  return attrs;
}

/** Props for a directions anchor. Default href stays the Google Maps URL. */
export function listingDirectionsLinkProps(loc, name) {
  const href = listingDirectionsHref(loc);
  const attrs = listingDirectionsAttrs(loc, name);
  if (!href || !attrs) return null;
  return {
    href,
    target: "_blank",
    rel: "noopener noreferrer",
    ...attrs,
  };
}

/** HTML for a directions anchor inside a map popup string. */
export function listingDirectionsAnchorHtml(loc, { name, className, label } = {}) {
  const props = listingDirectionsLinkProps(loc, name);
  if (!props) return "";
  const data = Object.entries(props)
    .filter(([key]) => key.startsWith("data-"))
    .map(([key, value]) => (value === "" ? ` ${key}` : ` ${key}="${escapeHtml(value)}"`))
    .join("");
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  return `<a${cls} href="${escapeHtml(props.href)}" target="_blank" rel="noopener noreferrer"${data}>${escapeHtml(label || "Directions")}</a>`;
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
