import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export default async function AdminDashboardPage() {
  const me = await requireAdmin();
  const [placeReview, artifactReview] = await Promise.all([
    prisma.place.count({ where: { status: "review" } }),
    prisma.artifact.count({ where: { status: "review" } }),
  ]);
  const reviewCount = placeReview + artifactReview;

  return (
    <div>
      <h1 className="text-xl font-semibold text-forest-900">
        Bảng điều khiển quản trị
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Giai đoạn 1: nội dung, media và quy trình duyệt bài.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/places"
          className="rounded-2xl border border-sage-200 bg-white p-5 hover:border-forest-700"
        >
          <h2 className="text-sm font-semibold text-forest-900">Địa điểm</h2>
          <p className="mt-1 text-xs text-stone-500">
            Danh sách, thêm/sửa, trạng thái draft → review → published.
          </p>
        </Link>
        <Link
          href="/admin/artifacts"
          className="rounded-2xl border border-sage-200 bg-white p-5 hover:border-forest-700"
        >
          <h2 className="text-sm font-semibold text-forest-900">Hiện vật</h2>
          <p className="mt-1 text-xs text-stone-500">
            Danh sách, thêm/sửa, nhóm dân tộc, thời kỳ, chất liệu.
          </p>
        </Link>
        <Link
          href="/admin/review"
          className="rounded-2xl border border-sage-200 bg-white p-5 hover:border-forest-700"
        >
          <h2 className="flex items-center gap-2 text-sm font-semibold text-forest-900">
            Duyệt bài
            {reviewCount > 0 ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                {reviewCount} chờ
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Hàng đợi nội dung cần duyệt: xuất bản hoặc trả về nháp.
          </p>
        </Link>
        <Link
          href="/admin/media"
          className="rounded-2xl border border-sage-200 bg-white p-5 hover:border-forest-700"
        >
          <h2 className="text-sm font-semibold text-forest-900">Media</h2>
          <p className="mt-1 text-xs text-stone-500">
            Tải ảnh, tự động tạo kích thước WebP/AVIF, credit và license.
          </p>
        </Link>
        {me.role === "admin" ? (
          <Link
            href="/admin/users"
            className="rounded-2xl border border-sage-200 bg-white p-5 hover:border-forest-700"
          >
            <h2 className="text-sm font-semibold text-forest-900">
              Người dùng
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Tạo tài khoản biên tập / người học, đặt lại mật khẩu, phân quyền.
            </p>
          </Link>
        ) : null}
      </div>
    </div>
  );
}