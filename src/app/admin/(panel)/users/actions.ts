"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { hashPassword } from "@/lib/password";

const MIN_PASSWORD = 12; // Khớp chính sách scripts/seed-admin.mjs
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Chỉ tạo/hạ về editor (viết bài) hoặc learner (học tiếng Anh).
// Tài khoản admin là seeded một lần, không tạo qua UI — giữ "admin duy nhất".
const MANAGED_ROLES: Role[] = ["editor", "learner"];

// Trang/ngành hành động người dùng chỉ dành cho admin (editor bị từ chối).
async function requireAdminRole() {
  const user = await requireAdmin();
  if (user.role !== "admin") redirect("/admin");
  return user;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function createUserAction(formData: FormData) {
  const admin = await requireAdminRole();
  const email = str(formData, "email").toLowerCase();
  const displayName = str(formData, "displayName");
  const roleRaw = str(formData, "role");
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email)) redirect("/admin/users?error=email");
  if (!MANAGED_ROLES.includes(roleRaw as Role)) {
    redirect("/admin/users?error=role");
  }
  if (password.length < MIN_PASSWORD) redirect("/admin/users?error=password");
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) redirect("/admin/users?error=email_exists");

  const user = await prisma.user.create({
    data: {
      email,
      displayName: displayName || null,
      role: roleRaw as Role,
      passwordHash: hashPassword(password),
    },
  });
  await prisma.auditLog.create({
    data: {
      userId: admin.uid,
      action: "create",
      entity: "user",
      entityId: user.id,
    },
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?ok=created");
}

export async function resetUserPasswordAction(formData: FormData) {
  const admin = await requireAdminRole();
  const id = Number(str(formData, "id"));
  const password = String(formData.get("password") ?? "");
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/users?error=not_found");
  if (password.length < MIN_PASSWORD) redirect("/admin/users?error=password");

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) redirect("/admin/users?error=not_found");

  await prisma.user.update({
    where: { id },
    data: { passwordHash: hashPassword(password) },
  });
  await prisma.auditLog.create({
    data: {
      userId: admin.uid,
      action: "reset_password",
      entity: "user",
      entityId: id,
    },
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?ok=password");
}

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireAdminRole();
  const id = Number(str(formData, "id"));
  const roleRaw = str(formData, "role");
  if (!Number.isInteger(id) || id === admin.uid) {
    redirect("/admin/users?error=self");
  }
  if (!MANAGED_ROLES.includes(roleRaw as Role)) {
    redirect("/admin/users?error=role");
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) redirect("/admin/users?error=not_found");
  // Không hạ admin cuối cùng xuống (hệ thống phải luôn có ít nhất một admin).
  if (target.role === "admin") {
    const admins = await prisma.user.count({ where: { role: "admin" } });
    if (admins <= 1) redirect("/admin/users?error=last_admin");
  }

  await prisma.user.update({ where: { id }, data: { role: roleRaw as Role } });
  await prisma.auditLog.create({
    data: {
      userId: admin.uid,
      action: "update_role",
      entity: "user",
      entityId: id,
    },
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?ok=role");
}

export async function deleteUserAction(formData: FormData) {
  const admin = await requireAdminRole();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id) || id === admin.uid) {
    redirect("/admin/users?error=self");
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) redirect("/admin/users?error=not_found");
  if (target.role === "admin") {
    const admins = await prisma.user.count({ where: { role: "admin" } });
    if (admins <= 1) redirect("/admin/users?error=last_admin");
  }

  // Dọn các quan hệ FK tới User; audit log được giữ lại nhưng gỡ liên kết.
  await prisma.gameAttempt.deleteMany({ where: { userId: id } });
  await prisma.userProgress.deleteMany({ where: { userId: id } });
  await prisma.vocabReview.deleteMany({ where: { userId: id } });
  await prisma.favorite.deleteMany({ where: { userId: id } });
  await prisma.auditLog.updateMany({
    where: { userId: id },
    data: { userId: null },
  });
  await prisma.user.delete({ where: { id } });
  await prisma.auditLog.create({
    data: {
      userId: admin.uid,
      action: "delete",
      entity: "user",
      entityId: id,
    },
  });
  revalidatePath("/admin/users");
  redirect("/admin/users?ok=deleted");
}
