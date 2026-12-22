import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MediaDelete } from "./MediaDelete";
import { MediaUploader } from "./MediaUploader";

export const metadata: Metadata = { title: "Media — DCH Quản trị" };
export const dynamic = "force-dynamic";

// Bản thu gọn 400px để lưới admin nhẹ hơn bản orig.
function thumbSrc(mediaPath: string): string {
  return `/api/media/${mediaPath.replace(/-orig\.([a-z0-9]+)$/, "-400.$1")}`;
}

export default async function AdminMediaPage() {
  const media = await prisma.media.findMany({
    orderBy: { id: "desc" },
    take: 200,
  });

  return (
    <div>
      <h1 className="text-xl font-semibold text-forest-900">Media</h1>
      <p className="mt-1 text-xs text-stone-500">
        Ảnh tải lên tự động tạo các kích thước WebP + AVIF. Credit và license
        bắt buộc phục vụ ghi nguồn công khai.
      </p>
      <MediaUploader />
      {media.length === 0 ? (
        <p className="mt-6 text-xs text-stone-500">Chưa có media nào.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-sage-200 bg-white p-3"
            >
              <a
                href={`/api/media/${item.path}`}
                target="_blank"
                rel="noreferrer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbSrc(item.path)}
                  alt={item.altKey ?? item.credit}
                  loading="lazy"
                  className="h-32 w-full rounded-lg bg-cream object-cover"
                />
              </a>
              <p className="mt-2 text-xs font-medium text-forest-900">
                #{item.id} — {item.credit}
              </p>
              <p className="text-[10px] text-stone-500">
                {item.license} · {item.width}×{item.height} ·{" "}
                {Math.round((item.bytes ?? 0) / 1024)} KB
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] text-stone-400">
                  {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                </span>
                <MediaDelete id={item.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}