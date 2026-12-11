import raw from "../data/locations.json";
import { BRANDS } from "./brands";
import { displayAddress, displayName } from "./format";
import { MIN_INDEX } from "./site";

export const locations = raw.locations;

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
