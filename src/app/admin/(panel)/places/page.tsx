import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/StatusBadge";

export default async function PlacesListPage() {
  const places = await prisma.place.findMany({ orderBy: { id: "asc" } });
  const names = await prisma.translation.findMany({
    where: { entityType: "place", field: "name" },
  });
  const nameOf = (id: number, locale: string): string =>
    names.find((row) => row.entityId === id && row.locale === locale)?.value ??
    "—";

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-forest-900">Địa điểm</h1>
        <Link
          href="/admin/places/new"
          className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
        >
          + Thêm địa điểm
        </Link>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-sage-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream text-xs text-stone-500">
            <tr>
              <th className="px-4 py-2 font-medium">Slug</th>
              <th className="px-4 py-2 font-medium">Tên (vi)</th>
              <th className="px-4 py-2 font-medium">Tên (en)</th>
              <th className="px-4 py-2 font-medium">Trạng thái</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-sage-100">
            {places.map((place) => (
              <tr key={place.id}>
                <td className="px-4 py-2 font-mono text-xs">{place.slug}</td>
                <td className="px-4 py-2">{nameOf(place.id, "vi")}</td>
                <td className="px-4 py-2">{nameOf(place.id, "en")}</td>
                <td className="px-4 py-2">
                  <StatusBadge status={place.status} />
                </td>
                <td className="px-4 py-2 text-right">
                  <Link
                    href={`/admin/places/${place.id}`}
                    className="text-xs text-forest-700 underline"
                  >
                    Sửa
                  </Link>
                </td>
              </tr>
            ))}
            {places.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-xs text-stone-500"
                >
                  Chưa có địa điểm nào — bấm “Thêm địa điểm” để bắt đầu.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}