import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin";
import { MediaError, deleteMediaFiles, processUpload } from "@/lib/media";
import type { ProcessedUpload } from "@/lib/media";

export const dynamic = "force-dynamic";

function optString(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value || null;
}

// POST /api/admin/media — tải một ảnh lên (multipart: file + credit + license).
export async function POST(req: Request) {
  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file" }, { status: 400 });
  }
  const credit = String(formData.get("credit") ?? "").trim();
  const license = String(formData.get("license") ?? "").trim();
  if (!credit || !license) {
    return NextResponse.json({ error: "credit_license" }, { status: 400 });
  }

  let processed: ProcessedUpload;
  try {
    processed = await processUpload(file);
  } catch (err) {
    if (err instanceof MediaError) {
      return NextResponse.json(
        { error: err.code },
        { status: err.code === "size" ? 413 : 400 },
      );
    }
    throw err;
  }

  const media = await prisma.media.create({
    data: {
      kind: "image",
      path: processed.path,
      mime: file.type,
      width: processed.width,
      height: processed.height,
      bytes: processed.bytes,
      credit,
      license,
      source: optString(formData, "source"),
      consentNote: optString(formData, "consentNote"),
      altKey: optString(formData, "altKey"),
    },
  });
  await prisma.auditLog.create({
    data: {
      userId: user.uid,
      action: "create",
      entity: "media",
      entityId: media.id,
    },
  });
  revalidatePath("/admin/media");
  return NextResponse.json({ id: media.id, path: media.path }, { status: 201 });
}

// DELETE /api/admin/media?id=<id> — xoá bản ghi + toàn bộ file biến thể.
// Từ chối nếu ảnh đang là ảnh bìa của địa điểm nào.
export async function DELETE(req: Request) {
  const user = await getAdminUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "id" }, { status: 400 });
  }
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const referenced = await prisma.place.count({
    where: { coverMediaId: id },
  });
  if (referenced > 0) {
    return NextResponse.json({ error: "referenced" }, { status: 409 });
  }
  await prisma.media.delete({ where: { id } });
  await deleteMediaFiles(media.path);
  await prisma.auditLog.create({
    data: { userId: user.uid, action: "delete", entity: "media", entityId: id },
  });
  revalidatePath("/admin/media");
  return NextResponse.json({ ok: true });
}