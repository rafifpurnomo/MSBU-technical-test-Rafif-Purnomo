"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import HrShell from "@/app/hr/components/hr-shell";
import { createJob } from "@/src/api/jobs";
import type { RequirementType } from "@/src/types/api";

interface RequirementDraft {
  description: string;
  type: RequirementType;
}

export default function CreateHrJobPage() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState<RequirementDraft[]>([
    { description: "", type: "must" },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateRequirement(
    index: number,
    field: keyof RequirementDraft,
    value: string,
  ) {
    setRequirements((current) =>
      current.map((requirement, itemIndex) =>
        itemIndex === index
          ? { ...requirement, [field]: value }
          : requirement,
      ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalizedRequirements = requirements.map((item) => ({
      description: item.description.trim(),
      type: item.type,
    }));
    if (!id.trim() || !title.trim() || !description.trim()) {
      setError("Job ID, title, dan deskripsi wajib diisi.");
      return;
    }
    if (normalizedRequirements.some((item) => !item.description)) {
      setError("Isi deskripsi setiap requirement atau hapus baris yang kosong.");
      return;
    }

    setIsSubmitting(true);
    try {
      const job = await createJob({
        id: id.trim(),
        title: title.trim(),
        description: description.trim(),
        requirements: normalizedRequirements,
      });
      router.push(`/hr/jobs/${job.jobsId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal membuat lowongan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <HrShell
      title="Tambah lowongan"
      description="Lengkapi informasi pekerjaan dan kualifikasi yang dibutuhkan."
    >
      <div className="mx-auto max-w-3xl">
        <Link
          href="/hr/jobs"
          className="text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          ← Kembali ke daftar pekerjaan
        </Link>

        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Informasi pekerjaan
            </h2>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Job ID
            <input
              required
              maxLength={100}
              value={id}
              onChange={(event) => setId(event.target.value)}
              placeholder="contoh: frontend-engineer"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Title
            <input
              required
              maxLength={255}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              required
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Requirements</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Tambahkan persyaratan wajib atau nilai tambah.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setRequirements((current) => [
                    ...current,
                    { description: "", type: "must" },
                  ])
                }
                className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                + Tambah requirement
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {requirements.map((requirement, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-end"
                >
                  <label className="block text-sm font-medium text-slate-700">
                    Deskripsi
                    <input
                      value={requirement.description}
                      onChange={(event) =>
                        updateRequirement(index, "description", event.target.value)
                      }
                      placeholder="Contoh: Pengalaman menggunakan TypeScript"
                      className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-700">
                    Type
                    <select
                      value={requirement.type}
                      onChange={(event) =>
                        updateRequirement(index, "type", event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="must">Must</option>
                      <option value="nice">Nice</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setRequirements((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                    aria-label={`Hapus requirement ${index + 1}`}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <Link
              href="/hr/jobs"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan…" : "Simpan lowongan"}
            </button>
          </div>
        </form>
      </div>
    </HrShell>
  );
}
