"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES: ContentStatus[] = ["draft", "review", "published"];

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

// null = bỏ trống; "bad" = người dùng nhập sai định dạng số.
function optInt(
  formData: FormData,
  key: string,
): number | null | "bad" {
  const raw = str(formData, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isInteger(value) ? value : "bad";
}

function parseStatus(raw: string): ContentStatus {
  return (STATUSES as string[]).includes(raw)
    ? (raw as ContentStatus)
    : "draft";
}

async function writeTexts(
  entityId: number,
  nameVi: string,
  nameEn: string,
  descVi: string,
  descEn: string,
): Promise<void> {
  await prisma.translation.deleteMany({
    where: {
      entityType: "artifact",
      entityId,
      field: { in: ["name", "description"] },
    },
  });
  const rows = [
    {
      entityType: "artifact",
      entityId,
      locale: "vi",
      field: "name",
      value: nameVi,
    },
    ...(nameEn
      ? [
          {
            entityType: "artifact",
            entityId,
            locale: "en",
            field: "name",
            value: nameEn,
          },
        ]
      : []),
    ...(descVi
      ? [
          {
            entityType: "artifact",
            entityId,
            locale: "vi",
            field: "description",
            value: descVi,
          },
        ]
      : []),
    ...(descEn
      ? [
          {
            entityType: "artifact",
            entityId,
            locale: "en",
            field: "description",
            value: descEn,
          },
        ]
      : []),
  ];
  await prisma.translation.createMany({ data: rows });
}

export async function createArtifactAction(formData: FormData) {
  const user = await requireAdmin();
  const slug = str(formData, "slug");
  const nameVi = str(formData, "nameVi");
  const nameEn = str(formData, "nameEn");
  if (!SLUG_RE.test(slug)) redirect("/admin/artifacts/new?error=slug");
  if (!nameVi) redirect("/admin/artifacts/new?error=name");
  const ethnicGroupId = optInt(formData, "ethnicGroupId");
  const placeId = optInt(formData, "placeId");
  if (ethnicGroupId === "bad" || placeId === "bad") {
    redirect("/admin/artifacts/new?error=ref");
  }
  const exists = await prisma.artifact.findUnique({ where: { slug } });
  if (exists) redirect("/admin/artifacts/new?error=slug_exists");

  const artifact = await prisma.artifact.create({
    data: {
      slug,
      ethnicGroupId,
      placeId,
      era: str(formData, "era") || null,
      material: str(formData, "material") || null,
      status: parseStatus(str(formData, "status")),
    },
  });
  await writeTexts(
    artifact.id,
    nameVi,
    nameEn,
    str(formData, "descVi"),
    str(formData, "descEn"),
  );
  await prisma.auditLog.create({
    data: {
      userId: user.uid,
      action: "create",
      entity: "artifact",
      entityId: artifact.id,
    },
  });
  revalidatePath("/admin/artifacts");
  redirect("/admin/artifacts");
}

export async function updateArtifactAction(formData: FormData) {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) redirect("/admin/artifacts");
  const artifact = await prisma.artifact.findUnique({ where: { id } });
  if (!artifact) redirect("/admin/artifacts");

  const slug = str(formData, "slug");
  const nameVi = str(formData, "nameVi");
  if (!SLUG_RE.test(slug) || !nameVi) {
    redirect(`/admin/artifacts/${id}?error=slug`);
  }
  const ethnicGroupId = optInt(formData, "ethnicGroupId");
  const placeId = optInt(formData, "placeId");
  if (ethnicGroupId === "bad" || placeId === "bad") {
    redirect(`/admin/artifacts/${id}?error=ref`);
  }
  const clash = await prisma.artifact.findUnique({ where: { slug } });
  if (clash && clash.id !== id) {
    redirect(`/admin/artifacts/${id}?error=slug_exists`);
  }

  await prisma.artifact.update({
    where: { id },
    data: {
      slug,
      ethnicGroupId,
      placeId,
      era: str(formData, "era") || null,
      material: str(formData, "material") || null,
      status: parseStatus(str(formData, "status")),
    },
  });
  await writeTexts(
    id,
    nameVi,
    str(formData, "nameEn"),
    str(formData, "descVi"),
    str(formData, "descEn"),
  );
  await prisma.auditLog.create({
    data: { userId: user.uid, action: "update", entity: "artifact", entityId: id },
  });
  revalidatePath("/admin/artifacts");
  revalidatePath(`/admin/artifacts/${id}`);
  redirect("/admin/artifacts");
}

export async function deleteArtifactAction(formData: FormData) {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) redirect("/admin/artifacts");
  const artifact = await prisma.artifact.findUnique({ where: { id } });
  if (!artifact) redirect("/admin/artifacts");
  // Hiện vật đã xuất bản phải chuyển trạng thái trước khi xoá.
  if (artifact.status === "published") redirect(`/admin/artifacts/${id}`);

  await prisma.artifact.delete({ where: { id } });
  await prisma.translation.deleteMany({
    where: { entityType: "artifact", entityId: id },
  });
  await prisma.auditLog.create({
    data: { userId: user.uid, action: "delete", entity: "artifact", entityId: id },
  });
  revalidatePath("/admin/artifacts");
  redirect("/admin/artifacts");
}