"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, SESSION_TTL_DAYS, createSessionToken } from "@/lib/session";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/admin/login?error=1");

  const user = await prisma.user.findUnique({ where: { email } });
  const allowed =
    user?.role === "admin" || user?.role === "editor";
  if (!user || !allowed || !verifyPassword(password, user.passwordHash)) {
    redirect("/admin/login?error=1");
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(user.id, user.role), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
  redirect("/admin");
}
