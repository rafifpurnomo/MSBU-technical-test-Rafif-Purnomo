"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { submitApplication } from "@/src/api/applications";
import type { CandidateApplicationConfirmation } from "@/src/types/api";

const MAX_CV_SIZE = 5 * 1024 * 1024;

function validatePdf(file: File): string | null {
  if (
    file.type !== "application/pdf" ||
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return "CV harus berupa file PDF.";
  }

  if (file.size === 0) return "File CV tidak boleh kosong.";
  if (file.size > MAX_CV_SIZE) return "Ukuran CV maksimal 5 MB.";

  return null;
}

export default function ApplyForm({
  jobsId,
  jobTitle,
}: {
  jobsId: number;
  jobTitle: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<CandidateApplicationConfirmation | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const fileValue = formData.get("cv");

    if (!name || !email) {
      setError("Nama dan email wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!(fileValue instanceof File) || fileValue.size === 0) {
      setError("Pilih file CV dalam format PDF.");
      return;
    }

    const fileError = validatePdf(fileValue);
    if (fileError) {
      setError(fileError);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitApplication({
        jobsId,
        name,
        email,
        cv: fileValue,
      });
      setConfirmation(result);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Lamaran gagal dikirim. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <section
        className="mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-9"
        aria-live="polite"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 12 4 4L19 6"
            />
          </svg>
        </div>
        <h2 className="mt-5 text-xl font-semibold text-slate-950">
          Lamaran berhasil dikirim
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Terima kasih, {confirmation.name}. Lamaranmu untuk posisi {jobTitle}{" "}
          telah diterima.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/check-status"
            className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Cek status lamaran
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Kembali ke lowongan
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9"
    >
      <div className="space-y-5">
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            Nama lengkap
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={255}
            disabled={isSubmitting}
            placeholder="Nama sesuai identitas"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-50"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            Alamat email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            disabled={isSubmitting}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-50"
          />
        </div>
        <div>
          <label
            htmlFor="cv"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            CV (PDF)
          </label>
          <input
            ref={fileInputRef}
            id="cv"
            name="cv"
            type="file"
            accept="application/pdf,.pdf"
            required
            disabled={isSubmitting}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              setError(file ? validatePdf(file) : null);
              setSelectedFileName(file?.name ?? "");
            }}
            className="block w-full cursor-pointer rounded-xl border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:cursor-pointer file:border-0 file:bg-slate-50 file:px-4 file:py-3 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-50 disabled:cursor-not-allowed"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            PDF maksimal 5 MB. Pastikan dokumen memiliki teks yang dapat dibaca.
          </p>
          {selectedFileName && (
            <p className="mt-2 truncate text-xs font-medium text-slate-700">
              File dipilih: {selectedFileName}
            </p>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Mengirim lamaran…" : "Kirim lamaran"}
      </button>
    </form>
  );
}
