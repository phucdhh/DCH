import type { ContentStatus } from "@prisma/client";

// Pills trạng thái dùng chung cho mọi trang admin (tránh lặp hằng số).
export const STATUS_STYLES: Record<ContentStatus, string> = {
  draft: "bg-stone-100 text-stone-600",
  review: "bg-amber-100 text-amber-800",
  published: "bg-emerald-100 text-emerald-800",
};

export const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Nháp",
  review: "Cần duyệt",
  published: "Đã xuất bản",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}