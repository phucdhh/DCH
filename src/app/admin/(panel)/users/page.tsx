import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import {
  createUserAction,
  resetUserPasswordAction,
  updateUserRoleAction,
} from "./actions";
import { UserDelete } from "./UserDelete";

const ERRORS: Record<string, string> = {
  email: "Email không hợp lệ.",
  email_exists: "Email đã tồn tại.",
  role: "Vai trò không hợp lệ (chỉ Biên tập hoặc Người học).",
  password: "Mật khẩu cần tối thiểu 12 ký tự.",
  self: "Không thao tác trên chính tài khoản đang đăng nhập.",
  not_found: "Tài khoản không tồn tại.",
  last_admin: "Không thể hạ vai trò/xoá admin duy nhất.",
  admin_demote:
    "Các admin không được phép hạ cấp của nhau — không thể đổi vai trò của một admin.",
};

const OK_MESSAGES: Record<string, string> = {
  created: "Đã tạo tài khoản mới.",
  password: "Đã đặt lại mật khẩu.",
  role: "Đã cập nhật vai trò.",
  deleted: "Đã xoá tài khoản.",
};

const ROLE_LABEL: Record<string, string> = {
  admin: "Quản trị",
  editor: "Biên tập",
  learner: "Người học",
  visitor: "Khách",
};

const ROLE_HINT: Record<string, string> = {
  editor: "Biên tập — đăng nhập /admin viết bài, duyệt nội dung.",
  learner: "Người học — tài khoản học tiếng Anh (tính năng học đang hoàn thiện).",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";
const cellButtonClass =
  "rounded-full border border-sage-200 px-2 py-1 text-xs text-stone-600 hover:bg-cream";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const me = await requireAdmin();
  // Chỉ admin quản lý tài khoản; editor được vào /admin nhưng không thấy trang này.
  if (me.role !== "admin") redirect("/admin");

  const { error, ok } = await searchParams;
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <div>
      <h1 className="text-xl font-semibold text-forest-900">
        Tài khoản người dùng
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Biên tập: viết bài trong khu quản trị. Người học: học tiếng Anh. Admin
        có thể thăng cấp editor/learner lên admin; các admin không được phép hạ
        cấp của nhau nên tài khoản admin không có ô đổi vai trò.
      </p>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      {ok ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          {OK_MESSAGES[ok] ?? "Đã cập nhật."}
        </p>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-sage-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sage-200 text-xs text-stone-500">
            <tr>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Tên hiển thị</th>
              <th className="px-4 py-2">Vai trò</th>
              <th className="px-4 py-2">Ngày tạo</th>
              <th className="px-4 py-2 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === me.uid;
              return (
                <tr
                  key={u.id}
                  className="border-b border-sage-200/60 align-top last:border-0"
                >
                  <td className="px-4 py-2 font-mono text-xs">
                    {u.email}
                    {isSelf ? (
                      <span className="text-stone-400"> (bạn)</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-xs">{u.displayName ?? "—"}</td>
                  <td className="px-4 py-2 text-xs">
                    {ROLE_LABEL[u.role] ?? u.role}
                  </td>
                  <td className="px-4 py-2 text-xs text-stone-500">
                    {u.createdAt.toISOString().slice(0, 10)}
                  </td>
                  <td className="px-4 py-2">
                    {isSelf ? (
                      <Link
                        href="/admin/account"
                        className="text-xs text-forest-700 underline"
                      >
                        Đổi mật khẩu
                      </Link>
                    ) : (
                      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                        <form
                          action={resetUserPasswordAction}
                          className="flex items-center gap-1"
                        >
                          <input type="hidden" name="id" value={u.id} />
                          <input
                            name="password"
                            type="password"
                            required
                            minLength={12}
                            placeholder="Mật khẩu mới (≥12)"
                            autoComplete="new-password"
                            className="w-40 rounded-lg border border-sage-200 px-2 py-1 text-xs"
                          />
                          <button type="submit" className={cellButtonClass}>
                            Đặt lại
                          </button>
                        </form>
                        {u.role !== "admin" ? (
                          <form
                            action={updateUserRoleAction}
                            className="flex items-center gap-1"
                          >
                            <input type="hidden" name="id" value={u.id} />
                            <select
                              name="role"
                              defaultValue={u.role}
                              className="rounded-lg border border-sage-200 px-2 py-1 text-xs"
                            >
                              <option value={u.role}>
                                {ROLE_LABEL[u.role] ?? u.role}
                              </option>
                              {u.role !== "learner" ? (
                                <option value="learner">Người học</option>
                              ) : (
                                <option value="editor">Biên tập</option>
                              )}
                              <option value="admin">
                                Quản trị (thăng cấp)
                              </option>
                            </select>
                            <button type="submit" className={cellButtonClass}>
                              Lưu
                            </button>
                          </form>
                        ) : (
                          <span className="text-[11px] text-stone-400">
                            Admin không thể bị hạ cấp từ giao diện.
                          </span>
                        )}
                        <UserDelete id={u.id} email={u.email} />
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="mt-6 max-w-lg rounded-2xl border border-sage-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-forest-900">
          Tạo tài khoản
        </h2>
        <form action={createUserAction} className="mt-3 space-y-3">
          <label className="block text-xs font-medium text-stone-600">
            Email (bắt buộc, duy nhất)
            <input name="email" type="email" required className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Tên hiển thị
            <input name="displayName" className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Vai trò
            <select
              name="role"
              defaultValue="editor"
              className={inputClass}
              required
            >
              <option value="editor">Biên tập — viết bài</option>
              <option value="learner">Người học — học tiếng Anh</option>
            </select>
            <span className="mt-1 block text-[11px] text-stone-400">
              {ROLE_HINT.editor}
              <br />
              {ROLE_HINT.learner}
            </span>
          </label>
          <label className="block text-xs font-medium text-stone-600">
            Mật khẩu ban đầu (tối thiểu 12 ký tự)
            <input
              name="password"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              className={inputClass}
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
          >
            Tạo tài khoản
          </button>
        </form>
      </section>
    </div>
  );
}
