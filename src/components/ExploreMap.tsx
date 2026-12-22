"use client";

import dynamic from "next/dynamic";
import type { MapPlace } from "./PlaceMap";

// Wrapper client: next/dynamic với ssr:false chỉ được phép dùng trong Client Component
// (Next 15 App Router). Server component import wrapper này thay vì PlaceMap trực tiếp.
const PlaceMap = dynamic(() => import("./PlaceMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full animate-pulse rounded-2xl border border-sage-200 bg-sage-50" />
  ),
});

export default function ExploreMap({
  places,
  locale,
  detailsLabel,
}: {
  places: MapPlace[];
  locale: string;
  detailsLabel: string;
}) {
  return <PlaceMap places={places} locale={locale} detailsLabel={detailsLabel} />;
}