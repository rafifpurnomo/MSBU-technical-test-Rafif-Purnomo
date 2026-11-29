# Dokumentasi Frontend ATS

## Overview

Frontend menyediakan portal publik untuk kandidat dan dashboard untuk HR. Aplikasi dibuat dengan Next.js App Router; halaman interaktif memanggil REST API backend Hono.

## Tech stack

- Next.js 16.4, React 19, TypeScript.
- Tailwind CSS 4 melalui Turbopack.
- Tidak ada component library UI tambahan pada dependencies saat ini.

## Struktur project

```text
frontend/
├── app/                         # Route, layout, dan halaman Next.js
│   ├── check-status/
│   ├── hr/                      # Dashboard, pelamar, dan lowongan HR
│   └── jobs/                    # Detail lowongan dan form lamaran kandidat
├── src/
│   ├── api/                     # Fungsi akses jobs, applications, analyses
│   ├── hooks/                   # Hook pengambilan data lamaran HR
│   ├── lib/                     # API client dan formatter tanggal
│   └── types/                   # Tipe response/request API
├── public/                      # Asset statis
└── next.config.ts
```

Komponen UI khusus saat ini berada dekat route yang menggunakannya, misalnya `app/hr/components`; folder `src/components` belum digunakan.

## Pages dan fitur

| Route | Pengguna | Fungsi |
| --- | --- | --- |
| `/` | Candidate | Daftar lowongan dari backend |
| `/jobs/[id]` | Candidate | Detail lowongan dan requirement |
| `/jobs/[id]/apply` | Candidate | Form nama/email dan upload CV PDF dengan drag-and-drop atau file picker |
| `/check-status` | Candidate | Cari lamaran memakai email |
| `/hr` | HR | Statistik status lamaran dan hingga lima record aktivitas |
| `/hr/applications` | HR | Daftar, cari, dan filter lamaran berdasarkan status |
| `/hr/applications/[id]` | HR | Detail kandidat, hasil analisis, akses CV, ubah status, retry analisis gagal |
| `/hr/jobs` | HR | Daftar lowongan |
| `/hr/jobs/create` | HR | Buat lowongan dengan requirements `must`/`nice` |
| `/hr/jobs/[id]` | HR | Detail lowongan dan requirement |

Halaman belum dilindungi login/authorization.

## Integrasi API

Fungsi API terletak pada `src/api/`, sedangkan `src/lib/api-client.ts` menggabungkan base URL, mengirim `fetch`, memeriksa JSON, dan mengubah response error menjadi `ApiError`. Hook `src/hooks/use-applications.ts` mengelola loading, error, retry fetch, dan menganggap HTTP 404 dari daftar lamaran sebagai data kosong. Halaman menampilkan state loading/error/empty yang sesuai.

Base URL:

- Browser memakai `NEXT_PUBLIC_API_URL`.
- Server-side rendering memakai `API_INTERNAL_URL` bila tersedia; jika tidak, memakai `NEXT_PUBLIC_API_URL`.
- Tombol download CV berjalan di browser dan memakai `NEXT_PUBLIC_API_URL`.

Saat Docker Compose, browser memanggil `http://localhost:4000`, sementara SSR memanggil `http://backend:4000` pada network Compose. `NEXT_PUBLIC_API_URL` adalah nilai build-time; perubahan port atau host publik perlu diikuti build ulang image frontend.

## Environment variables

| Variable | Fungsi | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL API yang dapat diakses browser | Wajib; contoh lokal `http://localhost:4000` |
| `API_INTERNAL_URL` | Base URL untuk fetch dari server Next.js | Opsional lokal; di Compose diset ke `http://backend:4000` |

Contoh lokal pada `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
API_INTERNAL_URL=http://localhost:4000
```

Jangan menaruh secret backend atau API key Gemini di variable berawalan `NEXT_PUBLIC_`.

## Instalasi dan development

Pastikan backend dan PostgreSQL sudah berjalan, lalu:

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`. Pemeriksaan yang tersedia:

```bash
npm run lint
npm run build
```

## Docker

Frontend dijalankan bersama PostgreSQL dan backend melalui Compose root. Ikuti instruksi [README root bagian Docker](../README.md#menjalankan-dengan-docker); tidak perlu menjalankan Dockerfile frontend secara terpisah.
