"use server";

import { revalidatePath } from "next/cache";
import type { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

const ENTITIES = ["place", "artifact"] as const;
type Entity = (typeof ENTITIES)[number];

// Hàng đợi duyệt chỉ xoay quanh các bước: gửi duyệt / duyệt / trả nháp.
const ALLOWED_STATUSES: ContentStatus[] = ["review", "published", "draft"];

export async function setReviewStatusAction(formData: FormData) {
  const admin = await requireAdmin();

  const entityRaw = String(formData.get("entity") ?? "");
  const idRaw = Number(formData.get("id"));
  const statusRaw = String(formData.get("status") ?? "");

  if (!(ENTITIES as readonly string[]).includes(entityRaw)) return;
  const entity = entityRaw as Entity;
  if (!Number.isInteger(idRaw) || idRaw <= 0) return;
  if (!(ALLOWED_STATUSES as readonly string[]).includes(statusRaw)) return;
  const status = statusRaw as ContentStatus;

  // Prisma delegate place/artifact có chữ ký khác nhau — tách nhánh rõ ràng.
  const exists =
    entity === "place"
      ? await prisma.place.findUnique({
          where: { id: idRaw },
          select: { id: true },
        })
      : await prisma.artifact.findUnique({
          where: { id: idRaw },
          select: { id: true },
        });
  if (!exists) return;

  if (entity === "place") {
    await prisma.place.update({ where: { id: idRaw }, data: { status } });
  } else {
    await prisma.artifact.update({ where: { id: idRaw }, data: { status } });
  }
  await prisma.auditLog.create({
    data: {
      userId: admin.uid,
      action: "status",
      entity,
      entityId: idRaw,
    },
  });

  revalidatePath("/admin", "layout");
  // Trang công khai là động (layout đọc cookie/header) nên luôn mới;
  // làm mới danh sách explore để chắc chắn.
  revalidatePath("/vi/explore");
  revalidatePath("/en/explore");
}