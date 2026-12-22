import Link from "next/link";
import type { Role } from "@prisma/client";

type NavLink = { href: string; label: string; adminOnly?: boolean };

const LINKS: NavLink[] = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/places", label: "Địa điểm" },
  { href: "/admin/artifacts", label: "Hiện vật" },
  { href: "/admin/review", label: "Duyệt bài" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/users", label: "Người dùng", adminOnly: true },
  { href: "/admin/account", label: "Tài khoản" },
];

export function AdminNav({ email, role }: { email: string; role: Role }) {
  return (
    <header className="border-b border-sage-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
        <span className="text-sm font-semibold text-forest-900">
          DCH Quản trị
        </span>
        <nav className="flex gap-1">
          {LINKS.filter((link) => !link.adminOnly || role === "admin").map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1.5 text-xs text-stone-600 hover:bg-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="ml-auto text-xs text-stone-500">
          {email} — {role}
        </span>
        <form action="/admin/logout" method="post">
          <button
            type="submit"
            className="rounded-full border border-sage-200 px-3 py-1.5 text-xs text-stone-600"
          >
            Đăng xuất
          </button>
        </form>
      </div>
    </header>
  );
}