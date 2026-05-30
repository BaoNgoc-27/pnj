import type { ReactNode } from "react";
import { Link } from "react-router";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: {
    label: string;
    linkLabel: string;
    linkTo: string;
  };
};

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="h-screen bg-slate-50 overflow-hidden">
      <div className="grid h-screen grid-cols-1 lg:grid-cols-2">
        {/* Left side - Brand Image */}
        <section className="relative hidden overflow-hidden bg-brand lg:flex lg:items-center lg:justify-center">
          <img
            src="/brand_pnj.jpg"
            alt="PNJ Brand"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10"></div>
        </section>

        {/* Right side - Form */}
        <section className="flex items-center justify-center overflow-y-auto px-6 py-12">
          <div className="w-full max-w-md">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
              <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
              
              <div className="mt-8">
                {children}
              </div>

              <p className="mt-6 text-center text-sm text-slate-500">
                {footer.label} {" "}
                <Link
                  to={footer.linkTo}
                  className="font-semibold text-brand"
                >
                  {footer.linkLabel}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
