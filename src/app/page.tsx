import { redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/config";

// Middleware thường chuyển hướng trước; đây là lớp bảo hiểm nếu matcher đổi.
export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
