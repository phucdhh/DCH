"use client";

import { deleteUserAction } from "./actions";

// Nút xoá có xác nhận — server action truyền thẳng vào form action.
export function UserDelete({ id, email }: { id: number; email: string }) {
  return (
    <form
      action={deleteUserAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Xoá tài khoản ${email}? Dữ liệu học tập liên quan cũng sẽ bị xoá.`,
          )
        ) {
          event.preventDefault();
        }
      }}
      className="inline"
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-xs text-red-600 underline">
        Xoá
      </button>
    </form>
  );
}
