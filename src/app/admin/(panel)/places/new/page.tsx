import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createPlaceAction } from "../actions";

const ERRORS: Record<string, string> = {
  slug: "Slug chỉ gồm a–z, 0–9 và dấu gạch ngang.",
  slug_exists: "Slug đã tồn tại.",
  name: "Tên tiếng Việt bắt buộc nhập.",
  lat: "Toạ độ phải là số.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export default async function NewPlacePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const mediaList = await prisma.media.findMany({
    where: { kind: "image" },
    orderBy: { id: "desc" },
    select: { id: true, credit: true },
  });
  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-forest-900">
        Thêm địa điểm
      </h1>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      <form
        action={createPlaceAction}
        className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
      >
        <label className="block text-xs font-medium text-stone-600">
          Slug (bắt buộc, duy nhất)
          <input
            name="slug"
            required
            placeholder="vd: nha-rang"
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
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-stone-600">
            Hạng mục
            <input
              name="category"
              placeholder="vd: di-tich"
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Trạng thái
            <select name="status" className={inputClass} defaultValue="draft">
              <option value="draft">Nháp</option>
              <option value="review">Cần duyệt</option>
              <option value="published">Đã xuất bản</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Vĩ độ
            <input name="lat" inputMode="decimal" className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Kinh độ
            <input name="lng" inputMode="decimal" className={inputClass} />
          </label>
        </div>
        <label className="block text-xs font-medium text-stone-600">
          Ảnh bìa
          <select name="coverMediaId" className={inputClass}>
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
            Lưu
          </button>
          <Link
            href="/admin/places"
            className="rounded-full border border-sage-200 px-4 py-2 text-xs text-stone-600"
          >
            Huỷ
          </Link>
        </div>
      </form>
    </div>
  );
}