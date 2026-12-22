"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { hashPassword, verifyPassword } from "@/lib/password";

const MIN_PASSWORD = 12; // Khớp chính sách scripts/seed-admin.mjs

// Đổi mật khẩu của chính mình — dùng cho cả admin lẫn editor đăng nhập /admin.
export async function changePasswordAction(formData: FormData) {
  const user = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < MIN_PASSWORD) redirect("/admin/account?error=weak");
  if (next !== confirm) redirect("/admin/account?error=mismatch");

  const row = await prisma.user.findUnique({ where: { id: user.uid } });
  if (!row || !verifyPassword(current, row.passwordHash)) {
    redirect("/admin/account?error=current");
  }
  if (next === current) redirect("/admin/account?error=same");

  await prisma.user.update({
    where: { id: user.uid },
    data: { passwordHash: hashPassword(next) },
  });
  await prisma.auditLog.create({
    data: {
      userId: user.uid,
      action: "change_password",
      entity: "user",
      entityId: user.uid,
    },
  });
  revalidatePath("/admin/account");
  redirect("/admin/account?ok=1");
}
