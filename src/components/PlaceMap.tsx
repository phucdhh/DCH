"use client";

import { useEffect, useRef } from "react";
import {
  Map as MapLibreMap,
  Marker,
  Popup,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import type { Map as MapLibreMapType } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export type MapPlace = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  category: string | null;
};

// Bản đồ MapLibre: raster OSM không cần API key,
// marker mở popup thẻ địa điểm liên kết sang trang chi tiết.
const VN_CENTER: [number, number] = [108.05, 13.6];

export default function PlaceMap({
  places,
  locale,
  detailsLabel,
  focus,
}: {
  places: MapPlace[];
  locale: string;
  detailsLabel: string;
  focus?: { slug: string; lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMapType | null>(null);
  const markersRef = useRef<Map<string, InstanceType<typeof Marker>>>(new Map());
  const openSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    setWorkerUrl("/api/map-worker");
    const map = new MapLibreMap({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm-raster", type: "raster", source: "osm" }],
      },
      center: VN_CENTER,
      zoom: 7.2,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl(), "top-right");
    mapRef.current = map;

    // Co khung nhìn vừa đủ các marker (Tây Nguyên trải dài ~1.3° vĩ độ)
    if (places.length > 0) {
      const lats = places.map((p) => p.lat);
      const lngs = places.map((p) => p.lng);
      map.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 48, maxZoom: 9, duration: 0 },
      );
    }

    for (const p of places) {
      const esc = (s: string) =>
        s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      const href = `/${locale}/explore/${encodeURIComponent(p.slug)}`;
      const html = `<a href="${esc(href)}" style="display:block;min-width:10rem;border-radius:0.75rem;background:#fff;padding:0.5rem 0.75rem;font-size:0.875rem;font-weight:600;color:#14532d;box-shadow:0 4px 6px rgb(0 0 0 / 0.1);text-decoration:none">${esc(p.name)}${
        p.category
          ? `<span style="display:block;margin-top:2px;font-size:11px;font-weight:400;color:#78716c">${esc(p.category)}</span>`
          : ""
      }</a>`;
      const marker = new Marker({ color: "#166534" })
        .setLngLat([p.lng, p.lat])
        .setPopup(new Popup({ offset: 18, closeButton: false }).setHTML(html))
        .addTo(map);
      markersRef.current.set(p.slug, marker);
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [places, locale, detailsLabel]);

  // Di chuyển bản đồ tới di sản được chọn trong danh sách + mở popup.
  // Phóng to sẵn mức đường phố (z15) để thấy rõ vị trí; muốn tổng quan người
  // dùng tự bấm nút − trên bản đồ.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focus) return;
    map.flyTo({
      center: [focus.lng, focus.lat],
      zoom: 15,
      duration: 900,
    });
    if (openSlugRef.current === focus.slug) return;
    const prev = openSlugRef.current
      ? markersRef.current.get(openSlugRef.current)
      : null;
    prev?.getPopup()?.remove();
    markersRef.current.get(focus.slug)?.togglePopup();
    openSlugRef.current = focus.slug;
  }, [focus]);

  return (
    <div
      ref={containerRef}
      className="h-[420px] w-full overflow-hidden rounded-2xl border border-sage-200"
      role="application"
      aria-label="Map"
    />
  );
}