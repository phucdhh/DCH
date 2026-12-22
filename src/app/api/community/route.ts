import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isPostKind } from "@/lib/community";

// Đăng bài cộng đồng (MVP, không cần đăng nhập): kiểm tra độ dài + kind,
// lưu thẳng status published; kiểm duyệt thủ công qua admin sẽ làm sau.
export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const data = payload as Record<string, unknown>;
  const authorName = typeof data.authorName === "string" ? data.authorName.trim() : "";
  const kind = typeof data.kind === "string" ? data.kind : "story";
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const body = typeof data.body === "string" ? data.body.trim() : "";
  const bodyEn = typeof data.bodyEn === "string" ? data.bodyEn.trim() : "";

  if (!authorName || authorName.length > 40) {
    return NextResponse.json({ error: "bad_author" }, { status: 400 });
  }
  if (!isPostKind(kind)) {
    return NextResponse.json({ error: "bad_kind" }, { status: 400 });
  }
  if (!body || body.length > 2000) {
    return NextResponse.json({ error: "bad_body" }, { status: 400 });
  }
  if (title.length > 120) {
    return NextResponse.json({ error: "bad_title" }, { status: 400 });
  }

  const post = await prisma.communityPost.create({
    data: {
      authorName,
      kind,
      title: title || null,
      body,
      bodyEn: bodyEn || null,
      points: 0,
      status: "published",
    },
    select: { id: true },
  });
  return NextResponse.json({ ok: true, id: post.id });
}