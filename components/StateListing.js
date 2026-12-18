"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AIR_STATUS, BRANDS, FREE_STATUSES } from "../lib/brands";
import { listingDirectionsAnchorHtml, listingDirectionsLinkProps } from "../lib/place-map";
import { CUSTOM_TILES, TILE_ATTRIBUTION, TILE_URL } from "../lib/tiles";
import "leaflet/dist/leaflet.css";

const KIND_LABEL = { gas: "Gas station", tire: "Tire shop", other: "Other" };
const CHAIN_NAMES = new Map(BRANDS.map((brand) => [brand.id, brand.name]));

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

function milesBetween(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a1 = (lat1 * Math.PI) / 180;
  const a2 = (lat2 * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a1) * Math.cos(a2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function formatMiles(miles) {
  if (!Number.isFinite(miles)) return "";
  if (miles < 10) return `${miles.toFixed(1)} mi`;
  return `${Math.round(miles).toLocaleString("en-US")} mi`;
}

function matches(item, { q, city, label, kind, chain }) {
  if (city && item.citySlug !== city) return false;
  if (kind && item.kind !== kind) return false;
  if (chain === "independent" && item.chain) return false;
  if (chain && chain !== "independent" && item.chain !== chain) return false;
  if (label === "free" && !FREE_STATUSES.has(item.status)) return false;
  if (label && label !== "free" && item.status !== label) return false;
  if (q) {
    const hay = `${item.name} ${item.address} ${item.city} ${item.postalCode}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

const SORTS = {
  city: (a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name),
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0),
  name: (a, b) => a.name.localeCompare(b.name),
  free: (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.city.localeCompare(b.city),
};
const STATUS_RANK = { confirmed: 0, chain: 1, law: 2, tire: 3, unconfirmed: 4, paid: 5 };

function ListingMap({ items }) {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const leafletRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    import("leaflet").then(({ default: L }) => {
      if (!alive || !ref.current) return;
      leafletRef.current = L;
      const map = L.map(ref.current, { preferCanvas: true, scrollWheelZoom: false, zoomControl: false });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.tileLayer(TILE_URL, {
        maxZoom: 19,
        subdomains: "abcd",
        className: CUSTOM_TILES ? "" : "base-tiles",
        attribution: TILE_ATTRIBUTION,
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);
    });
    return () => {
      alive = false;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    const renderer = L.canvas({ padding: 0.5, tolerance: 6 });
    for (const item of items) {
      const status = AIR_STATUS[item.status] || AIR_STATUS.unconfirmed;
      L.circleMarker([item.lat, item.lng], {
        renderer,
        radius: 7,
        color: "#ffffff",
        weight: 1.5,
        fillColor: status.color,
        fillOpacity: 1,
      })
        .bindTooltip(esc(item.name), { direction: "top", offset: [0, -6], className: "dot-tip" })
        .bindPopup(
          `<div class="map-popup"><span class="popup-status" style="--status:${status.color}">${esc(status.label)}</span>
          <strong>${esc(item.name)}</strong><p>${esc(item.address)}${item.address ? "<br>" : ""}${esc(item.city)}</p>
          <div class="popup-actions">${listingDirectionsAnchorHtml(item, { name: item.name, className: "primary" })}<a href="${esc(item.path)}">Details</a></div></div>`,
          { maxWidth: 280, minWidth: 200, className: "air-popup" },
        )
        .addTo(layer);
    }
    map.invalidateSize();
    if (items.length === 1) map.setView([items[0].lat, items[0].lng], 14);
    else if (items.length) {
      map.fitBounds(L.latLngBounds(items.map((item) => [item.lat, item.lng])), { padding: [30, 30], maxZoom: 13 });
    } else map.setView([39.5, -98.35], 4);
  }, [items, ready]);

  return <div ref={ref} className="listing-map" />;
}

export default function StateListing({ items, cities, stateName }) {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState("");
  const [chain, setChain] = useState("");
  const [sort, setSort] = useState("city");
  const [view, setView] = useState("list");
  const [origin, setOrigin] = useState(null);
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState("");

  const kinds = useMemo(() => {
    const counts = new Map();
    for (const item of items) counts.set(item.kind, (counts.get(item.kind) || 0) + 1);
    return ["gas", "tire", "other"].filter((key) => counts.get(key)).map((key) => ({ key, count: counts.get(key) }));
  }, [items]);
  const labels = useMemo(() => Object.keys(AIR_STATUS).filter((key) => items.some((item) => item.status === key)), [items]);
  const chains = useMemo(() => {
    const counts = new Map();
    for (const item of items) {
      const key = item.chain || "independent";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...counts.entries()]
      .map(([value, count]) => ({
        value,
        count,
        label: value === "independent" ? "Independent" : CHAIN_NAMES.get(value) || value,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [items]);

  const shown = useMemo(() => {
    const filter = { q: q.trim().toLowerCase(), city, label, kind, chain };
    const next = items.filter((item) => matches(item, filter));
    if (sort === "near" && origin) {
      next.sort((a, b) => milesBetween(origin.lat, origin.lng, a.lat, a.lng) - milesBetween(origin.lat, origin.lng, b.lat, b.lng));
    } else {
      next.sort(SORTS[sort] || SORTS.city);
    }
    return next;
  }, [items, q, city, label, kind, chain, sort, origin]);

  const filtered = q || city || label || kind || chain;

  function reset() {
    setQ("");
    setCity("");
    setLabel("");
    setKind("");
    setChain("");
  }

  function locate() {
    if (origin) {
      setOrigin(null);
      setSort("city");
      setNote("");
      return;
    }
    if (!navigator.geolocation) {
      setNote("This browser cannot share your location. The list stays in city order.");
      return;
    }
    setPending(true);
    setNote("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPending(false);
        setOrigin({ lat: position.coords.latitude, lng: position.coords.longitude });
        setSort("near");
        setView("list");
        setNote("Nearest places first.");
      },
      () => {
        setPending(false);
        setOrigin(null);
        setNote("Location was blocked. The list stays in city order.");
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  }

  return (
    <section className="state-listing" aria-label={`Places in ${stateName}`}>
      <div className="listing-controls">
        <button className="lc-locate" type="button" onClick={locate} disabled={pending}>
          {pending ? "Finding location…" : origin ? "City order" : "Use my location"}
        </button>
        <label className="lc-search">
          <span className="sr-only">Search by name, address, city, or ZIP</span>
          <input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search name, address, or ZIP"
          />
        </label>
        <label className="lc-select">
          <span className="sr-only">City</span>
          <select value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">All cities ({cities.length})</option>
            {cities.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name} ({item.count})</option>
            ))}
          </select>
        </label>
        <label className="lc-select">
          <span className="sr-only">Air</span>
          <select value={label} onChange={(event) => setLabel(event.target.value)}>
            <option value="">All air</option>
            <option value="free">Free only</option>
            {labels.map((key) => (
              <option key={key} value={key}>{AIR_STATUS[key].label}</option>
            ))}
          </select>
        </label>
        {kinds.length > 1 ? (
          <label className="lc-select">
            <span className="sr-only">Type</span>
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="">All types</option>
              {kinds.map((item) => (
                <option key={item.key} value={item.key}>{KIND_LABEL[item.key] || item.key} ({item.count})</option>
              ))}
            </select>
          </label>
        ) : null}
        {chains.length > 1 ? (
          <label className="lc-select">
            <span className="sr-only">Chain</span>
            <select value={chain} onChange={(event) => setChain(event.target.value)}>
              <option value="">All chains</option>
              {chains.map((item) => (
                <option key={item.value} value={item.value}>{item.label} ({item.count})</option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="lc-select">
          <span className="sr-only">Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="city">Sort: City A–Z</option>
            <option value="free">Sort: Most likely free</option>
            <option value="rating">Sort: Top rated</option>
            <option value="name">Sort: Name A–Z</option>
            {origin ? <option value="near">Sort: Nearest</option> : null}
          </select>
        </label>
        <div className="lc-toggle" role="tablist" aria-label="List or map">
          <button type="button" role="tab" aria-selected={view === "list"} onClick={() => setView("list")}>List</button>
          <button type="button" role="tab" aria-selected={view === "map"} onClick={() => setView("map")}>Map</button>
        </div>
      </div>
      <p className="lc-count" aria-live="polite">
        Showing {shown.length.toLocaleString("en-US")} of {items.length.toLocaleString("en-US")} places
        {filtered ? (
          <>
            {" · "}
            <button type="button" className="lc-reset" onClick={reset}>Clear filters</button>
          </>
        ) : null}
      </p>
      {note ? <p className="lc-note" role="status">{note}</p> : null}

      {view === "map" ? <ListingMap items={shown} /> : null}

      {view === "list" ? (
        shown.length ? (
          <ol className="listicle">
            {shown.map((item, index) => {
              const status = AIR_STATUS[item.status] || AIR_STATUS.unconfirmed;
              const directions = listingDirectionsLinkProps(item, item.name);
              const miles = origin ? formatMiles(milesBetween(origin.lat, origin.lng, item.lat, item.lng)) : "";
              return (
                <li key={item.id} id={`p-${item.id}`} style={{ "--status": status.color }}>
                  <span className="li-num">{String(index + 1).padStart(2, "0")}</span>
                  <div className="li-body">
                    <span className="li-status">{status.label}</span>
                    <h3><Link href={item.path}>{item.name}</Link></h3>
                    <p className="li-addr">
                      {item.address ? `${item.address}, ` : ""}{item.city}{item.postalCode ? ` ${item.postalCode}` : ""}
                    </p>
                    <p className="li-meta">
                      <span>{KIND_LABEL[item.kind] || "Other"}</span>
                      {miles ? <span className="li-miles">{miles}</span> : null}
                      {item.rating ? <span>{item.rating} ★{item.reviews ? ` (${item.reviews})` : ""}</span> : null}
                      {item.hours ? <span>{item.hours}</span> : null}
                      {item.closed ? <b>Temporarily closed</b> : null}
                    </p>
                  </div>
                  <p className="li-actions">
                    {directions ? <a className="primary" {...directions}>Directions</a> : null}
                    {item.phone ? <a href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>Call</a> : null}
                    <Link href={item.path}>Details</Link>
                  </p>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="search-message">No places match those filters. <button type="button" className="lc-reset" onClick={reset}>Clear filters</button></p>
        )
      ) : null}
    </section>
  );
}
