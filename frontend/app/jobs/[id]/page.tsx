import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobById } from "@/src/api/jobs";
import type { JobRequirement } from "@/src/types/api";
export const instant = false;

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

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  );
}

function RequirementList({
  requirements,
  type,
  emptyMessage,
}: {
  requirements: JobRequirement[];
  type: JobRequirement["type"];
  emptyMessage: string;
}) {
  const matchingRequirements = requirements.filter((item) => item.type === type);

  if (matchingRequirements.length === 0) {
    return <p className="text-sm leading-6 text-slate-500">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-4">
      {matchingRequirements.map((requirement) => (
        <li key={requirement.id} className="flex gap-3 text-sm leading-6 text-slate-700">
          <CheckIcon />
          <span>{requirement.description}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function JobDetailPage({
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

  const mustCount = job.requirements.filter((requirement) => requirement.type === "must").length;
  const niceCount = job.requirements.filter((requirement) => requirement.type === "nice").length;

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
          <Link
            href="/#lowongan"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Semua lowongan
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
          </svg>
          Kembali ke daftar lowongan
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <BriefcaseIcon />
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Dibuka
                </span>
              </div>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                {job.title}
              </h1>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  <span className="font-semibold text-slate-800">{mustCount}</span> requirement wajib
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  <span className="font-semibold text-slate-800">{niceCount}</span> nilai tambah
                </span>
              </div>
              <div className="mt-8 border-t border-slate-100 pt-7">
                <h2 className="text-base font-semibold text-slate-900">Tentang posisi ini</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                  {job.description}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
              <div className="mb-7">
                <p className="text-sm font-semibold text-blue-700">Kualifikasi</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                  Requirement pekerjaan
                </h2>
              </div>
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Wajib dimiliki</h3>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {mustCount}
                    </span>
                  </div>
                  <RequirementList
                    requirements={job.requirements}
                    type="must"
                    emptyMessage="Belum ada requirement wajib yang dicantumkan."
                  />
                </div>
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-violet-500" />
                    <h3 className="text-sm font-semibold text-slate-900">Nilai tambah</h3>
                    <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                      {niceCount}
                    </span>
                  </div>
                  <RequirementList
                    requirements={job.requirements}
                    type="nice"
                    emptyMessage="Belum ada requirement nilai tambah yang dicantumkan."
                  />
                </div>
              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">Tertarik dengan posisi ini?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Siapkan dirimu untuk mengambil langkah berikutnya dalam karier.
              </p>
              <Link
                href={`/jobs/${job.jobsId}/apply`}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Apply
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </section>
          </aside>
        </div>
      </div>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span className="font-semibold tracking-tight text-slate-700">karirku</span>
          <span>Temukan peluang berikutnya dalam perjalanan kariermu.</span>
        </div>
      </footer>
    </main>
  );
}
