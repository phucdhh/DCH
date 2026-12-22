import { prisma } from "@/lib/prisma";
import type { Locale } from "@/i18n/config";

export type CommunityPostKind = "story" | "poster" | "lesson";

export type CommunityPostItem = {
  id: number;
  authorName: string;
  kind: CommunityPostKind;
  title: string | null;
  body: string;
  bodyEn: string | null;
  points: number;
  createdAt: Date;
};

const KINDS: CommunityPostKind[] = ["story", "poster", "lesson"];

export function isPostKind(value: string): value is CommunityPostKind {
  return (KINDS as string[]).includes(value);
}

// Feed công khai: bài đã xuất bản, mới nhất trước; ưu tiên bản dịch theo locale.
export async function listCommunityPosts(locale: Locale): Promise<CommunityPostItem[]> {
  const posts = await prisma.communityPost.findMany({
    where: { status: "published" },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return posts.map((p) => ({
    id: p.id,
    authorName: p.authorName,
    kind: isPostKind(p.kind) ? p.kind : "story",
    title: p.title,
    body: locale === "en" && p.bodyEn ? p.bodyEn : p.body,
    bodyEn: locale === "en" ? null : p.bodyEn,
    points: p.points,
    createdAt: p.createdAt,
  }));
}

// Bảng xếp hạng: tác giả có tổng điểm cao nhất (gộp theo tên hiển thị).
export async function listLeaderboard(limit = 5): Promise<{ name: string; points: number }[]> {
  const rows = await prisma.communityPost.groupBy({
    by: ["authorName"],
    where: { status: "published" },
    _sum: { points: true },
    orderBy: { _sum: { points: "desc" } },
    take: limit,
  });
  return rows.map((r) => ({ name: r.authorName, points: r._sum.points ?? 0 }));
}