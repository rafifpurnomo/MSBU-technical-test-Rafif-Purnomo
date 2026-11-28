"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/hr", label: "Ringkasan", icon: "grid" },
  { href: "/hr/applications", label: "Daftar pelamar", icon: "users" },
  { href: "/hr/jobs", label: "Pekerjaan", icon: "briefcase" },
] as const;

function NavIcon({ name }: { name: (typeof navigation)[number]["icon"] }) {
  if (name === "users") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M14 3.13a4 4 0 0 1 0 7.75M10 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
        />
      </svg>
    );
  }

  if (name === "briefcase") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

export default function HrShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-900 lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <Link
          href="/hr"
          className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6"
          aria-label="Karirku HR, dashboard"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <rect x="3" y="7" width="18" height="14" rx="2" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight">
            karirku
            <span className="ml-1 text-xs font-semibold text-slate-400">
              HR
            </span>
          </span>
        </Link>
        <div className="px-4 py-6">
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Workspace
          </p>
          <nav aria-label="Navigasi HR" className="mt-3 space-y-1">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/hr" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                >
                  <NavIcon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        {/* <div className="mt-auto border-t border-slate-100 p-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-700">
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 18 9 12l6-6M9 12h12" />
            </svg>
            Portal kandidat
          </Link>
        </div> */}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-[76px] max-w-[1440px] flex-col justify-center gap-4 px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                Workspace HR
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
                {title}
              </h1>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>
            <nav aria-label="Navigasi HR" className="flex gap-2 lg:hidden">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/"
                className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Portal kandidat
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
