import { requireAdmin } from "@/lib/admin";
import { changePasswordAction } from "./actions";

const ERRORS: Record<string, string> = {
  weak: "Mật khẩu mới cần tối thiểu 12 ký tự.",
  mismatch: "Xác nhận mật khẩu không khớp.",
  current: "Mật khẩu hiện tại không đúng.",
  same: "Mật khẩu mới trùng với mật khẩu hiện tại.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const user = await requireAdmin();
  const { error, ok } = await searchParams;

  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold text-forest-900">Tài khoản của tôi</h1>
      <p className="mt-1 text-sm text-stone-600">
        Đang đăng nhập: {user.email} ({user.role})
      </p>
      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {ERRORS[error] ?? "Dữ liệu chưa hợp lệ."}
        </p>
      ) : null}
      {ok ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
          Đổi mật khẩu thành công.
        </p>
      ) : null}
      <form
        action={changePasswordAction}
        className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
      >
        <label className="block text-xs font-medium text-stone-600">
          Mật khẩu hiện tại
          <input
            name="current"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mật khẩu mới (tối thiểu 12 ký tự)
          <input
            name="next"
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Xác nhận mật khẩu mới
          <input
            name="confirm"
            type="password"
            required
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
        >
          Đổi mật khẩu
        </button>
      </form>
    </div>
  );
}
