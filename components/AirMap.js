"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Supercluster from "supercluster";
import { AIR_STATUS, FREE_STATUSES } from "../lib/brands";
import { displayAddress, displayName } from "../lib/format";
import { clusterMarkerHtml, clusterPixelSize, pumpMarkerHtml, PUMP_SVG, PumpMark } from "./pumpIcon";
import "leaflet/dist/leaflet.css";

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

function popupHtml(place) {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
  const report = `/add-a-location/?name=${encodeURIComponent(place.name)}&city=${encodeURIComponent(place.city)}&state=${encodeURIComponent(place.stateCode)}`;
  const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
  const phone = place.phone ? String(place.phone).replace(/[^\d+]/g, "") : "";
  return `
    <div class="map-popup">
      <span class="popup-pump" style="color:${status.color}">${PUMP_SVG}</span>
      <div class="popup-body">
        <strong>${esc(displayName(place.name))}</strong>
        <span class="popup-status" style="color:${status.color}">${esc(status.label)}</span>
        <p>${esc(displayAddress(place.address || ""))}${place.address ? "<br>" : ""}${esc(place.city)}, ${esc(place.stateCode)}</p>
        ${place.rating ? `<p class="popup-meta">${esc(place.rating)} Google rating${place.reviews ? ` · ${esc(place.reviews)} reviews` : ""}</p>` : ""}
        ${place.hours ? `<p class="popup-meta">${esc(place.hours)}</p>` : ""}
        <div class="popup-actions">
          ${phone ? `<a href="tel:${phone}">Call</a>` : ""}
          <a href="${directions}" target="_blank" rel="noopener noreferrer">Directions</a>
          <a href="${report}">Report a change</a>
        </div>
      </div>
    </div>`;
}

export default function AirMap({ heading, headingLevel = 1 }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const indexRef = useRef(null);
  const pointsRef = useRef([]);
  const shownRef = useRef([]);
  const layerRef = useRef(null);
  const markerKeyRef = useRef("");
  const refreshRef = useRef(() => {});
  const [query, setQuery] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [spots, setSpots] = useState([]);
  const [inView, setInView] = useState(0);
  const [zoom, setZoom] = useState(4);
  const [message, setMessage] = useState("Loading the map…");
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("map");

  const visiblePoints = useMemo(() => {
    if (!freeOnly) return pointsRef.current;
    return pointsRef.current.filter((place) => FREE_STATUSES.has(place.status));
  }, [freeOnly, ready]);

  useEffect(() => {
    const holder = { map: null, alive: true };
    (async () => {
      const response = await fetch("/data/map.json");
      if (!response.ok || !holder.alive) return;
      const points = await response.json();
      pointsRef.current = points;
      const leaflet = await import("leaflet");
      if (!holder.alive || !canvasRef.current) return;
      const L = leaflet.default;
      const map = L.map(canvasRef.current, { scrollWheelZoom: true, minZoom: 3, tapTolerance: 18 });
      holder.map = map;
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        updateWhenIdle: true,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      map.fitBounds([[24.4, -125], [49.4, -66.8]]);
      map.on("moveend", () => refreshRef.current());
      map.on("popupclose", () => refreshRef.current());
      requestAnimationFrame(() => map.invalidateSize());
      setReady(true);
      setMessage("");
    })().catch(() => {
      if (holder.alive) setMessage("The map data did not load. Browse by state instead.");
    });
    return () => {
      holder.alive = false;
      holder.map?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    shownRef.current = visiblePoints;
    const features = visiblePoints.map((place, index) => ({
      type: "Feature",
      properties: { index },
      geometry: { type: "Point", coordinates: [place.lng, place.lat] },
    }));
    const cluster = new Supercluster({ radius: 68, maxZoom: 16, minPoints: 4 });
    cluster.load(features);
    indexRef.current = cluster;
    markerKeyRef.current = "";
    mapRef.current?.closePopup();
    refreshRef.current();
  }, [visiblePoints, ready]);

  function refresh(L) {
    const map = mapRef.current;
    const cluster = indexRef.current;
    const layer = layerRef.current;
    const places = shownRef.current;
    if (!map || !cluster || !layer || !L) return;
    const bounds = map.getBounds();
    const zoomLevel = map.getZoom();
    const clusters = cluster.getClusters(
      [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
      Math.round(zoomLevel),
    );
    const signature = `${Math.round(zoomLevel)}:${clusters.map((feature) => (
      feature.properties.cluster
        ? `c${feature.properties.cluster_id}`
        : `p${places[feature.properties.index]?.id || feature.properties.index}`
    )).join(",")}`;
    const popupOpen = Boolean(map._popup && map.hasLayer(map._popup));
    if (!popupOpen && signature !== markerKeyRef.current) {
      markerKeyRef.current = signature;
      layer.clearLayers();
      for (const feature of clusters) {
      const [lng, lat] = feature.geometry.coordinates;
      if (feature.properties.cluster) {
        const count = feature.properties.point_count;
        const size = clusterPixelSize(count);
        const icon = L.divIcon({
          className: "pump-cluster",
          html: clusterMarkerHtml(count),
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        const marker = L.marker([lat, lng], {
          icon,
          title: `${count.toLocaleString("en-US")} places. Zoom in.`,
          keyboard: true,
        });
        marker.on("click", () => {
          const nextZoom = Math.min(cluster.getClusterExpansionZoom(feature.properties.cluster_id), 16);
          if (prefersStill()) map.setView([lat, lng], nextZoom, { animate: false });
          else map.flyTo([lat, lng], nextZoom);
        });
        marker.addTo(layer);
      } else {
        const place = places[feature.properties.index];
        if (!place) continue;
        const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
        const icon = L.divIcon({
          className: "pump-marker",
          html: pumpMarkerHtml(status.color),
          iconSize: [44, 53],
          iconAnchor: [19, 50],
          popupAnchor: [2, -46],
        });
        L.marker([lat, lng], {
          icon,
          title: `${displayName(place.name)} — ${status.label}`,
          alt: `${displayName(place.name)}, ${status.label}`,
          keyboard: true,
          riseOnHover: true,
        }).bindPopup(popupHtml(place), {
          maxWidth: 280,
          minWidth: 180,
          autoPanPadding: [24, 24],
          autoPan: true,
          keepInView: false,
          className: "air-popup",
        }).addTo(layer);
      }
    }
    }
    const center = map.getCenter();
    const inside = places.filter((place) => bounds.contains([place.lat, place.lng]));
    inside.sort((a, b) => miles(center.lat, center.lng, a.lat, a.lng) - miles(center.lat, center.lng, b.lat, b.lng));
    setInView(inside.length);
    setZoom(zoomLevel);
    setSpots(inside.slice(0, zoomLevel < 6 || inside.length > 80 ? 18 : 40));
  }

  refreshRef.current = () => {
    import("leaflet").then((leaflet) => refresh(leaflet.default));
  };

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

  async function search(event) {
    event.preventDefault();
    const raw = String(new FormData(event.currentTarget).get("q") || query).trim();
    if (!mapRef.current || !raw) return;
    setMessage("");
    if (/^\d{5}$/.test(raw)) {
      try {
        const zcta = await loadZcta();
        const point = zcta[raw];
        if (!point || !mapRef.current) {
          setMessage("That ZIP is not in the national centroid file.");
          return;
        }
        const lat = Number(point[0]);
        const lng = Number(point[1]);
        showOnMap((map) => map.setView([lat, lng], 12, { animate: false }));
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
      if (two) {
        city = parts.slice(0, -2).join(" ");
        code = two;
      } else if (tail && parts.length > 1) {
        city = parts.slice(0, -1).join(" ");
        code = tail;
      } else if (tail && parts.length === 1) {
        const statewide = visiblePoints.filter((place) => place.stateCode === tail);
        if (statewide.length) {
          fitTo(statewide);
          return;
        }
      }
    }
    const needle = city.toLowerCase();
    const matches = visiblePoints.filter((place) => {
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
        showOnMap((next) => next.setView([position.coords.latitude, position.coords.longitude], 12, { animate: false }));
      },
      () => setMessage("Location was blocked or timed out. Search by ZIP or city."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  const zoomNote = inView > 80 || zoom < 6 ? " · zoom in for details" : "";

  return (
    <div className={`map-shell${view === "list" ? " is-list" : ""}`}>
      <div className="map-main">
        <div className="map-toolbar">
          {headingLevel === 2 ? <h2>{heading}</h2> : <h1>{heading}</h1>}
          <form className="map-search" onSubmit={search} role="search">
            <label className="sr-only" htmlFor="map-query">ZIP code, city, or address</label>
            <input
              id="map-query"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ZIP or city"
              autoComplete="postal-code"
              enterKeyHint="search"
            />
            <button className="button button-navy" type="submit">Go</button>
            <button className="button locate" type="button" onClick={locate}>Use my location</button>
            <label className="free-only">
              <input type="checkbox" checked={freeOnly} onChange={(event) => setFreeOnly(event.target.checked)} />
              Free only
            </label>
          </form>
          <div className="view-switch" role="tablist" aria-label="Map or list">
            <button type="button" role="tab" id="tab-map" aria-controls="map-panel" aria-selected={view === "map"} onClick={() => setView("map")}>
              Map
            </button>
            <button type="button" role="tab" id="tab-list" aria-controls="list-panel" aria-selected={view === "list"} onClick={() => setView("list")}>
              List{inView ? ` · ${inView.toLocaleString("en-US")}` : ""}
            </button>
          </div>
        </div>
        <ul className="legend legend-scroll" aria-label="Marker colors">
          {Object.entries(AIR_STATUS).map(([key, status]) => (
            <li key={key}>
              <PumpMark color={status.color} />
              {status.label}
            </li>
          ))}
        </ul>
        <div ref={canvasRef} className="map-canvas" id="map-panel" />
        <p className="map-count" aria-live="polite">{inView.toLocaleString("en-US")} spots in view{zoomNote}</p>
        {message ? <p className="map-message" role="status">{message}</p> : null}
      </div>
      <aside className="map-side" id="list-panel" role="tabpanel" aria-labelledby="tab-list" aria-label="Places in the current map view">
        <h2>In this area</h2>
        <ul className="legend">
          {Object.entries(AIR_STATUS).map(([key, status]) => (
            <li key={key}>
              <PumpMark color={status.color} />
              {status.label}
            </li>
          ))}
        </ul>
        {spots.length === 0 ? <p className="search-message">Pan or zoom, or search a ZIP code. The list follows the map.</p> : null}
        <ol className="area-list">
          {spots.map((place) => {
            const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
            const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
            const report = `/add-a-location/?name=${encodeURIComponent(place.name)}&city=${encodeURIComponent(place.city)}&state=${encodeURIComponent(place.stateCode)}`;
            return (
              <li key={place.id}>
                <PumpMark color={status.color} />
                <div>
                  <strong>{displayName(place.name)}</strong>
                  <span>{place.city}, {place.stateCode}</span>
                  {place.phone ? <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}>{place.phone}</a> : null}
                  {place.hours ? <span>{place.hours}</span> : null}
                  <span className="area-links">
                    <a href={directions} target="_blank" rel="noopener noreferrer">Directions</a>
                    <Link href={report}>Report a change</Link>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
