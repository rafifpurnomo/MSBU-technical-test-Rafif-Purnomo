"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import HrShell from "@/app/hr/components/hr-shell";
import { getJobs } from "@/src/api/jobs";
import { ApiError } from "@/src/lib/api-client";
import type { Job } from "@/src/types/api";

function BriefcaseIcon() {
  return (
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
  );
}

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
      <div className="h-11 w-11 rounded-xl bg-slate-100" />
      <div className="mt-5 h-5 w-2/3 rounded bg-slate-100" />
      <div className="mt-3 h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
    </div>
  );
}

export default function HrJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(() => getJobs(), []);

  useEffect(() => {
    let active = true;

    loadJobs()
      .then((data) => {
        if (active) setJobs(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof ApiError || err instanceof Error
              ? err.message
              : "Gagal memuat pekerjaan.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadJobs]);

  const retryLoad = () => {
    setIsLoading(true);
    setError(null);

    loadJobs()
      .then(setJobs)
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Gagal memuat pekerjaan.",
        ),
      )
      .finally(() => setIsLoading(false));
  };

  return (
    <HrShell
      title="Daftar pekerjaan"
      description="Lihat seluruh lowongan dan kualifikasi pekerjaan yang tersedia."
    >
      <section>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              Manajemen rekrutmen
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Lowongan pekerjaan
            </h2>
          </div>

          {!isLoading && !error && (
            <p className="text-sm text-slate-500">
              {jobs.length} posisi tersedia
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <JobSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">
              Pekerjaan gagal dimuat
            </p>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
            <button
              onClick={retryLoad}
              className="mt-5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Coba lagi
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <BriefcaseIcon />
            <h3 className="mt-4 font-semibold text-slate-900">
              Belum ada pekerjaan
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Belum ada lowongan yang tersedia.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => {
              const mustCount = job.requirements.filter(
                (item) => item.type === "must",
              ).length;

              const niceCount = job.requirements.filter(
                (item) => item.type === "nice",
              ).length;

              return (
                <article
                  key={job.id}
                  className="flex min-h-[270px] flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseIcon />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Dibuka
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">
                    {job.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                    {job.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                      <strong>{mustCount}</strong> wajib
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                      <strong>{niceCount}</strong> nilai tambah
                    </span>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      href={`/hr/jobs/${encodeURIComponent(job.id)}`}
                      className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                    >
                      Lihat detail →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </HrShell>
  );
}
