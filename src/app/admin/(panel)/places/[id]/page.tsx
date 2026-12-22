import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deletePlaceAction, updatePlaceAction } from "../actions";

const ERRORS: Record<string, string> = {
  slug: "Slug chỉ gồm a–z, 0–9 và dấu gạch ngang; tên tiếng Việt bắt buộc.",
  slug_exists: "Slug đã tồn tại.",
  lat: "Toạ độ phải là số.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export default async function EditPlacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();
  const place = await prisma.place.findUnique({
    where: { id: numericId },
  });
  if (!place) notFound();

  const names = await prisma.translation.findMany({
    where: { entityType: "place", entityId: place.id, field: "name" },
  });
  const nameVi = names.find((row) => row.locale === "vi")?.value ?? "";
  const nameEn = names.find((row) => row.locale === "en")?.value ?? "";
  const mediaList = await prisma.media.findMany({
    where: { kind: "image" },
    orderBy: { id: "desc" },
    select: { id: true, credit: true },
  });

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-forest-900">
        Sửa địa điểm #{place.id}
      </h1>
      <p className="mt-1 text-xs text-stone-500">
        Trạng thái hiện tại: {place.status}
      </p>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      <form
        action={updatePlaceAction}
        className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={place.id} />
        <label className="block text-xs font-medium text-stone-600">
          Slug
          <input
            name="slug"
            required
            defaultValue={place.slug}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Việt
          <input
            name="nameVi"
            required
            defaultValue={nameVi}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Tên tiếng Anh
          <input
            name="nameEn"
            defaultValue={nameEn}
            className={inputClass}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-stone-600">
            Hạng mục
            <input
              name="category"
              defaultValue={place.category ?? ""}
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Trạng thái
            <select
              name="status"
              defaultValue={place.status}
              className={inputClass}
            >
              <option value="draft">Nháp</option>
              <option value="review">Cần duyệt</option>
              <option value="published">Đã xuất bản</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Vĩ độ
            <input
              name="lat"
              inputMode="decimal"
              defaultValue={place.lat ?? ""}
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Kinh độ
            <input
              name="lng"
              inputMode="decimal"
              defaultValue={place.lng ?? ""}
              className={inputClass}
            />
          </label>
        </div>
        <label className="block text-xs font-medium text-stone-600">
          Ảnh bìa
          <select
            name="coverMediaId"
            className={inputClass}
            defaultValue={place.coverMediaId ?? ""}
          >
            <option value="">— Không có ảnh —</option>
            {mediaList.map((media) => (
              <option key={media.id} value={media.id}>
                #{media.id} — {media.credit}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
          >
            Lưu thay đổi
          </button>
          <Link
            href="/admin/places"
            className="rounded-full border border-sage-200 px-4 py-2 text-xs text-stone-600"
          >
            Quay lại
          </Link>
        </div>
      </form>
      {place.status === "published" ? (
        <p className="mt-3 text-xs text-stone-500">
          Địa điểm đang published — chuyển sang nháp/cần duyệt trước khi xoá.
        </p>
      ) : (
        <form action={deletePlaceAction} className="mt-3">
          <input type="hidden" name="id" value={place.id} />
          <button type="submit" className="text-xs text-red-600 underline">
            Xoá địa điểm này
          </button>
        </form>
      )}
    </div>
  );
}