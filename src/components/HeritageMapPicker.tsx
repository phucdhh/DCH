"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { MapPlace } from "./PlaceMap";

// Wrapper client: next/dynamic với ssr:false chỉ được phép dùng trong Client Component
// (Next 15 App Router).
const PlaceMap = dynamic(() => import("./PlaceMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full animate-pulse rounded-2xl border border-sage-200 bg-sage-50" />
  ),
});

export type PickerPlace = Omit<MapPlace, "lat" | "lng"> & {
  lat: number | null;
  lng: number | null;
  has360: boolean;
};

export type MapPickerLabels = {
  listTitle: string;
  search: string;
  noResults: string;
  noCoords: string;
  note360: string;
  view360: string;
  detailsLabel: string;
};

// Danh sách di sản + tìm kiếm: chọn một di sản thì bản đồ bay tới vị trí đó;
// nếu di sản có không gian 360° thì hiện thông báo cho người dùng.
export default function HeritageMapPicker({
  places,
  locale,
  labels,
}: {
  places: PickerPlace[];
  locale: string;
  labels: MapPickerLabels;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...places].sort((a, b) =>
        a.name.localeCompare(b.name, locale === "vi" ? "vi" : "en"),
      ),
    [places, locale],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((p) => p.name.toLowerCase().includes(q));
  }, [sorted, query]);

  const selectedPlace = places.find((p) => p.slug === selected) ?? null;
  const focus =
    selectedPlace && selectedPlace.lat !== null && selectedPlace.lng !== null
      ? { slug: selectedPlace.slug, lat: selectedPlace.lat, lng: selectedPlace.lng }
      : null;
  const mapPlaces = places
    .filter(
      (p): p is PickerPlace & { lat: number; lng: number } =>
        p.lat !== null && p.lng !== null,
    )
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      lat: p.lat as number,
      lng: p.lng as number,
      category: p.category,
    }));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_1fr]">
      <div className="flex flex-col rounded-2xl border border-sage-200 bg-white p-3">
        <label className="block text-xs font-semibold text-forest-900">
          {labels.listTitle}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            className="mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm font-normal"
          />
        </label>
        <ul className="mt-2 max-h-[340px] space-y-1 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <li className="rounded-lg bg-cream px-3 py-2 text-xs text-stone-500">
              {labels.noResults}
            </li>
          ) : null}
          {filtered.map((p) => {
            const active = p.slug === selected;
            return (
              <li key={p.slug}>
                <button
                  type="button"
                  onClick={() => setSelected(p.slug)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs ${
                    active
                      ? "bg-forest-800 font-semibold text-white"
                      : "text-stone-700 hover:bg-sage-50"
                  }`}
                >
                  <span>
                    {p.name}
                    {p.category ? (
                      <span
                        className={`ml-1 text-[10px] ${active ? "text-sage-200" : "text-stone-400"}`}
                      >
                        · {p.category}
                      </span>
                    ) : null}
                  </span>
                  {p.has360 ? (
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        active ? "bg-gold-400 text-forest-900" : "bg-sage-100 text-forest-800"
                      }`}
                    >
                      360°
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <PlaceMap
          places={mapPlaces}
          locale={locale}
          detailsLabel={labels.detailsLabel}
          focus={focus}
        />
        {selectedPlace && selectedPlace.has360 ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-gold-300 bg-gold-50 px-3 py-2 text-xs text-forest-900">
            <span aria-hidden>🌀</span>
            <span>{labels.note360}</span>
            <Link
              href={`/${locale}/explore/${encodeURIComponent(selectedPlace.slug)}#gallery`}
              className="rounded-full bg-forest-800 px-2.5 py-1 font-semibold text-white hover:bg-forest-900"
            >
              {labels.view360}
            </Link>
          </p>
        ) : null}
        {selectedPlace && !selectedPlace.has360 && focus === null ? (
          <p className="mt-3 rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs text-stone-500">
            {labels.noCoords}
          </p>
        ) : null}
      </div>
    </div>
  );
}