import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createArtifactAction } from "../actions";

const ERRORS: Record<string, string> = {
  slug: "Slug chỉ gồm a–z, 0–9 và dấu gạch ngang.",
  slug_exists: "Slug đã tồn tại.",
  name: "Tên tiếng Việt bắt buộc nhập.",
  ref: "Nhóm dân tộc / địa điểm phải là số nguyên hợp lệ.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export default async function NewArtifactPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [ethnicGroups, places] = await Promise.all([
    prisma.ethnicGroup.findMany({ orderBy: { name: "asc" } }),
    prisma.place.findMany({ orderBy: { id: "asc" }, select: { id: true, slug: true } }),
  ]);
  const placeNames = await prisma.translation.findMany({
    where: { entityType: "place", field: "name", locale: "vi" },
  });
  const placeNameOf = (id: number, slug: string): string =>
    placeNames.find((row) => row.entityId === id)?.value ?? slug;

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-forest-900">Thêm hiện vật</h1>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      <form
        action={createArtifactAction}
        className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
      >
        <label className="block text-xs font-medium text-stone-600">
          Slug (bắt buộc, duy nhất)
          <input
            name="slug"
            required
            placeholder="vd: dan-do"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Việt (bắt buộc)
          <input name="nameVi" required className={inputClass} />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Anh
          <input name="nameEn" className={inputClass} />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mô tả tiếng Việt
          <textarea name="descVi" rows={3} className={inputClass} />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mô tả tiếng Anh
          <textarea name="descEn" rows={3} className={inputClass} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-stone-600">
            Nhóm dân tộc
            <select
              name="ethnicGroupId"
              defaultValue=""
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
            <select name="placeId" defaultValue="" className={inputClass}>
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
            <input name="era" className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Chất liệu
            <input name="material" className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Trạng thái
            <select name="status" defaultValue="draft" className={inputClass}>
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
            Lưu
          </button>
          <Link
            href="/admin/artifacts"
            className="rounded-full border border-sage-200 px-4 py-2 text-xs text-stone-600"
          >
            Huỷ
          </Link>
        </div>
      </form>
    </div>
  );
}