"use client";

import { useEffect, useRef, useState } from "react";
import { CUSTOM_TILES, TILE_ATTRIBUTION, TILE_URL } from "../lib/tiles";
import "leaflet/dist/leaflet.css";

export default function PlaceMapCanvas({ lat, lng, label, color }) {
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = frameRef.current;
    if (!node) return undefined;
    if (!("IntersectionObserver" in window)) {
      setActive(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active || !canvasRef.current) return undefined;
    let map;
    let cancelled = false;
    (async () => {
      const leaflet = await import("leaflet");
      if (cancelled || !canvasRef.current) return;
      const L = leaflet.default;
      map = L.map(canvasRef.current, {
        scrollWheelZoom: false,
        dragging: true,
        tapTolerance: 18,
        zoomControl: true,
        attributionControl: true,
      });
      L.tileLayer(TILE_URL, {
        maxZoom: 19,
        subdomains: "abcd",
        className: CUSTOM_TILES ? "" : "base-tiles",
        attribution: TILE_ATTRIBUTION,
      }).addTo(map);
      L.circleMarker([lat, lng], {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: color || "#1E8A4C",
        fillOpacity: 1,
      }).addTo(map);
      map.setView([lat, lng], 15);
      requestAnimationFrame(() => map.invalidateSize());
    })().catch(() => {});
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [active, lat, lng, color]);

  return (
    <div ref={frameRef} className="place-map-frame" role="region" aria-label={label}>
      <div ref={canvasRef} className="place-map-canvas" />
    </div>
  );
}
