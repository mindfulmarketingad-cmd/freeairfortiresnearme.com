"use client";

import { useEffect, useRef, useState } from "react";
import { BASEMAP_ATTRIBUTION, BASEMAP_STYLE } from "../lib/tiles";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";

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
      const [{ default: L }, maplibre, glLeaflet] = await Promise.all([
        import("leaflet"),
        import("maplibre-gl"),
        import("@maplibre/maplibre-gl-leaflet"),
      ]);
      if (cancelled || !canvasRef.current) return;
      maplibre.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
      map = L.map(canvasRef.current, {
        scrollWheelZoom: false,
        dragging: true,
        tapTolerance: 18,
        zoomControl: true,
        attributionControl: true,
      });
      map.setView([lat, lng], 15);
      const basemap = glLeaflet.maplibreGL({ style: BASEMAP_STYLE }).addTo(map);
      basemap.getMaplibreMap().on("load", () => {
        if (cancelled || !map.attributionControl || basemap.getAttribution()) return;
        map.attributionControl.addAttribution(BASEMAP_ATTRIBUTION);
      });
      L.circleMarker([lat, lng], {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: color || "#1E8A4C",
        fillOpacity: 1,
      }).addTo(map);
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
