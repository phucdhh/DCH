import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteArtifactAction, updateArtifactAction } from "../actions";

const ERRORS: Record<string, string> = {
  slug: "Slug chỉ gồm a–z, 0–9 và dấu gạch ngang; tên tiếng Việt bắt buộc.",
  slug_exists: "Slug đã tồn tại.",
  ref: "Nhóm dân tộc / địa điểm phải là số nguyên hợp lệ.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export default async function EditArtifactPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();
  const artifact = await prisma.artifact.findUnique({
    where: { id: numericId },
  });
  if (!artifact) notFound();

  const [texts, ethnicGroups, places] = await Promise.all([
    prisma.translation.findMany({
      where: {
        entityType: "artifact",
        entityId: artifact.id,
        field: { in: ["name", "description"] },
      },
    }),
    prisma.ethnicGroup.findMany({ orderBy: { name: "asc" } }),
    prisma.place.findMany({ orderBy: { id: "asc" }, select: { id: true, slug: true } }),
  ]);
  const pick = (locale: string, field: string): string =>
    texts.find((row) => row.locale === locale && row.field === field)
      ?.value ?? "";
  const placeNames = await prisma.translation.findMany({
    where: { entityType: "place", field: "name", locale: "vi" },
  });
  const placeNameOf = (placeId: number, slug: string): string =>
    placeNames.find((row) => row.entityId === placeId)?.value ?? slug;

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-forest-900">
        Sửa hiện vật #{artifact.id}
      </h1>
      <p className="mt-1 text-xs text-stone-500">
        Trạng thái hiện tại: {artifact.status}
      </p>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      <form
        action={updateArtifactAction}
        className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={artifact.id} />
        <label className="block text-xs font-medium text-stone-600">
          Slug
          <input
            name="slug"
            required
            defaultValue={artifact.slug}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Việt
          <input
            name="nameVi"
            required
            defaultValue={pick("vi", "name")}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Anh
          <input
            name="nameEn"
            defaultValue={pick("en", "name")}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mô tả tiếng Việt
          <textarea
            name="descVi"
            rows={3}
            defaultValue={pick("vi", "description")}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mô tả tiếng Anh
          <textarea
            name="descEn"
            rows={3}
            defaultValue={pick("en", "description")}
            className={inputClass}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-stone-600">
            Nhóm dân tộc
            <select
              name="ethnicGroupId"
              defaultValue={artifact.ethnicGroupId ?? ""}
              className={inputClass}
            >
              <option value="">(chưa chọn)</option>
              {ethnicGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Địa điểm gắn kèm
            <select
              name="placeId"
              defaultValue={artifact.placeId ?? ""}
              className={inputClass}
            >
              <option value="">(chưa chọn)</option>
              {places.map((place) => (
                <option key={place.id} value={place.id}>
                  {placeNameOf(place.id, place.slug)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Thời kỳ
            <input
              name="era"
              defaultValue={artifact.era ?? ""}
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Chất liệu
            <input
              name="material"
              defaultValue={artifact.material ?? ""}
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Trạng thái
            <select
              name="status"
              defaultValue={artifact.status}
              className={inputClass}
            >
              <option value="draft">Nháp</option>
              <option value="review">Cần duyệt</option>
              <option value="published">Đã xuất bản</option>
            </select>
          </label>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
          >
            Lưu thay đổi
          </button>
          <Link
            href="/admin/artifacts"
            className="rounded-full border border-sage-200 px-4 py-2 text-xs text-stone-600"
          >
            Quay lại
          </Link>
        </div>
      </form>
      {artifact.status === "published" ? (
        <p className="mt-3 text-xs text-stone-500">
          Hiện vật đang published — chuyển sang nháp/cần duyệt trước khi xoá.
        </p>
      ) : (
        <form action={deleteArtifactAction} className="mt-3">
          <input type="hidden" name="id" value={artifact.id} />
          <button type="submit" className="text-xs text-red-600 underline">
            Xoá hiện vật này
          </button>
        </form>
      )}
    </div>
  );
}