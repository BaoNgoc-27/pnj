import AppShell from "~/components/layout/AppShell";
import type { User } from "~/lib/auth";

type AccessDeniedProps = {
  user: User;
  title?: string;
};

export default function AccessDenied({
  user,
  title = "Không có quyền truy cập",
}: AccessDeniedProps) {
  return (
    <AppShell
      user={user}
      title={title}
      subtitle="Tài khoản của bạn không được cấp quyền sử dụng chức năng này"
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm font-semibold text-amber-700">
        Vui lòng liên hệ quản trị viên nếu bạn cần được cấp thêm quyền.
      </div>
    </AppShell>
  );
}
