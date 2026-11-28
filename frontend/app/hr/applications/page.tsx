"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import HrShell from "@/app/hr/components/hr-shell";
import { ApplicationEmptyState, ApplicationLoadError } from "@/app/hr/components/application-states";
import { useApplications } from "@/src/hooks/use-applications";
import type { AnalysisStatus, ApplicationStatus } from "@/src/types/api";

type StatusFilter = "all" | ApplicationStatus;

const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "Baru",
  shortlisted: "Shortlisted",
  rejected: "Ditolak",
};

const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, string> = {
  new: "bg-blue-50 text-blue-700",
  shortlisted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-slate-100 text-slate-700",
};

const ANALYSIS_STATUS_LABELS: Record<AnalysisStatus, string> = {
  pending: "Menunggu",
  processing: "Diproses",
  completed: "Selesai",
  failed: "Gagal",
};

const ANALYSIS_STATUS_STYLES: Record<AnalysisStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-violet-50 text-violet-700",
  completed: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function ApplicationsTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="animate-pulse space-y-0 divide-y divide-slate-100">
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="flex gap-5 px-6 py-5">
            {Array.from({ length: 7 }, (_, col) => <div key={col} className="h-4 flex-1 rounded bg-slate-100" />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HrApplicationsPage() {
  const { applications, isLoading, error, retry } = useApplications();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");

    return applications.filter((application) => {
      const matchesQuery = !normalizedQuery ||
        application.name.toLocaleLowerCase("id-ID").includes(normalizedQuery) ||
        application.email.toLocaleLowerCase("id-ID").includes(normalizedQuery);
      const matchesStatus = statusFilter === "all" || application.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [applications, query, statusFilter]);

  return (
    <HrShell title="Daftar pelamar" description="Cari kandidat dan tinjau status lamaran serta analisis mereka.">
      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="relative">
            <label htmlFor="application-search" className="sr-only">Cari nama atau email kandidat</label>
            <svg aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m16 16 4 4" />
            </svg>
            <input
              id="application-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama atau email"
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
            />
          </div>
          <div>
            <label htmlFor="status-filter" className="sr-only">Filter status lamaran</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
            >
              <option value="all">Semua status lamaran</option>
              <option value="new">Baru</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>
        </div>
      </section>

      {isLoading ? (
        <ApplicationsTableSkeleton />
      ) : error ? (
        <ApplicationLoadError message={error} onRetry={retry} />
      ) : applications.length === 0 ? (
        <ApplicationEmptyState />
      ) : filteredApplications.length === 0 ? (
        <ApplicationEmptyState filtered />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Semua lamaran</h2>
              <p className="mt-1 text-xs text-slate-500">Menampilkan {filteredApplications.length} dari {applications.length} kandidat</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
                  <th scope="col" className="px-5 py-3.5 sm:px-6">Kandidat</th>
                  <th scope="col" className="px-4 py-3.5">Lowongan</th>
                  <th scope="col" className="px-4 py-3.5">Tanggal melamar</th>
                  <th scope="col" className="px-4 py-3.5">Skor AI</th>
                  <th scope="col" className="px-4 py-3.5">Status lamaran</th>
                  <th scope="col" className="px-4 py-3.5">Status analisis</th>
                  <th scope="col" className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplications.map((application) => (
                  <tr key={application.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="max-w-[220px] truncate text-sm font-semibold text-slate-900">{application.name}</p>
                      <p className="mt-1 max-w-[220px] truncate text-xs text-slate-500">{application.email}</p>
                    </td>
                    <td className="max-w-[220px] px-4 py-4 text-sm text-slate-700">{application.jobTitle ?? "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{formatDate(application.createdAt)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-800">
                      {application.analysisStatus === "completed" && application.score !== null ? `${application.score}/100` : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ${APPLICATION_STATUS_STYLES[application.status]}`}>
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ${ANALYSIS_STATUS_STYLES[application.analysisStatus]}`}>
                        {ANALYSIS_STATUS_LABELS[application.analysisStatus]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <Link href={`/hr/applications/${application.id}`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 hover:text-blue-900">
                        Detail
                        <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </HrShell>
  );
}
