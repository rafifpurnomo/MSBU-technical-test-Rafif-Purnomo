"use client";

import Link from "next/link";
import HrShell from "@/app/hr/components/hr-shell";
import {
  ApplicationEmptyState,
  ApplicationLoadError,
  StatSkeletons,
} from "@/app/hr/components/application-states";
import { useApplications } from "@/src/hooks/use-applications";
import type { ApplicationStatus, AnalysisStatus } from "@/src/types/api";

const stats: {
  label: string;
  description: string;
  value: (
    applications: ReturnType<typeof useApplications>["applications"],
  ) => number;
  tone: string;
}[] = [
  {
    label: "Total lamaran",
    description: "Semua kandidat",
    value: (items) => items.length,
    tone: "bg-blue-50 text-blue-700",
  },
  {
    label: "Baru",
    description: "Menunggu tinjauan",
    value: (items) => items.filter((item) => item.status === "new").length,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    label: "Shortlisted",
    description: "Lanjut ke tahap berikutnya",
    value: (items) =>
      items.filter((item) => item.status === "shortlisted").length,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Ditolak",
    description: "Tidak dilanjutkan",
    value: (items) => items.filter((item) => item.status === "rejected").length,
    tone: "bg-slate-100 text-slate-700",
  },
  {
    label: "Analisis gagal",
    description: "Perlu pemeriksaan",
    value: (items) =>
      items.filter((item) => item.analysisStatus === "failed").length,
    tone: "bg-rose-50 text-rose-700",
  },
];

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "Baru",
  shortlisted: "Shortlisted",
  rejected: "Ditolak",
};

const ANALYSIS_STATUS_LABELS: Record<AnalysisStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

export default function HrDashboardPage() {
  const { applications, isLoading, error, retry } = useApplications();

  return (
    <HrShell
      title="Ringkasan rekrutmen"
      description="Pantau lamaran kandidat dan aktivitas proses seleksi."
    >
      {isLoading ? (
        <StatSkeletons />
      ) : error ? (
        <ApplicationLoadError message={error} onRetry={retry} />
      ) : (
        <>
          <section
            aria-label="Statistik lamaran"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
          >
            {stats.map((stat) => (
              <article
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.02]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-600">
                    {stat.label}
                  </h2>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                      />
                    </svg>
                  </span>
                </div>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">
                  {stat.value(applications)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stat.description}
                </p>
              </article>
            ))}
          </section>

          {applications.length === 0 ? (
            <div className="mt-7">
              <ApplicationEmptyState />
            </div>
          ) : (
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-blue-700">
                    Aktivitas terbaru
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    Lamaran masuk
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {applications.length} lamaran tercatat
                  </p>
                </div>
                <Link
                  href="/hr/applications"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800"
                >
                  Lihat semua pelamar
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-6-6 6 6-6 6"
                    />
                  </svg>
                </Link>
              </div>
              <div className="mt-5 divide-y divide-slate-100">
                {applications.slice(0, 5).map((application) => (
                  <Link
                    key={application.id}
                    href={`/hr/applications/${application.id}`}
                    className="flex flex-col gap-2 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {application.name}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-slate-500">
                        {application.appliedJob?.jobTitle ?? "Lowongan tidak tersedia"} ·{" "}
                        {application.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {STATUS_LABELS[application.status]}
                      </span>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                          application.analysisStatus === "failed"
                            ? "bg-rose-100 text-rose-700"
                            : application.analysisStatus === "completed"
                              ? "bg-emerald-100 text-emerald-700"
                              : application.analysisStatus === "processing"
                                ? "bg-violet-100 text-violet-700"
                                : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {ANALYSIS_STATUS_LABELS[application.analysisStatus]}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </HrShell>
  );
}
