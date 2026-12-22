#!/usr/bin/env bash
# push2github.sh — commit nhanh + push lên GitHub (origin/main).
#
# Cách dùng:
#   ./push2github.sh "message commit"     # commit kèm message
#   ./push2github.sh                      # hỏi message tương tác
#
# An toàn:
#   • Chỉ chạy trên branch main (repo public là lịch sử gọn một nhánh).
#   • git add -A tự tôn trọng .gitignore (PLAN.md, *.pdf, deploy.sh, media/… không vào repo).
#   • Quét diff sắp commit các chuỗi nhạy cảm (IP nội bộ, tên lớp tư liệu cũ,
#     private key, mật khẩu) và hỏi xác nhận trước khi push.
set -euo pipefail
cd "$(dirname "$0")"

BRANCH="main"
CUR="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CUR" != "$BRANCH" ]; then
  echo "✗ Đang ở branch '$CUR' — script này chỉ làm việc với '$BRANCH'." >&2
  exit 1
fi

git add -A

# Patterns viết kiểu regex để bản thân script không chứa chuỗi nhạy cảm
PATTERNS='192\.168\.[0-9]+\.[0-9]+|o[n]thi|BEGIN [A-Z ]*PRIVATE KEY|DCH[_]DB_PASSWORD=[^[:space:]]'

if git diff --cached --quiet; then
  echo "• Không có thay đổi mới để commit."
else
  if git diff --cached | grep -qE "$PATTERNS"; then
    echo "⚠ Diff sắp commit chứa chuỗi nhạy cảm (IP nội bộ / tên lớp tư liệu cũ / khóa riêng / mật khẩu):" >&2
    git diff --cached | grep -nE "$PATTERNS" | head -5 >&2
    read -r -p "Vẫn tiếp tục? [y/N] " ans
    case "$ans" in
      y|Y) ;;
      *) echo "Đã huỷ (chưa commit, chưa push)."; exit 1 ;;
    esac
  fi
  MSG="${1:-}"
  if [ -z "$MSG" ]; then
    if [ -t 0 ]; then
      read -r -p "Message commit: " MSG
    else
      echo "✗ Thiếu message commit — truyền message: ./push2github.sh \"msg\"" >&2
      exit 1
    fi
  fi
  if [ -z "$MSG" ]; then
    echo "✗ Thiếu message commit." >&2
    exit 1
  fi
  git commit -q -m "$MSG"
  echo "✓ Đã commit: $(git log --oneline -1)"
fi

AHEAD="$(git rev-list --count "@{u}..HEAD" 2>/dev/null || echo 0)"
if [ "$AHEAD" -gt 0 ]; then
  git push origin "$BRANCH"
  echo "✓ Đã push $AHEAD commit lên origin/$BRANCH."
else
  echo "• Không có commit nào cần push."
fi