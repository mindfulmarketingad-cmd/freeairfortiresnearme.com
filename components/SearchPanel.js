"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { displayAddress, displayName } from "../lib/format";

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

const NAME_TO_CODE = Object.fromEntries(
  Object.entries(STATE_NAMES).map(([code, name]) => [name.toLowerCase(), code]),
);

let indexPromise;
let zctaPromise;

function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch("/data/search-index.json").then((response) => {
      if (!response.ok) throw new Error("index");
      return response.json();
    });
  }
  return indexPromise;
}

function loadZcta() {
  if (!zctaPromise) {
    zctaPromise = fetch("/data/zcta.json").then((response) => {
      if (!response.ok) throw new Error("zcta");
      return response.json();
    });
  }
  return zctaPromise;
}

function miles(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a1 = (lat1 * Math.PI) / 180;
  const a2 = (lat2 * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a1) * Math.cos(a2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function stateCode(value) {
  const text = value.trim().toLowerCase();
  if (STATE_NAMES[text.toUpperCase()]) return text.toUpperCase();
  return NAME_TO_CODE[text] || "";
}

function parseQuery(raw) {
  const query = raw.trim().replace(/\s+/g, " ");
  if (/^\d{5}$/.test(query)) return { type: "zip", zip: query };
  if (/^[a-z]{2}$/i.test(query) && STATE_NAMES[query.toUpperCase()]) {
    return { type: "state", code: query.toUpperCase() };
  }
  const comma = query.split(",");
  if (comma.length === 2) {
    return { type: "city", city: comma[0].trim(), code: stateCode(comma[1]) };
  }
  const parts = query.split(" ");
  if (parts.length >= 2) {
    const tail = stateCode(parts.at(-1));
    const twoWord = stateCode(parts.slice(-2).join(" "));
    if (twoWord && parts.length >= 3) {
      return { type: "city", city: parts.slice(0, -2).join(" "), code: twoWord };
    }
    if (tail) return { type: "city", city: parts.slice(0, -1).join(" "), code: tail };
  }
  return { type: "city", city: query, code: "", stateFallback: stateCode(query) };
}

function annotate(list, origin) {
  return list
    .map((place) => ({
      ...place,
      distance: origin ? miles(origin.lat, origin.lng, place.lat, place.lng) : null,
    }))
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
}

export default function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(12);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("q");
    if (initial) {
      setQuery(initial);
      runText(initial);
    }
  }, []);

  async function runText(value) {
    const parsed = parseQuery(value);
    if (!parsed.city && parsed.type === "city") {
      setMessage("Enter a ZIP code or a city.");
      setResults([]);
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const index = await loadIndex();
      if (parsed.type === "zip") {
        const exact = index.filter((place) => place.postalCode === parsed.zip);
        let origin = null;
        try {
          const zcta = await loadZcta();
          const point = zcta[parsed.zip];
          if (point) origin = { lat: point[0], lng: point[1] };
        } catch {
          origin = null;
        }
        const pool = exact.length >= 8 || !origin ? exact : index;
        const ranked = origin ? annotate(pool, origin).slice(0, 40) : exact.slice(0, 40);
        setResults(ranked);
        setShown(12);
        if (!ranked.length) {
          setMessage("No listed places in that ZIP, and the ZIP centroid file did not load a nearby match.");
        } else if (!exact.length) {
          setMessage(`No listing uses ZIP ${parsed.zip}. These are the closest places on the map.`);
        } else {
          setMessage(`${exact.length} listing${exact.length === 1 ? "" : "s"} in ZIP ${parsed.zip}, nearest first.`);
        }
      } else if (parsed.type === "state") {
        const matches = index.filter((place) => place.stateCode === parsed.code);
        setResults(matches.slice(0, 40));
        setShown(12);
        setMessage(
          matches.length
            ? `${matches.length} listings in ${STATE_NAMES[parsed.code]}. Showing the first 40. Open the state page for the full list.`
            : `No listings in ${STATE_NAMES[parsed.code]} yet.`,
        );
      } else {
        const city = parsed.city.toLowerCase();
        const matches = index.filter((place) => {
          if (parsed.code && place.stateCode !== parsed.code) return false;
          return place.city.toLowerCase().includes(city);
        });
        const ranked = matches.sort((a, b) => {
          const aExact = a.city.toLowerCase() === city ? 0 : 1;
          const bExact = b.city.toLowerCase() === city ? 0 : 1;
          return aExact - bExact || a.name.localeCompare(b.name);
        });
        if (!ranked.length && parsed.stateFallback) {
          const statewide = index.filter((place) => place.stateCode === parsed.stateFallback);
          setResults(statewide.slice(0, 40));
          setShown(12);
          setMessage(
            statewide.length
              ? `${statewide.length} listings in ${STATE_NAMES[parsed.stateFallback]}. Showing the first 40. Open the state page for the full list.`
              : `No listings in ${STATE_NAMES[parsed.stateFallback]} yet.`,
          );
        } else {
          setResults(ranked.slice(0, 40));
          setShown(12);
          setMessage(
            ranked.length
              ? `${ranked.length} matching place${ranked.length === 1 ? "" : "s"}${ranked.length > 40 ? ", showing 40" : ""}.`
              : "No city in the directory matched that name. Try the state, or a nearby city.",
          );
        }
      }
    } catch {
      setResults([]);
      setMessage("The location index did not load. Browse by state instead.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    const next = query.trim();
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("q", next);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    runText(next);
  }

  function useLocation() {
    if (!navigator.geolocation) {
      setMessage("This browser does not share location. Enter a ZIP code or city.");
      return;
    }
    setBusy(true);
    setMessage("Finding places near you…");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const index = await loadIndex();
          const origin = { lat: position.coords.latitude, lng: position.coords.longitude };
          const ranked = annotate(index, origin).slice(0, 40);
          setResults(ranked);
          setShown(12);
          setMessage("Closest listings to your location.");
        } catch {
          setResults([]);
          setMessage("The location index did not load. Browse by state instead.");
        } finally {
          setBusy(false);
        }
      },
      () => {
        setBusy(false);
        setMessage("Location was blocked or unavailable. Enter a ZIP code or city instead.");
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  const visible = results ? results.slice(0, shown) : [];

  return (
    <div className="search-panel" id="find">
      <p className="search-title">Search by ZIP or city</p>
      <form onSubmit={onSubmit} role="search">
        <label htmlFor="place-query">ZIP code or city</label>
        <div className="search-row">
          <input
            id="place-query"
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ZIP or city"
            autoComplete="postal-code"
            enterKeyHint="search"
          />
          <button type="submit" className="button button-navy" disabled={busy}>
            Search
          </button>
          <button type="button" className="button" onClick={useLocation} disabled={busy}>
            Use my location
          </button>
        </div>
      </form>
      {message ? <p className="search-message">{message}</p> : null}
      {visible.length ? (
        <ol className="search-results">
          {visible.map((place) => (
            <li key={place.id}>
              <Link href={`/states/${place.stateSlug}/${place.citySlug}/#p-${place.id}`}>
                <strong>{displayName(place.name)}</strong>
                <span>
                  {place.address ? `${displayAddress(place.address)}, ` : ""}
                  {place.city}, {place.stateCode} {place.postalCode || ""}
                </span>
              </Link>
              {place.distance != null ? <em>{place.distance < 10 ? place.distance.toFixed(1) : Math.round(place.distance)} mi</em> : null}
              {place.status === "CLOSED_TEMPORARILY" ? <b>Temporarily closed</b> : null}
            </li>
          ))}
        </ol>
      ) : null}
      {results && shown < results.length ? (
        <button type="button" className="button button-navy" onClick={() => setShown((count) => count + 12)}>
          Show more
        </button>
      ) : null}
    </div>
  );
}
