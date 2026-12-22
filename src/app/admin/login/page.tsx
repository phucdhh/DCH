import type { Metadata } from "next";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Đăng nhập quản trị — DCH" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <form
        action={loginAction}
        className="w-full max-w-sm rounded-2xl border border-sage-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-lg font-semibold text-forest-900">
          Đăng nhập quản trị
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Dành cho biên tập viên và quản trị viên DCH.
        </p>
        <label className="mt-4 block text-xs font-medium text-stone-600">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className="mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="mt-3 block text-xs font-medium text-stone-600">
          Mật khẩu
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm"
          />
        </label>
        {error ? (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            Email hoặc mật khẩu không đúng.
          </p>
        ) : null}
        <button
          type="submit"
          className="mt-4 w-full rounded-lg bg-forest-800 px-3 py-2 text-sm font-semibold text-white"
        >
          Đăng nhập
        </button>
      </form>
    </main>
  );
}
