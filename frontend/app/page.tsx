"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getJobs } from "@/src/api/jobs";
import { ApiError } from "@/src/lib/api-client";
import type { Job } from "@/src/types/api";

function BriefcaseIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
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

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 transition-transform group-hover:translate-x-1"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function JobCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 h-11 w-11 rounded-xl bg-slate-100" />
      <div className="mb-3 h-5 w-2/3 rounded bg-slate-100" />
      <div className="mb-2 h-3 w-full rounded bg-slate-100" />
      <div className="mb-6 h-3 w-4/5 rounded bg-slate-100" />
      <div className="flex gap-2">
        <div className="h-7 w-24 rounded-full bg-slate-100" />
        <div className="h-7 w-24 rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

function getLoadErrorMessage(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : "Lowongan belum dapat dimuat. Silakan coba lagi.";
}

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(() => getJobs(), []);

  useEffect(() => {
    let isActive = true;

    loadJobs()
      .then((loadedJobs) => {
        if (isActive) setJobs(loadedJobs);
      })
      .catch((caughtError: unknown) => {
        if (isActive) setError(getLoadErrorMessage(caughtError));
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [loadJobs]);

  const retryLoadJobs = () => {
    setIsLoading(true);
    setError(null);

    loadJobs()
      .then(setJobs)
      .catch((caughtError: unknown) => setError(getLoadErrorMessage(caughtError)))
      .finally(() => setIsLoading(false));
  };

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="Karirku, beranda">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm shadow-blue-900/15">
              <BriefcaseIcon />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">karirku</span>
          </Link>
          <span className="hidden text-sm font-medium text-slate-500 sm:block">
            Temukan langkah berikutnya dalam kariermu
          </span>
          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/check-status"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
            >
              Cek status lamaran
            </Link>
            <a
              href="#lowongan"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 sm:inline-flex"
            >
              Lihat lowongan
            </a>
          </div>
        </nav>
      </header>

      <section className="relative isolate overflow-hidden bg-slate-950">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-800/50 via-slate-950 to-slate-950" />
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-200">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              Peluang karier
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Pekerjaan yang tepat bisa mengubah segalanya.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Jelajahi posisi yang tersedia dan temukan kesempatan yang sesuai dengan keahlian serta tujuanmu.
            </p>
            <a
              href="#lowongan"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
            >
              Jelajahi lowongan <ArrowRightIcon />
            </a>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-24 right-[-3rem] hidden h-72 w-72 rounded-full border border-white/10 lg:block" />
        <div className="pointer-events-none absolute -bottom-12 right-12 hidden h-48 w-48 rounded-full border border-white/10 lg:block" />
      </section>

      <section id="lowongan" className="mx-auto max-w-7xl scroll-mt-8 px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-blue-700">Kesempatan untukmu</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Lowongan tersedia
            </h2>
          </div>
          {!isLoading && !error && jobs.length > 0 && (
            <p className="text-sm text-slate-500">
              {jobs.length} {jobs.length === 1 ? "posisi" : "posisi"} terbuka
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Memuat lowongan">
            {Array.from({ length: 3 }, (_, index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-white px-6 py-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Lowongan belum dapat dimuat</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">{error}</p>
            <button
              type="button"
              onClick={retryLoadJobs}
              className="mt-6 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Coba lagi
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <BriefcaseIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Belum ada lowongan</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Saat ini belum ada posisi yang tersedia. Silakan kunjungi kembali nanti.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => {
              const mustCount = job.requirements.filter((requirement) => requirement.type === "must").length;
              const niceCount = job.requirements.filter((requirement) => requirement.type === "nice").length;

              return (
                <article
                  key={job.id}
                  className="group flex min-h-[270px] flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-900/[0.025] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/[0.06]"
                >
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseIcon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Dibuka
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold leading-6 text-slate-900">{job.title}</h3>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                    {job.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                      <span className="font-semibold text-slate-800">{mustCount}</span> wajib
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                      <span className="font-semibold text-slate-800">{niceCount}</span> nilai tambah
                    </span>
                  </div>
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      href={`/jobs/${encodeURIComponent(job.id)}`}
                      aria-label={`Lihat detail lowongan ${job.title}`}
                      className="group/link inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
                    >
                      Lihat detail <ArrowRightIcon />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span className="font-semibold tracking-tight text-slate-700">karirku</span>
          <span>Temukan peluang berikutnya dalam perjalanan kariermu.</span>
        </div>
      </footer>
    </main>
  );
}
