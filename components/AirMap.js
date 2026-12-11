"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AIR_STATUS, FREE_STATUSES } from "../lib/brands";
import { displayAddress, displayName } from "../lib/format";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";

// CARTO's keyless raster tiles are a placeholder that says "API KEY REQUIRED".
// OpenFreeMap's public Liberty style is a street basemap: no key, no account,
// and commercial use of the public instance is allowed.
const BASEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const BASEMAP_ATTRIBUTION =
  '<a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">&copy; OpenMapTiles</a> ' +
  'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';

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

const NAME_TO_CODE = Object.fromEntries(Object.entries(STATE_NAMES).map(([code, name]) => [name.toLowerCase(), code]));

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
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

let zctaPromise;
function loadZcta() {
  if (!zctaPromise) {
    zctaPromise = fetch("/data/zcta.json").then((response) => {
      if (!response.ok) throw new Error("zcta");
      return response.json();
    });
  }
  return zctaPromise;
}

function prefersStill() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}


const FILTERS = [
  { value: "all", label: "All places" },
  { value: "free", label: "Free only" },
  ...Object.entries(AIR_STATUS).map(([value, status]) => ({ value, label: status.label })),
];

function matchesFilter(place, filter) {
  if (filter === "all") return true;
  if (filter === "free") return FREE_STATUSES.has(place.status);
  return place.status === filter;
}

function dotRadius(zoom) {
  if (zoom < 5) return 3;
  if (zoom < 7) return 4;
  if (zoom < 10) return 5.5;
  if (zoom < 13) return 7;
  return 8;
}

function directionsHref(place) {
  return `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
}

function reportHref(place) {
  return `/add-a-location/?name=${encodeURIComponent(place.name)}&city=${encodeURIComponent(place.city)}&state=${encodeURIComponent(place.stateCode)}`;
}

function detailHref(place) {
  return place.stateSlug && place.citySlug ? `/states/${place.stateSlug}/${place.citySlug}/` : "";
}

function popupHtml(place) {
  const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
  const phone = place.phone ? String(place.phone).replace(/[^\d+]/g, "") : "";
  return `
    <div class="map-popup">
      <span class="popup-status" style="--status:${status.color}">${esc(status.label)}</span>
      <strong>${esc(displayName(place.name))}</strong>
      <p>${esc(displayAddress(place.address || ""))}${place.address ? "<br>" : ""}${esc(place.city)}, ${esc(place.stateCode)}</p>
      ${place.rating ? `<p class="popup-meta">${esc(place.rating)} ★${place.reviews ? ` · ${esc(place.reviews)} reviews` : ""}</p>` : ""}
      ${place.hours ? `<p class="popup-meta">${esc(place.hours)}</p>` : ""}
      <div class="popup-actions">
        <a class="primary" href="${directionsHref(place)}" target="_blank" rel="noopener noreferrer">Directions</a>
        ${phone ? `<a href="tel:${phone}">Call</a>` : ""}
        <a href="${reportHref(place)}">Report</a>
      </div>
    </div>`;
}

export default function AirMap({ heading, headingLevel = 1 }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const leafletRef = useRef(null);
  const rendererRef = useRef(null);
  const layerRef = useRef(null);
  const markersRef = useRef(new Map());
  const pointsRef = useRef([]);
  const shownRef = useRef([]);
  const refreshRef = useRef(() => {});
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [spots, setSpots] = useState([]);
  const [inView, setInView] = useState(0);
  const [zoom, setZoom] = useState(4);
  const [message, setMessage] = useState("Loading the map…");
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("map");

  const visiblePoints = useMemo(
    () => pointsRef.current.filter((place) => matchesFilter(place, filter)),
    [filter, ready],
  );

  useEffect(() => {
    const holder = { map: null, alive: true };
    (async () => {
      const response = await fetch("/data/map.json");
      if (!response.ok || !holder.alive) return;
      const points = await response.json();
      pointsRef.current = points;
      const [{ default: L }, maplibre, glLeaflet] = await Promise.all([
        import("leaflet"),
        import("maplibre-gl"),
        import("@maplibre/maplibre-gl-leaflet"),
      ]);
      if (!holder.alive || !canvasRef.current) return;
      maplibre.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
      leafletRef.current = L;
      const map = L.map(canvasRef.current, {
        scrollWheelZoom: true,
        minZoom: 3,
        tapTolerance: 18,
        zoomControl: false,
        preferCanvas: true,
      });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      holder.map = map;
      mapRef.current = map;
      // The view has to exist before MapLibre reads the center. fitBounds is the
      // same continental frame the raster map used.
      map.fitBounds([[24.4, -125], [49.4, -66.8]]);
      const basemap = glLeaflet.maplibreGL({ style: BASEMAP_STYLE }).addTo(map);
      const glMap = basemap.getMaplibreMap();
      glMap.on("load", () => {
        if (!holder.alive || !map.attributionControl || basemap.getAttribution()) return;
        map.attributionControl.addAttribution(BASEMAP_ATTRIBUTION);
      });
      glMap.on("error", (event) => {
        const detail = String(event?.error?.message || "");
        if (holder.alive && /style|webgl|worker/i.test(detail)) {
          setMessage("The basemap did not load. Browse by state instead.");
        }
      });
      rendererRef.current = L.canvas({ padding: 0.5, tolerance: 6 });
      layerRef.current = L.layerGroup().addTo(map);
      map.on("moveend", () => refreshRef.current());
      map.on("zoomend", () => {
        const radius = dotRadius(map.getZoom());
        markersRef.current.forEach((marker) => marker.setRadius(radius));
      });
      requestAnimationFrame(() => map.invalidateSize());
      setReady(true);
      setMessage("");
      const initial = new URLSearchParams(window.location.search).get("q");
      if (initial) {
        setQuery(initial);
        requestAnimationFrame(() => runSearchRef.current(initial));
      }
    })().catch(() => {
      if (holder.alive) setMessage("The map data did not load. Browse by state instead.");
    });
    return () => {
      holder.alive = false;
      holder.map?.remove();
      mapRef.current = null;
    };
  }, []);

  // Every place is its own dot. No clustering.
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    shownRef.current = visiblePoints;
    layer.clearLayers();
    markersRef.current = new Map();
    map.closePopup();
    const radius = dotRadius(map.getZoom());
    for (const place of visiblePoints) {
      const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
      const marker = L.circleMarker([place.lat, place.lng], {
        renderer: rendererRef.current,
        radius,
        color: "#ffffff",
        weight: 1.5,
        fillColor: status.color,
        fillOpacity: 1,
        bubblingMouseEvents: false,
      });
      marker.bindTooltip(esc(displayName(place.name)), {
        direction: "top",
        offset: [0, -6],
        className: "dot-tip",
      });
      marker.bindPopup(popupHtml(place), {
        maxWidth: 280,
        minWidth: 220,
        autoPanPadding: [24, 24],
        className: "air-popup",
      });
      marker.addTo(layer);
      markersRef.current.set(place.id, marker);
    }
    refreshRef.current();
  }, [visiblePoints, ready]);

  refreshRef.current = () => {
    const map = mapRef.current;
    const places = shownRef.current;
    if (!map) return;
    const bounds = map.getBounds();
    const zoomLevel = map.getZoom();
    const center = map.getCenter();
    const inside = places.filter((place) => bounds.contains([place.lat, place.lng]));
    inside.sort((a, b) => miles(center.lat, center.lng, a.lat, a.lng) - miles(center.lat, center.lng, b.lat, b.lng));
    setInView(inside.length);
    setZoom(zoomLevel);
    setSpots(inside.slice(0, 60));
  };

  function highlight(id, on) {
    const marker = markersRef.current.get(id);
    const map = mapRef.current;
    if (!marker || !map) return;
    const radius = dotRadius(map.getZoom());
    marker.setStyle({ radius: on ? radius + 4 : radius, weight: on ? 3 : 1.5, color: on ? "#1b1c1f" : "#ffffff" });
    if (on) marker.bringToFront();
  }

  function focusPlace(place) {
    showOnMap((map) => {
      map.setView([place.lat, place.lng], Math.max(map.getZoom(), 14), { animate: false });
      markersRef.current.get(place.id)?.openPopup();
    });
  }

  useEffect(() => {
    if (!ready) return;
    const onResize = () => mapRef.current?.invalidateSize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [ready]);

  useEffect(() => {
    if (!ready || view !== "map") return;
    const id = requestAnimationFrame(() => {
      mapRef.current?.invalidateSize();
      refreshRef.current();
    });
    return () => cancelAnimationFrame(id);
  }, [view, ready]);

  function showOnMap(apply) {
    setView("map");
    requestAnimationFrame(() => {
      const map = mapRef.current;
      if (!map) return;
      map.invalidateSize();
      map.stop();
      apply(map);
    });
  }

  const runSearchRef = useRef(() => {});
  runSearchRef.current = async (input) => {
    const raw = String(input || "").trim();
    if (!mapRef.current || !raw) return;
    const pool = shownRef.current.length ? shownRef.current : pointsRef.current;
    setMessage("");
    if (/^\d{5}$/.test(raw)) {
      try {
        const zcta = await loadZcta();
        const point = zcta[raw];
        if (!point || !mapRef.current) {
          setMessage("That ZIP is not in the national centroid file.");
          return;
        }
        showOnMap((map) => map.setView([Number(point[0]), Number(point[1])], 12, { animate: false }));
      } catch {
        setMessage("The ZIP lookup did not load.");
      }
      return;
    }
    let city = raw;
    let code = "";
    if (raw.includes(",")) {
      const [left, right] = raw.split(",");
      city = left.trim();
      code = stateCode(right);
    } else {
      const parts = raw.split(/\s+/);
      const tail = stateCode(parts.at(-1) || "");
      const two = parts.length >= 3 ? stateCode(parts.slice(-2).join(" ")) : "";
      const whole = stateCode(raw);
      if (whole) {
        const statewide = pool.filter((place) => place.stateCode === whole);
        if (statewide.length) {
          fitTo(statewide);
          return;
        }
      }
      if (two) {
        city = parts.slice(0, -2).join(" ");
        code = two;
      } else if (tail && parts.length > 1) {
        city = parts.slice(0, -1).join(" ");
        code = tail;
      }
    }
    const needle = city.toLowerCase();
    const matches = pool.filter((place) => {
      if (code && place.stateCode !== code) return false;
      const cityName = place.city.toLowerCase();
      const address = displayAddress(place.address || "").toLowerCase();
      return cityName.includes(needle) || address.includes(needle);
    });
    if (!matches.length) {
      setMessage("No listing matched that city or address.");
      return;
    }
    fitTo(matches);
  };

  function search(event) {
    event.preventDefault();
    runSearchRef.current(new FormData(event.currentTarget).get("q") || query);
  }

  function fitTo(matches) {
    showOnMap((map) => {
      if (matches.length === 1) {
        map.setView([matches[0].lat, matches[0].lng], 14, { animate: false });
        return;
      }
      const lats = matches.map((place) => place.lat);
      const lngs = matches.map((place) => place.lng);
      map.fitBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]], { maxZoom: 12, padding: [24, 24] });
    });
  }

  function locate() {
    const map = mapRef.current;
    if (!map || !navigator.geolocation) {
      setMessage("This browser cannot share your location. Search by ZIP or city.");
      return;
    }
    setMessage("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setMessage("");
        showOnMap((next) => next.setView([position.coords.latitude, position.coords.longitude], 12, { animate: !prefersStill() }));
      },
      () => setMessage("Location was blocked or timed out. Search by ZIP or city."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  const countLabel = `${inView.toLocaleString("en-US")} ${inView === 1 ? "place" : "places"}`;

  return (
    <div className={`map-shell${view === "list" ? " is-list" : ""}`}>
      <div className="map-toolbar">
        {headingLevel === 2 ? <h2 className="map-title">{heading}</h2> : <h1 className="map-title">{heading}</h1>}
        <form className="map-search" onSubmit={search} role="search">
          <label className="sr-only" htmlFor="map-query">ZIP code, city, or state</label>
          <span className="map-query-box">
            <input
              id="map-query"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ZIP, city, or state"
              autoComplete="postal-code"
              enterKeyHint="search"
            />
            {query ? (
              <button type="button" className="map-clear" aria-label="Clear search" onClick={() => setQuery("")}>×</button>
            ) : null}
            <button className="map-go" type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.6" /><path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" /></svg>
            </button>
          </span>
          <button className="map-pill locate" type="button" onClick={locate}>Use my location</button>
          <label className="map-pill map-select">
            <span className="sr-only">Filter by label</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              {FILTERS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
        </form>
        <div className="view-switch" role="tablist" aria-label="Map or list">
          <button type="button" role="tab" id="tab-map" aria-controls="map-panel" aria-selected={view === "map"} onClick={() => setView("map")}>
            Map
          </button>
          <button type="button" role="tab" id="tab-list" aria-controls="list-panel" aria-selected={view === "list"} onClick={() => setView("list")}>
            List · {inView.toLocaleString("en-US")}
          </button>
        </div>
      </div>
      <div className="map-body">
        <div className="map-main">
          <div ref={canvasRef} className="map-canvas" id="map-panel" />
          <ul className="map-legend" aria-label="Dot colors">
            {Object.entries(AIR_STATUS).map(([key, status]) => (
              <li key={key}>
                <i style={{ background: status.color }} />
                {status.label}
              </li>
            ))}
          </ul>
          {message ? <p className="map-message" role="status">{message}</p> : null}
        </div>
        <aside className="map-side" id="list-panel" role="tabpanel" aria-labelledby="tab-list" aria-label="Places in the current map view">
          <div className="map-side-head">
            <p className="map-side-title">Free air near this area</p>
            <p className="map-side-count" aria-live="polite">
              {countLabel} in view{inView > spots.length ? ` · showing nearest ${spots.length}` : ""}
            </p>
          </div>
          {spots.length === 0 ? (
            <p className="search-message">
              {zoom < 5 && ready ? "Zoom in or search a ZIP code." : "No places in this view. Pan, zoom out, or change the filter."}
            </p>
          ) : null}
          <ol className="spot-grid">
            {spots.map((place) => {
              const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
              const phone = place.phone ? place.phone.replace(/[^\d+]/g, "") : "";
              const cityPage = detailHref(place);
              return (
                <li
                  key={place.id}
                  className="spot-card"
                  style={{ "--status": status.color }}
                  onMouseEnter={() => highlight(place.id, true)}
                  onMouseLeave={() => highlight(place.id, false)}
                >
                  <span className="spot-status">{status.label}</span>
                  <button type="button" className="spot-name" onClick={() => focusPlace(place)}>
                    {displayName(place.name)}
                  </button>
                  <p className="spot-addr">
                    {place.address ? <>{displayAddress(place.address)}, </> : null}
                    {place.city}, {place.stateCode}
                  </p>
                  <p className="spot-meta">
                    {place.rating ? <span>{place.rating} ★{place.reviews ? ` (${place.reviews})` : ""}</span> : null}
                    {place.hours ? <span>{place.hours}</span> : null}
                  </p>
                  <p className="spot-actions">
                    <a className="primary" href={directionsHref(place)} target="_blank" rel="noopener noreferrer">Directions</a>
                    {phone ? <a href={`tel:${phone}`}>Call</a> : null}
                    {cityPage ? <Link href={cityPage}>{place.city}</Link> : null}
                  </p>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
