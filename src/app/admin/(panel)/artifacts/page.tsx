import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/StatusBadge";

export default async function ArtifactsListPage() {
  const artifacts = await prisma.artifact.findMany({
    orderBy: { id: "asc" },
    include: { ethnicGroup: { select: { name: true } } },
  });
  const names = await prisma.translation.findMany({
    where: { entityType: "artifact", field: "name" },
  });
  const nameOf = (id: number, locale: string): string =>
    names.find((row) => row.entityId === id && row.locale === locale)?.value ??
    "—";

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-forest-900">Hiện vật</h1>
        <Link
          href="/admin/artifacts/new"
          className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
        >
          + Thêm hiện vật
        </Link>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-sage-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream text-xs text-stone-500">
            <tr>
              <th className="px-4 py-2 font-medium">Slug</th>
              <th className="px-4 py-2 font-medium">Tên (vi)</th>
              <th className="px-4 py-2 font-medium">Tên (en)</th>
              <th className="px-4 py-2 font-medium">Nhóm dân tộc</th>
              <th className="px-4 py-2 font-medium">Trạng thái</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-sage-100">
            {artifacts.map((artifact) => (
              <tr key={artifact.id}>
                <td className="px-4 py-2 font-mono text-xs">{artifact.slug}</td>
                <td className="px-4 py-2">{nameOf(artifact.id, "vi")}</td>
                <td className="px-4 py-2">{nameOf(artifact.id, "en")}</td>
                <td className="px-4 py-2">
                  {artifact.ethnicGroup?.name ?? "—"}
                </td>
                <td className="px-4 py-2">
                  <StatusBadge status={artifact.status} />
                </td>
                <td className="px-4 py-2 text-right">
                  <Link
                    href={`/admin/artifacts/${artifact.id}`}
                    className="text-xs text-forest-700 underline"
                  >
                    Sửa
                  </Link>
                </td>
              </tr>
            ))}
            {artifacts.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-xs text-stone-500"
                >
                  Chưa có hiện vật nào — bấm “Thêm hiện vật” để bắt đầu.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}