import Link from "next/link";

export function ApplicationLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-rose-200 bg-white px-6 py-10 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" />
        </svg>
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Data belum dapat dimuat</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">{message}</p>
      <button type="button" onClick={onRetry} className="mt-6 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">Coba lagi</button>
    </div>
  );
}

export function ApplicationEmptyState({ filtered = false }: { filtered?: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M10 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm12 1v6m3-3h-6" />
        </svg>
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">{filtered ? "Tidak ada hasil yang cocok" : "Belum ada lamaran"}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {filtered ? "Coba ubah kata pencarian atau filter status." : "Lamaran kandidat akan muncul di sini setelah dikirim."}
      </p>
      {!filtered && <Link href="/" className="mt-5 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-900">Lihat portal kandidat</Link>}
    </div>
  );
}

export function StatSkeletons() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="h-3 w-24 rounded bg-slate-100" />
          <div className="mt-5 h-8 w-14 rounded bg-slate-100" />
          <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
