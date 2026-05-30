import { useState, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import { LogOut, Settings, User as UserIcon } from "lucide-react";
import type { User } from "~/lib/auth";
import { ROLE_LABELS } from "~/lib/permissions";

type HeaderProps = {
  user: User;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

export default function Header({ user, title, subtitle, actions }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    import("~/lib/auth").then((m) => m.logout());
    window.location.href = "/auth/login";
  };

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-brand">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {actions}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-3 rounded-full border border-slate-200 px-4 py-2 hover:bg-slate-50 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                {user.name
                  ? user.name
                    .split(" ")
                    .map((part) => part.charAt(0))
                    .join("")
                  : "PNJ"}
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-slate-700">
                  {user.name || "Nhân viên PNJ"}
                </p>
                <p className="text-xs text-slate-500">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 bg-white shadow-lg z-50">
                <div className="py-1">
                  <button
                    onClick={() => {
                      // Navigate to profile
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                  >
                    <UserIcon className="h-4 w-4" />
                    Hồ sơ
                  </button>
                  <button
                    onClick={() => {
                      // Navigate to settings
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Settings className="h-4 w-4" />
                    Cài đặt
                  </button>
                  <div className="border-t border-slate-100" />
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition"
                  >
                    <LogOut className="h-4 w-4" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
