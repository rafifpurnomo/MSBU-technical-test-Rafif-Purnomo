"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import HrShell from "@/app/hr/components/hr-shell";
import { ApplicationLoadError } from "@/app/hr/components/application-states";
import { retryAnalysis } from "@/src/api/analyses";
import {
  getApplicationById,
  updateApplicationStatus,
  downloadApplicationCV,
} from "@/src/api/applications";
import { ApiError } from "@/src/lib/api-client";
import { formatApplicationDate } from "@/src/lib/format-date";
import type {
  AnalysisStatus,
  ApplicationDetail,
  ApplicationStatus,
  RequirementAnalysis,
} from "@/src/types/api";

const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "Baru",
  shortlisted: "Shortlisted",
  rejected: "Ditolak",
};

const ANALYSIS_STATUS_LABELS: Record<AnalysisStatus, string> = {
  pending: "Menunggu analisis",
  processing: "Analisis sedang diproses",
  completed: "Analisis selesai",
  failed: "Analisis gagal",
};

const ANALYSIS_STATUS_STYLES: Record<AnalysisStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  processing: "bg-violet-50 text-violet-700 ring-violet-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
};

const VERDICT_LABELS: Record<RequirementAnalysis["verdict"], string> = {
  met: "Memenuhi",
  partial: "Sebagian",
  not_met: "Belum terpenuhi",
};

const VERDICT_STYLES: Record<RequirementAnalysis["verdict"], string> = {
  met: "bg-emerald-50 text-emerald-700",
  partial: "bg-amber-50 text-amber-700",
  not_met: "bg-rose-50 text-rose-700",
};

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Memuat detail pelamar">
      <div className="h-52 rounded-2xl border border-slate-200 bg-white" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

function ScorePanel({ application }: { application: ApplicationDetail }) {
  const score =
    application.analysisStatus === "completed" ? application.score : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">Overall score</p>
      {score === null ? (
        <div className="mt-5 rounded-xl bg-slate-50 px-4 py-5 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Skor belum tersedia
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Skor ditampilkan setelah analisis selesai.
          </p>
        </div>
      ) : (
        <div className="mt-5 flex items-center gap-4">
          <div
            role="progressbar"
            aria-label="Skor kecocokan kandidat"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score}
            className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#2563eb ${score}%, #e2e8f0 ${score}% 100%)`,
            }}
          >
            <div className="flex h-[76px] w-[76px] items-baseline justify-center rounded-full bg-white pt-6">
              <span className="text-2xl font-bold tracking-tight text-slate-950">
                {score}
              </span>
              <span className="ml-0.5 text-xs font-semibold text-slate-400">
                /100
              </span>
            </div>
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900">
              Kecocokan kandidat
            </p>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              Berdasarkan evaluasi AI terhadap requirement posisi.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function RequirementCard({ item }: { item: RequirementAnalysis }) {
  return (
    <article className="rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${item.type === "must" ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700"}`}
          >
            {item.type === "must" ? "Must-have" : "Nice-to-have"}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {item.verdict}
          </span>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${VERDICT_STYLES[item.verdict]}`}
        >
          {VERDICT_LABELS[item.verdict]}
        </span>
      </div>
      <h3 className="mt-3 text-sm font-semibold leading-6 text-slate-900">
        {item.requirement}
      </h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Evidence dari CV
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
            {item.evidence || "Tidak ada evidence yang dicantumkan."}
          </p>
        </div>
        <div className="p-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Alasan evaluasi
          </p>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
            {item.reason || "Tidak ada alasan tambahan."}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function HrApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [isDownloading, setIsDownloading] = useState(false);
  const [application, setApplication] = useState<ApplicationDetail | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] =
    useState<ApplicationStatus>("new");
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const requestApplication = useCallback(() => getApplicationById(id), [id]);

  useEffect(() => {
    let isActive = true;

    requestApplication()
      .then((result) => {
        if (!isActive) return;
        setApplication(result);
        setSelectedStatus(result.status);
      })
      .catch((caughtError: unknown) => {
        if (!isActive) return;
        setLoadError(
          caughtError instanceof ApiError && caughtError.status === 404
            ? "Lamaran tidak ditemukan. Periksa kembali ID atau kembali ke daftar pelamar."
            : caughtError instanceof Error
              ? caughtError.message
              : "Detail pelamar gagal dimuat.",
        );
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [requestApplication]);

  const retryLoad = () => {
    setIsLoading(true);
    setLoadError(null);
    requestApplication()
      .then((result) => {
        setApplication(result);
        setSelectedStatus(result.status);
      })
      .catch((caughtError: unknown) =>
        setLoadError(
          caughtError instanceof Error
            ? caughtError.message
            : "Detail pelamar gagal dimuat.",
        ),
      )
      .finally(() => setIsLoading(false));
  };

  const handleStatusUpdate = async () => {
    if (!application || selectedStatus === application.status) return;
    if (
      !window.confirm(
        `Ubah status lamaran menjadi “${APPLICATION_STATUS_LABELS[selectedStatus]}”?`,
      )
    )
      return;

    setIsSavingStatus(true);
    setFeedback(null);
    try {
      const updated = await updateApplicationStatus(
        application.id,
        selectedStatus,
      );
      setApplication((current) =>
        current ? { ...current, status: updated.status } : current,
      );
      setSelectedStatus(updated.status);
      setFeedback({
        type: "success",
        message: "Status lamaran berhasil diperbarui.",
      });
    } catch (caughtError) {
      setFeedback({
        type: "error",
        message:
          caughtError instanceof Error
            ? caughtError.message
            : "Status lamaran gagal diperbarui.",
      });
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleRetryAnalysis = async () => {
    if (!application || application.analysisStatus !== "failed" || isRetrying)
      return;

    setIsRetrying(true);
    setFeedback(null);
    try {
      const retryResult = await retryAnalysis(application.id);
      try {
        const refreshed = await requestApplication();
        setApplication(refreshed);
        setSelectedStatus(refreshed.status);
      } catch {
        setApplication((current) =>
          current
            ? {
                ...current,
                analysisStatus: retryResult.analysisStatus,
                profile: retryResult.analysis.profile,
                summary: retryResult.analysis.summary,
                score: retryResult.analysis.score,
                requirements: retryResult.analysis.requirements,
              }
            : current,
        );
      }
      setFeedback({
        type: "success",
        message:
          "Analisis AI berhasil dijalankan ulang dan data pelamar telah diperbarui.",
      });
    } catch (caughtError) {
      setFeedback({
        type: "error",
        message:
          caughtError instanceof Error
            ? caughtError.message
            : "Analisis gagal dijalankan ulang.",
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const handleDownloadCV = async () => {
    if (!application || isDownloading) return;

    setIsDownloading(true);
    setFeedback(null);

    try {
      await downloadApplicationCV(application.id, application.name);
      setFeedback({
        type: "success",
        message: "CV berhasil diunduh.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Gagal mengunduh CV.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <HrShell
      title="Detail pelamar"
      description="Tinjau profil kandidat, hasil analisis, dan keputusan status lamaran."
    >
      <div className="mb-6">
        <Link
          href="/hr/applications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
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
          Kembali ke daftar pelamar
        </Link>
      </div>

      {isLoading ? (
        <DetailSkeleton />
      ) : loadError ? (
        <ApplicationLoadError message={loadError} onRetry={retryLoad} />
      ) : application ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div className="flex min-w-0 gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-lg font-bold text-blue-700">
                  {application.name.trim().slice(0, 1).toUpperCase() || "?"}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                    Profil kandidat
                  </p>
                  <h2 className="mt-1 break-words text-2xl font-semibold tracking-tight text-slate-950">
                    {application.name}
                  </h2>
                  <a
                    href={`mailto:${application.email}`}
                    className="mt-1 inline-block break-all text-sm text-slate-600 hover:text-blue-700"
                  >
                    {application.email}
                  </a>

                  <details className="group mt-4 max-w-2xl rounded-xl border border-slate-200 bg-slate-50">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 [&::-webkit-details-marker]:hidden">
                      <span>
                        Lowongan yang dilamar:{" "}
                        {application.appliedJob?.jobTitle ??
                          "Lowongan tidak tersedia"}
                      </span>
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m6 9 6 6 6-6"
                        />
                      </svg>
                    </summary>
                    <div className="border-t border-slate-200 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Deskripsi lowongan
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {application.appliedJob?.jobDescription ??
                          "Deskripsi lowongan tidak tersedia."}
                      </p>
                    </div>
                  </details>
                  <p className="mt-1 text-xs text-slate-500">
                    Melamar pada {formatApplicationDate(application.createdAt)} WIB
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span
                  className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${ANALYSIS_STATUS_STYLES[application.analysisStatus]}`}
                >
                  {ANALYSIS_STATUS_LABELS[application.analysisStatus]}
                </span>
                {application.analysisStatus === "failed" && (
                  <button
                    type="button"
                    onClick={handleRetryAnalysis}
                    disabled={isRetrying}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
                  >
                    {isRetrying && (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    )}
                    {isRetrying ? "Menjalankan analisis…" : "Retry Analysis"}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Dokumen CV
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Unduh dokumen CV kandidat dalam format PDF.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadCV}
                disabled={isDownloading}
                className="inline-flex w-fit items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
              >
                {isDownloading ? "Mengunduh..." : "Download CV"}
              </button>
            </div>
          </section>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-sm leading-6 ${feedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}
            >
              {feedback.message}
            </p>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                      Candidate profile
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900">
                      Ringkasan profil
                    </h2>
                  </div>
                </div>
                {application.profile ? (
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Pengalaman
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                        {application.profile.experience || "Belum tersedia"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Pendidikan
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                        {application.profile.education || "Belum tersedia"}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Keahlian
                      </p>
                      {application.profile.skills.length ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {application.profile.skills.map((skill, index) => (
                            <span
                              key={`${skill}-${index}`}
                              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-500">
                          Belum ada keahlian yang dicantumkan.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 rounded-xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-600">
                    Profil kandidat belum tersedia karena analisis belum
                    selesai.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                    AI analysis
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    Ringkasan analisis
                  </h2>
                </div>
                {application.summary ? (
                  <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-700">
                    {application.summary}
                  </p>
                ) : (
                  <p className="mt-5 rounded-xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-600">
                    {application.analysisStatus === "failed"
                      ? "Analisis gagal. HR dapat mencoba menjalankan analisis kembali."
                      : "Ringkasan akan tersedia setelah analisis selesai."}
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">
                      Requirement evaluation
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900">
                      Evaluasi requirement
                    </h2>
                  </div>
                  {application.requirements && (
                    <p className="text-xs text-slate-500">
                      {application.requirements.length} evaluasi
                    </p>
                  )}
                </div>
                {application.requirements?.length ? (
                  <div className="mt-5 space-y-4">
                    {application.requirements.map((requirement, index) => (
                      <RequirementCard
                        key={`${requirement.type}-${requirement.requirement}-${index}`}
                        item={requirement}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 rounded-xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-600">
                    Evaluasi requirement belum tersedia.
                  </p>
                )}
              </section>
            </div>

            <aside className="space-y-6">
              <ScorePanel application={application} />
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Status lamaran
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {APPLICATION_STATUS_LABELS[application.status]}
                </p>
                <label
                  htmlFor="application-status"
                  className="mb-2 mt-5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Ubah status
                </label>
                <select
                  id="application-status"
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(event.target.value as ApplicationStatus)
                  }
                  disabled={isSavingStatus || isRetrying}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-50"
                >
                  <option value="new">Baru</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Ditolak</option>
                </select>
                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={
                    isSavingStatus ||
                    isRetrying ||
                    selectedStatus === application.status
                  }
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingStatus ? "Menyimpan…" : "Simpan status"}
                </button>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Keputusan akhir seleksi ditentukan oleh HR.
                </p>
              </section>
            </aside>
          </div>
        </div>
      ) : null}
    </HrShell>
  );
}
