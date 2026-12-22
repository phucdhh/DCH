import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { StatusBadge } from "@/components/StatusBadge";
import { setReviewStatusAction } from "./actions";

function ReviewRow({
  entity,
  id,
  slug,
  viName,
  enName,
  extra,
  editHref,
}: {
  entity: "place" | "artifact";
  id: number;
  slug: string;
  viName: string;
  enName: string;
  extra?: string;
  editHref: string;
}) {
  return (
    <tr>
      <td className="px-4 py-2 font-mono text-xs">{slug}</td>
      <td className="px-4 py-2">{viName}</td>
      <td className="px-4 py-2">{enName}</td>
      <td className="px-4 py-2">{extra ?? "—"}</td>
      <td className="px-4 py-2">
        <StatusBadge status="review" />
      </td>
      <td className="px-4 py-2">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <form action={setReviewStatusAction}>
            <input type="hidden" name="entity" value={entity} />
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="published" />
            <button
              type="submit"
              className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Duyệt
            </button>
          </form>
          <form action={setReviewStatusAction}>
            <input type="hidden" name="entity" value={entity} />
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value="draft" />
            <button
              type="submit"
              className="rounded-full border border-sage-200 px-3 py-1 text-xs text-stone-600 hover:bg-cream"
            >
              Trả về nháp
            </button>
          </form>
          <Link
            href={editHref}
            className="text-xs text-forest-700 underline"
          >
            Sửa
          </Link>
        </div>
      </td>
    </tr>
  );
}

export default async function ReviewQueuePage() {
  await requireAdmin();

  const [places, artifacts] = await Promise.all([
    prisma.place.findMany({
      where: { status: "review" },
      orderBy: { id: "asc" },
      include: { province: { select: { name: true } } },
    }),
    prisma.artifact.findMany({
      where: { status: "review" },
      orderBy: { id: "asc" },
      include: { ethnicGroup: { select: { name: true } } },
    }),
  ]);

  const names = await prisma.translation.findMany({
    where: {
      entityType: { in: ["place", "artifact"] },
      field: "name",
      locale: { in: ["vi", "en"] },
    },
  });
  const nameOf = (entityType: string, id: number, locale: string): string =>
    names.find(
      (row) => row.entityType === entityType && row.entityId === id && row.locale === locale,
    )?.value ?? "—";

  const empty = places.length === 0 && artifacts.length === 0;

  return (
    <div>
      <h1 className="text-xl font-semibold text-forest-900">Duyệt bài</h1>
      <p className="mt-1 text-sm text-stone-600">
        Hàng đợi các nội dung đang chờ duyệt. “Duyệt” sẽ xuất bản công khai;
        “Trả về nháp” gửi lại người biên tập.
      </p>

      {empty ? (
        <div className="mt-6 rounded-2xl border border-sage-200 bg-white p-8 text-center text-sm text-stone-500">
          Hàng trống — không có nội dung nào đang chờ duyệt. 🎉
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {places.length > 0 ? (
            <section>
              <h2 className="text-sm font-semibold text-forest-900">
                Địa điểm chờ duyệt ({places.length})
              </h2>
              <div className="mt-2 overflow-hidden rounded-2xl border border-sage-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream text-xs text-stone-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Slug</th>
                      <th className="px-4 py-2 font-medium">Tên (vi)</th>
                      <th className="px-4 py-2 font-medium">Tên (en)</th>
                      <th className="px-4 py-2 font-medium">Tỉnh/thành</th>
                      <th className="px-4 py-2 font-medium">Trạng thái</th>
                      <th className="px-4 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage-100">
                    {places.map((place) => (
                      <ReviewRow
                        key={place.id}
                        entity="place"
                        id={place.id}
                        slug={place.slug}
                        viName={nameOf("place", place.id, "vi")}
                        enName={nameOf("place", place.id, "en")}
                        extra={place.province?.name}
                        editHref={`/admin/places/${place.id}`}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {artifacts.length > 0 ? (
            <section>
              <h2 className="text-sm font-semibold text-forest-900">
                Hiện vật chờ duyệt ({artifacts.length})
              </h2>
              <div className="mt-2 overflow-hidden rounded-2xl border border-sage-200 bg-white">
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
                      <ReviewRow
                        key={artifact.id}
                        entity="artifact"
                        id={artifact.id}
                        slug={artifact.slug}
                        viName={nameOf("artifact", artifact.id, "vi")}
                        enName={nameOf("artifact", artifact.id, "en")}
                        extra={artifact.ethnicGroup?.name}
                        editHref={`/admin/artifacts/${artifact.id}`}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}