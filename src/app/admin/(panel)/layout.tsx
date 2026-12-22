import type { ReactNode } from "react";
import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/admin";

// Nhóm route (panel): mọi trang quản trị trừ /admin/login đều qua đây —
// guard tập trung một lần thay vì lặp lại ở từng trang.
export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAdmin();
  return (
    <div className="min-h-screen bg-cream">
      <AdminNav email={user.email} role={user.role} />
      <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
}