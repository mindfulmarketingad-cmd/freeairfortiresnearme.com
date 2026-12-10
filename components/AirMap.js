"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Supercluster from "supercluster";
import { AIR_STATUS, FREE_STATUSES } from "../lib/brands";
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

function popupHtml(place) {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
  const report = `/add-a-location/?name=${encodeURIComponent(place.name)}&city=${encodeURIComponent(place.city)}&state=${encodeURIComponent(place.stateCode)}`;
  const status = AIR_STATUS[place.status] || AIR_STATUS.unconfirmed;
  return `
    <div class="map-popup">
      <strong>${esc(place.name)}</strong>
      <span class="popup-status" style="color:${status.color}">${esc(status.label)}</span>
      <p>${esc(place.address || "")}${place.address ? "<br>" : ""}${esc(place.city)}, ${esc(place.stateCode)}</p>
      ${place.rating ? `<p>${esc(place.rating)} Google rating${place.reviews ? ` · ${esc(place.reviews)} reviews` : ""}</p>` : ""}
      ${place.hours ? `<p>${esc(place.hours)}</p>` : ""}
      <p><a href="${directions}" target="_blank" rel="noopener noreferrer">Directions</a>
      · <a href="${report}">Report a change</a></p>
    </div>`;
}

export default function AirMap({ heading }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const indexRef = useRef(null);
  const pointsRef = useRef([]);
  const shownRef = useRef([]);
  const layerRef = useRef(null);
  const refreshRef = useRef(() => {});
  const [query, setQuery] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [spots, setSpots] = useState([]);
  const [inView, setInView] = useState(0);
  const [zoom, setZoom] = useState(4);
  const [message, setMessage] = useState("Loading the map…");
  const [ready, setReady] = useState(false);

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
      const map = L.map(canvasRef.current, { scrollWheelZoom: true, minZoom: 3 });
      holder.map = map;
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      map.fitBounds([[24.4, -125], [49.4, -66.8]]);
      map.on("moveend", () => refreshRef.current());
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
    const cluster = new Supercluster({ radius: 64, maxZoom: 16, minPoints: 4 });
    cluster.load(features);
    indexRef.current = cluster;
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
    layer.clearLayers();
    for (const feature of clusters) {
      const [lng, lat] = feature.geometry.coordinates;
      if (feature.properties.cluster) {
        const count = feature.properties.point_count;
        const icon = L.divIcon({
          className: "air-cluster",
          html: `<span>${count}</span>`,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });
        const marker = L.marker([lat, lng], { icon });
        marker.on("click", () => {
          const nextZoom = Math.min(cluster.getClusterExpansionZoom(feature.properties.cluster_id), 16);
          map.flyTo([lat, lng], nextZoom);
        });
        marker.addTo(layer);
      } else {
        const place = places[feature.properties.index];
        if (!place) continue;
        const color = (AIR_STATUS[place.status] || AIR_STATUS.unconfirmed).color;
        const icon = L.divIcon({
          className: "air-marker",
          html: `<span class="air-dot" style="background:${color}"></span>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
          popupAnchor: [0, -8],
        });
        L.marker([lat, lng], { icon }).bindPopup(popupHtml(place)).addTo(layer);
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

  async function search(event) {
    event.preventDefault();
    const raw = String(new FormData(event.currentTarget).get("q") || query).trim();
    if (!mapRef.current || !raw) return;
    setMessage("");
    if (/^\d{5}$/.test(raw)) {
      try {
        const zcta = await loadZcta();
        const point = zcta[raw];
        const map = mapRef.current;
        if (!point || !map) {
          setMessage("That ZIP is not in the national centroid file.");
          return;
        }
        const lat = Number(point[0]);
        const lng = Number(point[1]);
        map.invalidateSize();
        map.stop();
        map.setView([lat, lng], 12, { animate: false });
      } catch {
        setMessage("The ZIP lookup did not load.");
      }
      return;
    }
    const map = mapRef.current;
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
          fitTo(map, statewide);
          return;
        }
      }
    }
    const needle = city.toLowerCase();
    const matches = visiblePoints.filter((place) => {
      if (code && place.stateCode !== code) return false;
      const cityName = place.city.toLowerCase();
      const address = (place.address || "").toLowerCase();
      return cityName.includes(needle) || address.includes(needle);
    });
    if (!matches.length) {
      setMessage("No listing matched that city or address.");
      return;
    }
    fitTo(map, matches);
  }

  function fitTo(map, matches) {
    if (matches.length === 1) {
      map.invalidateSize();
      map.stop();
      map.setView([matches[0].lat, matches[0].lng], 14, { animate: false });
      return;
    }
    const lats = matches.map((place) => place.lat);
    const lngs = matches.map((place) => place.lng);
    map.fitBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]], { maxZoom: 12, padding: [24, 24] });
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
        map.invalidateSize();
        map.stop();
        map.setView([position.coords.latitude, position.coords.longitude], 12, { animate: false });
      },
      () => setMessage("Location was blocked or timed out. Search by ZIP or city."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  const zoomNote = inView > 80 || zoom < 6 ? " · zoom in for details" : "";

  return (
    <div className="map-shell">
      <div className="map-main">
        <div className="map-toolbar">
          <h1>{heading}</h1>
          <form className="map-search" onSubmit={search} role="search">
            <label className="sr-only" htmlFor="map-query">ZIP code, city, or address</label>
            <input
              id="map-query"
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ZIP or address"
              autoComplete="postal-code"
            />
            <button className="button button-navy" type="submit">Go</button>
            <button className="button" type="button" onClick={locate}>Use my location</button>
            <label className="free-only">
              <input type="checkbox" checked={freeOnly} onChange={(event) => setFreeOnly(event.target.checked)} />
              Free only
            </label>
          </form>
        </div>
        <div ref={canvasRef} className="map-canvas" />
        <p className="map-count">{inView.toLocaleString("en-US")} spots in view{zoomNote}</p>
        {message ? <p className="map-message">{message}</p> : null}
      </div>
      <aside className="map-side" aria-label="Places in the current map view">
        <h2>In this area</h2>
        <ul className="legend">
          {Object.entries(AIR_STATUS).map(([key, status]) => (
            <li key={key}>
              <i style={{ background: status.color }} />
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
                <span className="air-dot" style={{ background: status.color }} />
                <div>
                  <strong>{place.name}</strong>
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
