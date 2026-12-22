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
function optFloat(
  formData: FormData,
  key: string,
): number | null | "bad" {
  const raw = str(formData, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : "bad";
}

function parseStatus(raw: string): ContentStatus {
  return (STATUSES as string[]).includes(raw)
    ? (raw as ContentStatus)
    : "draft";
}

// Ảnh bìa: chỉ nhận id của media kind=image đang có trong thư viện;
// id lạ/bỏ trống → null (không gây lỗi FK).
async function resolveCoverMediaId(raw: string): Promise<number | null> {
  if (!raw) return null;
  const id = Number(raw);
  if (!Number.isInteger(id)) return null;
  const media = await prisma.media.findUnique({
    where: { id },
    select: { kind: true },
  });
  return media && media.kind === "image" ? id : null;
}

async function writeNames(
  entityId: number,
  nameVi: string,
  nameEn: string,
): Promise<void> {
  await prisma.translation.deleteMany({
    where: { entityType: "place", entityId, field: "name" },
  });
  await prisma.translation.createMany({
    data: [
      {
        entityType: "place",
        entityId,
        locale: "vi",
        field: "name",
        value: nameVi,
      },
      ...(nameEn
        ? [
            {
              entityType: "place",
              entityId,
              locale: "en",
              field: "name",
              value: nameEn,
            },
          ]
        : []),
    ],
  });
}

export async function createPlaceAction(formData: FormData) {
  const user = await requireAdmin();
  const slug = str(formData, "slug");
  const nameVi = str(formData, "nameVi");
  const nameEn = str(formData, "nameEn");
  if (!SLUG_RE.test(slug)) redirect("/admin/places/new?error=slug");
  if (!nameVi) redirect("/admin/places/new?error=name");
  const lat = optFloat(formData, "lat");
  const lng = optFloat(formData, "lng");
  if (lat === "bad" || lng === "bad") redirect("/admin/places/new?error=lat");
  const exists = await prisma.place.findUnique({ where: { slug } });
  if (exists) redirect("/admin/places/new?error=slug_exists");

  const place = await prisma.place.create({
    data: {
      slug,
      category: str(formData, "category") || null,
      lat,
      lng,
      status: parseStatus(str(formData, "status")),
      coverMediaId: await resolveCoverMediaId(str(formData, "coverMediaId")),
    },
  });
  await writeNames(place.id, nameVi, nameEn);
  await prisma.auditLog.create({
    data: {
      userId: user.uid,
      action: "create",
      entity: "place",
      entityId: place.id,
    },
  });
  revalidatePath("/admin/places");
  redirect("/admin/places");
}

export async function updatePlaceAction(formData: FormData) {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) redirect("/admin/places");
  const place = await prisma.place.findUnique({ where: { id } });
  if (!place) redirect("/admin/places");

  const slug = str(formData, "slug");
  const nameVi = str(formData, "nameVi");
  const nameEn = str(formData, "nameEn");
  if (!SLUG_RE.test(slug) || !nameVi) {
    redirect(`/admin/places/${id}?error=slug`);
  }
  const lat = optFloat(formData, "lat");
  const lng = optFloat(formData, "lng");
  if (lat === "bad" || lng === "bad") {
    redirect(`/admin/places/${id}?error=lat`);
  }
  const clash = await prisma.place.findUnique({ where: { slug } });
  if (clash && clash.id !== id) redirect(`/admin/places/${id}?error=slug_exists`);

  await prisma.place.update({
    where: { id },
    data: {
      slug,
      category: str(formData, "category") || null,
      lat,
      lng,
      status: parseStatus(str(formData, "status")),
      coverMediaId: await resolveCoverMediaId(str(formData, "coverMediaId")),
    },
  });
  await writeNames(id, nameVi, nameEn);
  await prisma.auditLog.create({
    data: { userId: user.uid, action: "update", entity: "place", entityId: id },
  });
  revalidatePath("/admin/places");
  revalidatePath(`/admin/places/${id}`);
  redirect("/admin/places");
}

export async function deletePlaceAction(formData: FormData) {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id)) redirect("/admin/places");
  const place = await prisma.place.findUnique({ where: { id } });
  if (!place) redirect("/admin/places");
  // Địa điểm đã xuất bản phải chuyển trạng thái trước khi xoá.
  if (place.status === "published") redirect(`/admin/places/${id}`);

  await prisma.place.delete({ where: { id } });
  await prisma.translation.deleteMany({
    where: { entityType: "place", entityId: id },
  });
  await prisma.auditLog.create({
    data: { userId: user.uid, action: "delete", entity: "place", entityId: id },
  });
  revalidatePath("/admin/places");
  redirect("/admin/places");
}