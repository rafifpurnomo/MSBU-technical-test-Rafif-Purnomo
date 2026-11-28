import { notFound } from "next/navigation";
import HrShell from "@/app/hr/components/hr-shell";
import { getJobById } from "@/src/api/jobs";
import type { JobRequirement, RequirementType } from "@/src/types/api";
import Link from "next/link";
export const instant = false;

const TYPE_STYLES: Record<RequirementType, string> = {
  must: "border-blue-200 bg-blue-50 text-blue-700",
  nice: "border-violet-200 bg-violet-50 text-violet-700",
};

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

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function RequirementSection({
  title,
  type,
  requirements,
}: {
  title: string;
  type: RequirementType;
  requirements: JobRequirement[];
}) {
  const items = requirements.filter((requirement) => requirement.type === type);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {type === "must"
              ? "Kualifikasi utama untuk proses screening"
              : "Kualifikasi tambahan yang menjadi nilai plus"}
          </p>
        </div>
        <span
          className={`inline-flex min-w-8 items-center justify-center rounded-full border px-2.5 py-1 text-xs font-semibold ${TYPE_STYLES[type]}`}
        >
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-5 text-sm leading-6 text-slate-500 sm:px-6">
          Belum ada requirement {type === "must" ? "wajib" : "nilai tambah"}.
        </p>
      ) : (
        <ol className="divide-y divide-slate-100">
          {items.map((requirement, index) => (
            <li
              key={requirement.id}
              className="flex items-start gap-4 px-5 py-4 sm:px-6"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="pt-1 text-sm leading-6 text-slate-700">
                {requirement.description}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default async function HrJobDetailPage({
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

  const mustCount = job.requirements.filter(
    (requirement) => requirement.type === "must",
  ).length;
  const niceCount = job.requirements.filter(
    (requirement) => requirement.type === "nice",
  ).length;

  return (
    <HrShell
      title="Detail lowongan"
      description="Informasi internal dan kualifikasi untuk posisi ini."
    >
      <section className="space-y-6">
        <Link
          href="/hr/jobs"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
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
              d="M19 12H5m6 6-6-6 6-6"
            />
          </svg>
          Kembali ke manajemen lowongan
        </Link>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="h-1.5 bg-blue-700" />
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <BriefcaseIcon />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                        Informasi lowongan
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Job ID: <span className="font-mono">{job.id}</span>
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-600">
                    Jobs Id #{job.jobsId}
                  </span>
                </div>

                <h2 className="mt-6 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl">
                  {job.title}
                </h2>

                <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div className="rounded-xl bg-blue-50/70 px-4 py-3">
                    <p className="text-xs font-medium text-blue-700">
                      Requirement wajib
                    </p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {mustCount}
                    </p>
                  </div>
                  <div className="rounded-xl bg-violet-50/70 px-4 py-3">
                    <p className="text-xs font-medium text-violet-700">
                      Requirement nilai tambah
                    </p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {niceCount}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Deskripsi pekerjaan
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {job.description}
                  </p>
                </div>
              </div>
            </section>

            <section aria-labelledby="requirements-heading" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                    Kriteria seleksi
                  </p>
                  <h2
                    id="requirements-heading"
                    className="mt-1 text-xl font-semibold tracking-tight text-slate-900"
                  >
                    Requirements
                  </h2>
                </div>
                <p className="text-sm text-slate-500">
                  {job.requirements.length} kriteria total
                </p>
              </div>

              <RequirementSection
                title="Persyaratan wajib"
                type="must"
                requirements={job.requirements}
              />
              <RequirementSection
                title="Persyaratan nilai tambah"
                type="nice"
                requirements={job.requirements}
              />
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <BriefcaseIcon />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Data internal
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Referensi lowongan di sistem
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Primary key
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {job.jobsId}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Job ID</dt>
                  <dd className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                    {job.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Dibuat pada
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {formatDate(job.createdAt)} WIB
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Diperbarui pada
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {formatDate(job.updatedAt)} WIB
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
              <h2 className="text-sm font-semibold text-slate-900">
                Tindakan lowongan
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Kembali ke daftar untuk memilih lowongan lain atau menambahkan posisi baru.
              </p>
              <Link
                href="/hr/jobs/create"
                className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Tambah lowongan
              </Link>
              <Link
                href="/hr/jobs"
                className="mt-2 inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Daftar lowongan
              </Link>
            </section>
          </aside>
        </div>
      </section>
    </HrShell>
  );
}
