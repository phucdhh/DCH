"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MediaDelete({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (!window.confirm("Xoá media này?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/media?id=${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        router.refresh();
        return;
      }
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      window.alert(
        body.error === "referenced"
          ? "Media đang là ảnh bìa của địa điểm — bỏ ảnh bìa trước khi xoá."
          : "Xoá thất bại.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="text-xs text-red-600 underline disabled:opacity-50"
    >
      {busy ? "…" : "Xoá"}
    </button>
  );
}