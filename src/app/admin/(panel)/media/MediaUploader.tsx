"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const ERRORS: Record<string, string> = {
  type: "Chỉ nhận ảnh JPEG, PNG hoặc WebP.",
  size: "Ảnh rỗng hoặc quá lớn (tối đa 15MB).",
  credit_license: "Credit và license bắt buộc nhập.",
  file: "Chưa chọn file ảnh.",
  unauthorized: "Phiên đăng nhập đã hết hạn — hãy đăng nhập lại.",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-sage-200 px-3 py-2 text-sm";

export function MediaUploader() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: new FormData(form),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(ERRORS[body.error ?? ""] ?? "Tải ảnh thất bại.");
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setError("Lỗi mạng khi tải ảnh.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-4 space-y-3 rounded-2xl border border-sage-200 bg-white p-5"
    >
      <h2 className="text-sm font-semibold text-forest-900">Tải ảnh lên</h2>
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      ) : null}
      <label className="block text-xs font-medium text-stone-600">
        File ảnh (JPEG/PNG/WebP, tối đa 15MB)
        <input
          type="file"
          name="file"
          required
          accept="image/jpeg,image/png,image/webp"
          className={inputClass}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-stone-600">
          Credit (bắt buộc)
          <input
            name="credit"
            required
            placeholder="vd: Nguyễn Văn A"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          License (bắt buộc)
          <input
            name="license"
            required
            placeholder="vd: CC BY-SA 4.0"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Mô tả alt
          <input name="altKey" className={inputClass} />
        </label>
        <label className="block text-xs font-medium text-stone-600">
          Nguồn
          <input name="source" className={inputClass} />
        </label>
      </div>
      <label className="block text-xs font-medium text-stone-600">
        Ghi chú đồng ý sử dụng
        <input name="consentNote" className={inputClass} />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Đang tải…" : "Tải lên"}
      </button>
    </form>
  );
}