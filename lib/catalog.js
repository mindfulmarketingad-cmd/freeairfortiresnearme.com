import raw from "../data/locations.json";
import { BRANDS } from "./brands";
import { displayAddress, displayName } from "./format";
import { sanitizeLocation } from "./missing";
import { MIN_INDEX } from "./site";

export const locations = raw.locations.map(sanitizeLocation);

function buildStates() {
  const states = new Map();
  for (const loc of locations) {
    let state = states.get(loc.stateSlug);
    if (!state) {
      state = {
        slug: loc.stateSlug,
        name: loc.state,
        code: loc.stateCode,
        locations: [],
        cities: new Map(),
      };
      states.set(loc.stateSlug, state);
    }
    state.locations.push(loc);
    let city = state.cities.get(loc.citySlug);
    if (!city) {
      city = {
        slug: loc.citySlug,
        name: loc.city,
        stateSlug: loc.stateSlug,
        stateName: loc.state,
        stateCode: loc.stateCode,
        locations: [],
      };
      state.cities.set(loc.citySlug, city);
    }
    city.locations.push(loc);
  }
  return [...states.values()].sort(
    (a, b) => b.locations.length - a.locations.length || a.name.localeCompare(b.name),
  );
}

export const states = buildStates();

export function cityList(state) {
  return [...state.cities.values()].sort(
    (a, b) => b.locations.length - a.locations.length || a.name.localeCompare(b.name),
  );
}

export function allCities() {
  return states.flatMap((state) => cityList(state));
}

export function getState(slug) {
  return states.find((state) => state.slug === slug) || null;
}

export function getCity(stateSlug, citySlug) {
  const state = getState(stateSlug);
  if (!state) return null;
  return state.cities.get(citySlug) || null;
}

export function indexable(count) {
  return count >= MIN_INDEX;
}

export function kindCounts(list) {
  return list.reduce(
    (acc, loc) => {
      acc[loc.kind] = (acc[loc.kind] || 0) + 1;
      return acc;
    },
    { gas: 0, tire: 0, other: 0 },
  );
}

export function chainLocations(chainId) {
  return locations.filter((loc) => loc.chain === chainId);
}

export function brandList() {
  return BRANDS.map((brand) => {
    const list = chainLocations(brand.id);
    return { ...brand, match: undefined, count: list.length, locations: list };
  })
    .filter((brand) => brand.count > 0 && (brand.policy || brand.named || brand.count >= 3))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function placeSchema(loc, pageUrl) {
  const type = loc.kind === "gas" ? "GasStation" : loc.kind === "tire" ? "TireShop" : "LocalBusiness";
  const item = {
    "@type": type,
    name: displayName(loc.name),
    address: {
      "@type": "PostalAddress",
      addressLocality: loc.city,
      addressRegion: loc.stateCode,
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: loc.lat,
      longitude: loc.lng,
    },
  };
  if (pageUrl) item.url = `${pageUrl}#p-${loc.id}`;
  if (loc.address) item.address.streetAddress = displayAddress(loc.address);
  if (loc.postalCode) item.address.postalCode = loc.postalCode;
  if (loc.phone) item.telephone = loc.phone;
  return item;
}

export function itemListSchema(list, pageUrl) {
  return {
    "@type": "ItemList",
    numberOfItems: list.length,
    itemListElement: list.map((loc, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: placeSchema(loc, pageUrl),
    })),
  };
}

const DOCUMENTED_FREE = new Set(["confirmed", "chain", "law"]);

/** Great-circle distance in miles. */
export function milesBetween(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

/** Average position of a city's listings that carry coordinates. */
export function cityCenter(city) {
  const points = city.locations.filter((loc) => Number.isFinite(loc.lat) && Number.isFinite(loc.lng));
  if (!points.length) return null;
  return {
    lat: points.reduce((sum, loc) => sum + loc.lat, 0) / points.length,
    lng: points.reduce((sum, loc) => sum + loc.lng, 0) / points.length,
  };
}

let centers;
function cityCenters() {
  if (!centers) {
    centers = allCities()
      .map((city) => ({ city, center: cityCenter(city) }))
      .filter((entry) => entry.center);
  }
  return centers;
}

/**
 * Other cities in the directory within `radius` miles of this one, across state lines,
 * closest first. Each entry carries its distance and how many of its places have
 * documented free air.
 */
export function nearbyCities(city, radius = 40, limit = 8, minPlaces = MIN_INDEX) {
  const center = cityCenter(city);
  if (!center) return [];
  return cityCenters()
    .filter((entry) => entry.city !== city && entry.city.locations.length >= minPlaces)
    .map((entry) => ({
      city: entry.city,
      miles: milesBetween(center, entry.center),
      free: entry.city.locations.filter((loc) => DOCUMENTED_FREE.has(loc.airStatus)).length,
    }))
    .filter((entry) => entry.miles <= radius)
    .sort((a, b) => a.miles - b.miles)
    .slice(0, limit);
}

/** Closest listings with documented free air to a city's center, any state. */
export function nearestFree(city, limit = 1) {
  const center = cityCenter(city);
  if (!center) return [];
  return locations
    .filter((loc) => DOCUMENTED_FREE.has(loc.airStatus) && Number.isFinite(loc.lat) && Number.isFinite(loc.lng))
    .map((loc) => ({ loc, miles: milesBetween(center, loc) }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, limit);
}
