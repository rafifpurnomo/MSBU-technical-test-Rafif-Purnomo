"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { searchApplicationsByEmail } from "@/src/api/applications";
import { ApiError } from "@/src/lib/api-client";
import type { CandidateApplicationStatus } from "@/src/types/api";

const STATUS_LABELS: Record<CandidateApplicationStatus["status"], string> = {
  new: "Baru",
  shortlisted: "Shortlisted",
  rejected: "Ditolak",
};

const STATUS_STYLES: Record<CandidateApplicationStatus["status"], string> = {
  new: "bg-blue-50 text-blue-700",
  shortlisted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-slate-100 text-slate-600",
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function CheckStatusPage() {
  const [email, setEmail] = useState("");
  const [applications, setApplications] = useState<CandidateApplicationStatus[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) return;

    setIsLoading(true);
    setError(null);
    setHasSearched(false);
    setApplications([]);

    try {
      const results = await searchApplicationsByEmail(normalizedEmail);
      setApplications(results);
      setHasSearched(true);
    } catch (caughtError) {
      if (caughtError instanceof ApiError && caughtError.status === 404) {
        setApplications([]);
        setHasSearched(true);
      } else {
        setError(caughtError instanceof Error ? caughtError.message : "Status lamaran gagal dicari. Silakan coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="Karirku, beranda">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm shadow-blue-900/15">
              <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7">
                <rect x="3" y="7" width="18" height="14" rx="2" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">karirku</span>
          </Link>
          <Link href="/#lowongan" className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
            Lihat lowongan
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-700">Portal kandidat</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Cek status lamaran</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            Masukkan email yang digunakan saat melamar untuk melihat status lamaranmu.
          </p>
        </div>

        <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:p-5">
          <label htmlFor="search-email" className="sr-only">Email yang digunakan untuk melamar</label>
          <input
            id="search-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            disabled={isLoading}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Mencari…
              </>
            ) : "Cari lamaran"}
          </button>
        </form>

        {error && (
          <div role="alert" className="mx-auto mt-5 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700">
            {error}
          </div>
        )}

        {hasSearched && applications.length === 0 && !isLoading && !error && (
          <section className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m16 16 4 4M8.5 11h5" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Lamaran tidak ditemukan</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Belum ada lamaran dengan email tersebut. Periksa kembali email yang kamu gunakan saat melamar.
            </p>
          </section>
        )}

        {applications.length > 0 && !isLoading && (
          <section className="mt-9" aria-live="polite">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-blue-700">Hasil pencarian</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">Lamaran atas nama {applications[0].name}</h2>
              </div>
              <p className="text-sm text-slate-500">{applications.length} {applications.length === 1 ? "lamaran" : "lamaran"}</p>
            </div>
            <div className="space-y-4">
              {applications.map((application) => (
                <article key={application.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {application.jobTitle ?? "Lowongan tidak tersedia"}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-700">{application.name}</p>
                      <p className="mt-1 break-all text-sm text-slate-600">{application.email}</p>
                      <p className="mt-3 text-xs text-slate-500">Tanggal melamar: {formatDate(application.createdAt)}</p>
                    </div>
                    <span className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[application.status]}`}>
                      {STATUS_LABELS[application.status]}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 text-center">
          <Link href="/" className="text-sm font-semibold text-blue-700 transition hover:text-blue-900">Kembali ke daftar lowongan</Link>
        </div>
      </div>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span className="font-semibold tracking-tight text-slate-700">karirku</span>
          <span>Informasi status lamaran hanya dapat dilihat menggunakan email yang digunakan saat melamar.</span>
        </div>
      </footer>
    </main>
  );
}
