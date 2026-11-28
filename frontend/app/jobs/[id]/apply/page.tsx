import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobById } from "@/src/api/jobs";
import ApplyForm from "./apply-form";
export const instant = false;


export default async function ApplyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jobsId = Number(id);
  if (!Number.isInteger(jobsId) || jobsId <= 0) notFound();

  let job;
  try {
    job = await getJobById(jobsId);
  } catch {
    notFound();
  }

  if (!job) notFound();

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
          <Link href="/check-status" className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
            Cek status lamaran
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
        <Link href={`/jobs/${job.jobsId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700">
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
          </svg>
          Kembali ke detail lowongan
        </Link>

        <div className="mt-7">
          <p className="text-sm font-semibold text-blue-700">Formulir kandidat</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Lamar posisi ini</h1>
          <p className="mt-2 text-slate-600">Lengkapi data berikut untuk melamar sebagai {job.title}.</p>
        </div>

        <ApplyForm jobsId={job.jobsId} jobTitle={job.title} />
      </div>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span className="font-semibold tracking-tight text-slate-700">karirku</span>
          <span>Informasi lamaran hanya digunakan untuk keperluan rekrutmen.</span>
        </div>
      </footer>
    </main>
  );
}
