"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AIR_STATUS, FREE_STATUSES } from "../lib/brands";
import { listingDirectionsAnchorHtml, listingDirectionsLinkProps } from "../lib/place-map";
import { BASEMAP_ATTRIBUTION, BASEMAP_STYLE } from "../lib/tiles";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";

const KIND_LABEL = { gas: "Gas station", tire: "Tire shop", other: "Auto shop" };

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

function matches(item, { q, city, label, kind }) {
  if (city && item.citySlug !== city) return false;
  if (kind && item.kind !== kind) return false;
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
const STATUS_RANK = { confirmed: 0, chain: 1, law: 2, tire: 3, unconfirmed: 4 };

function ListingMap({ items }) {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const leafletRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      import("leaflet"),
      import("maplibre-gl"),
      import("@maplibre/maplibre-gl-leaflet"),
    ]).then(([{ default: L }, maplibre, glLeaflet]) => {
      if (!alive || !ref.current) return;
      maplibre.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
      leafletRef.current = L;
      const map = L.map(ref.current, { preferCanvas: true, scrollWheelZoom: false, zoomControl: false });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      map.setView([39.5, -98.35], 4);
      const basemap = glLeaflet.maplibreGL({ style: BASEMAP_STYLE }).addTo(map);
      basemap.getMaplibreMap().on("load", () => {
        if (!alive || !map.attributionControl || basemap.getAttribution()) return;
        map.attributionControl.addAttribution(BASEMAP_ATTRIBUTION);
      });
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
  const [sort, setSort] = useState("city");
  const [view, setView] = useState("list");

  const kinds = useMemo(() => [...new Set(items.map((item) => item.kind))], [items]);
  const labels = useMemo(() => Object.keys(AIR_STATUS).filter((key) => items.some((item) => item.status === key)), [items]);

  const shown = useMemo(() => {
    const filter = { q: q.trim().toLowerCase(), city, label, kind };
    return items.filter((item) => matches(item, filter)).sort(SORTS[sort]);
  }, [items, q, city, label, kind, sort]);

  const filtered = q || city || label || kind;

  function reset() {
    setQ("");
    setCity("");
    setLabel("");
    setKind("");
  }

  return (
    <section className="state-listing" aria-label={`Places in ${stateName}`}>
      <div className="listing-controls">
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
          <span className="sr-only">Label</span>
          <select value={label} onChange={(event) => setLabel(event.target.value)}>
            <option value="">All labels</option>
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
              {kinds.map((key) => (
                <option key={key} value={key}>{KIND_LABEL[key] || key}</option>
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

      {view === "map" ? <ListingMap items={shown} /> : null}

      {view === "list" ? (
        shown.length ? (
          <ol className="listicle">
            {shown.map((item, index) => {
              const status = AIR_STATUS[item.status] || AIR_STATUS.unconfirmed;
              const directions = listingDirectionsLinkProps(item, item.name);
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
                      <span>{KIND_LABEL[item.kind] || "Auto shop"}</span>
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
