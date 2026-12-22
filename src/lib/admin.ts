import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, parseSessionToken } from "@/lib/session";

export type AdminUser = { uid: number; role: Role; email: string };

// Guard dùng chung cho mọi trang/hành động trong /admin (lớp hai, ngoài middleware).
// getAdminUser: trả null thay vì redirect — dùng cho API route (trả 401 JSON).
export async function getAdminUser(): Promise<AdminUser | null> {
  const jar = await cookies();
  const session = await parseSessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user || (user.role !== "admin" && user.role !== "editor")) {
    return null;
  }
  return { uid: user.id, role: user.role, email: user.email };
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}