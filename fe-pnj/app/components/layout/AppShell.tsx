import type { ReactNode } from "react";
import type { User } from "~/lib/auth";
import Header from "./Header";
import Sidebar from "./Sidebar";

type AppShellProps = {
  user: User;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function AppShell({
  user,
  title,
  subtitle,
  actions,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen max-w-full grid-cols-1 lg:grid-cols-[260px_1fr]">
        <Sidebar user={user} />
        <div className="flex min-h-screen flex-col">
          <Header user={user} title={title} subtitle={subtitle} actions={actions} />
          <main className="flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
