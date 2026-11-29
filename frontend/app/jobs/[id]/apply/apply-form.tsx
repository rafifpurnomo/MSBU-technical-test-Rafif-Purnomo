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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] =
    useState<CandidateApplicationConfirmation | null>(null);

  const selectFile = (file?: File) => {
    if (!file) return;
    const fileError = validatePdf(file);
    setError(fileError);
    if (fileError) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();

    if (!name || !email) {
      setError("Nama dan email wajib diisi.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!selectedFile) {
      setError("Pilih file CV dalam format PDF.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitApplication({
        jobsId,
        name,
        email,
        cv: selectedFile,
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
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            CV (PDF)
          </span>
          <input
            ref={fileInputRef}
            id="cv"
            name="cv"
            type="file"
            accept="application/pdf,.pdf"
            disabled={isSubmitting}
            onChange={(event) => {
              selectFile(event.currentTarget.files?.[0]);
            }}
            className="sr-only"
          />
          <label
            htmlFor="cv"
            onDragEnter={(event) => {
              event.preventDefault();
              if (!isSubmitting) setIsDraggingFile(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setIsDraggingFile(false);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDraggingFile(false);
              if (isSubmitting) return;
              const file = event.dataTransfer.files[0];
              if (file && fileInputRef.current) {
                const transfer = new DataTransfer();
                transfer.items.add(file);
                fileInputRef.current.files = transfer.files;
              }
              selectFile(file);
            }}
            className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-6 text-center transition ${
              isSubmitting
                ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                : isDraggingFile
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-blue-50/50"
            }`}
          >
            <svg aria-hidden="true" className="mb-3 h-8 w-8 text-blue-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7 9m5-5 5 5M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
            </svg>
            <span className="text-sm font-semibold text-slate-800">
              {selectedFile ? selectedFile.name : "Seret dan lepas CV di sini"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              atau <span className="font-semibold text-blue-700">pilih file dari komputer</span>
            </span>
            <span className="mt-2 text-xs text-slate-500">PDF maksimal 5 MB</span>
          </label>
          {selectedFile && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setSelectedFile(null);
                setError(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="mt-2 text-sm font-medium text-rose-700 hover:text-rose-800 disabled:opacity-60"
            >
              Hapus file
            </button>
          )}
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Pastikan dokumen memiliki teks yang dapat dibaca.
          </p>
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
