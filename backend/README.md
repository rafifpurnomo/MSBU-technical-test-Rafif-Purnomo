# Dokumentasi Backend ATS

## Overview

Backend menyediakan REST API Hono untuk lowongan dan lamaran, menyimpan data melalui Drizzle ORM/PostgreSQL, menyimpan CV PDF pada filesystem, dan meminta Gemini menganalisis isi CV terhadap requirement pekerjaan.

## Tech stack

- Node.js 22, TypeScript, Hono, `@hono/node-server`.
- PostgreSQL, `pg`, Drizzle ORM, dan Drizzle Kit untuk SQL migrations.
- `pdf-parse` untuk ekstraksi teks PDF.
- Google Gemini melalui `@google/genai`.
- Zod untuk validasi status dan hasil JSON analisis.

## Struktur project

```text
backend/
├── drizzle/                  # Migration SQL dan snapshot schema
├── src/
│   ├── controllers/           # Parsing/validasi HTTP dan status response
│   ├── db/
│   │   ├── data/              # Dataset seed lowongan
│   │   ├── schemas/           # Schema Drizzle untuk tabel dan enum
│   │   ├── seeds/             # Seed lowongan
│   │   ├── index.ts           # Pool PostgreSQL dan instance Drizzle
│   │   ├── migrate.ts         # Migration runner production Docker
│   │   └── reset.ts           # Utilitas drop tabel
│   ├── routes/                # Pemetaan route Hono
│   ├── schemas/               # Schema Zod
│   ├── services/              # Operasi database, PDF, dan Gemini
│   └── index.ts               # Inisialisasi app, CORS, dan server
├── Dockerfile
├── drizzle.config.ts
└── package.json
```

Belum ada direktori middleware atau utilities khusus. CORS dipasang di entry point, dan helper error tertentu berada dekat controller terkait.

## Arsitektur request

```mermaid
flowchart LR
  R[Hono route] --> C[Controller]
  C --> S[Service]
  S --> D[(PostgreSQL via Drizzle)]
  S --> P[pdf-parse / filesystem]
  S --> A[Gemini service]
  A --> S
  S --> C
  C --> R
```

Route meneruskan request ke controller; controller memvalidasi input dan membentuk HTTP status/response; service menjalankan akses database, file, ekstraksi PDF, atau AI. API dipasang pada prefix `/api/jobs`, `/api/applications`, dan `/api/analyses`.

## Database design

![Database ERD](./ERD.jpg)

Schema Drizzle mendefinisikan tabel berikut:

| Tabel | Kolom utama dan fungsi |
| --- | --- |
| `jobs` | `jobs_id` primary key, ID bisnis, title, description, waktu dibuat/diubah |
| `requirements` | Requirement pekerjaan dengan tipe `must` atau `nice`; FK ke `jobs.jobs_id` dengan cascade delete |
| `applications` | Identitas kandidat, FK lowongan, path CV, status lamaran, status analisis, waktu melamar |
| `analyses` | Profil, ringkasan, skor, dan evaluasi requirements dalam JSONB; satu record per application melalui unique index |

Enum database: `application_status` (`new`, `shortlisted`, `rejected`), `analysis_status` (`pending`, `processing`, `completed`, `failed`), dan `requirement_type` (`must`, `nice`). Relasi aplikasi ke lowongan dan analisis ke aplikasi memakai cascade delete.

## API

Semua route memakai prefix `/api`. Response JSON pada umumnya berbentuk `{ "success": true, "message": "...", "data": ... }`; endpoint unduh CV mengembalikan bytes PDF.

### Jobs

| Method dan endpoint | Request | Response dan status penting |
| --- | --- | --- |
| `GET /api/jobs` | — | `200` dengan array lowongan dan `requirements`; `500` jika gagal membaca |
| `GET /api/jobs/:id` | `id` adalah `jobs_id` numerik | `200` dengan lowongan; `404` tidak ditemukan; `500` error |
| `POST /api/jobs` | JSON: `id`, `title`, `description`, `requirements: [{description, type}]` | `200` job baru; `400` payload tidak valid; `409` konflik constraint; `500` error |

Contoh body create:

```json
{
  "id": "FE-ENGINEER",
  "title": "Frontend Engineer",
  "description": "Mengembangkan aplikasi web.",
  "requirements": [
    { "description": "Menguasai React", "type": "must" },
    { "description": "Pernah memakai Next.js", "type": "nice" }
  ]
}
```

### Applications

| Method dan endpoint | Request | Response dan status penting |
| --- | --- | --- |
| `GET /api/applications` | — | `200` daftar ringkas dengan status dan skor; `404` jika kosong; `500` error |
| `POST /api/applications` | `multipart/form-data`: `jobsId`, `name`, `email`, `cv` | `200` konfirmasi aman kandidat; `400` input/PDF ditolak; `500` kegagalan server |
| `POST /api/applications/search` | JSON `{ "email": "kandidat@example.com" }` | `200` lamaran kandidat; `400` email kosong; `404` tidak ada lamaran; `500` error |
| `GET /api/applications/:id` | ID lamaran numerik | `200` detail profil dan analisis; `404` tidak ditemukan; `500` error |
| `PATCH /api/applications/:id/status` | JSON `{ "status": "new" }`; enum: `new`, `shortlisted`, `rejected` | `200` status diperbarui; `400` ID/status invalid; `404` tidak ditemukan; `500` error |
| `GET /api/applications/:id/cv` | ID lamaran numerik | `200` file PDF; `400` ID invalid; `404` record/file tidak ditemukan; `500` error |

Contoh submission CV:

```bash
curl -X POST http://localhost:4000/api/applications \
  -F 'jobsId=1' \
  -F 'name=Nama Kandidat' \
  -F 'email=kandidat@example.com' \
  -F 'cv=@./cv.pdf;type=application/pdf'
```

### Analyses

| Method dan endpoint | Request | Response dan status penting |
| --- | --- | --- |
| `POST /api/analyses/:applicationId/retry` | ID lamaran yang analisisnya berstatus `failed` | `200` hasil analisis terbaru; `400` ID invalid; `404` lamaran tidak ada; `409` status tidak dapat di-retry/sedang diproses; `500` analisis gagal |

Tidak ada endpoint yang membuat perubahan status lamaran oleh AI; status keputusan diperbarui lewat endpoint PATCH terpisah.

## Pemrosesan CV dan analisis AI

1. Controller membaca multipart form. Service memvalidasi `jobsId`, nama/email non-kosong, ukuran CV 1 byte–5 MB, dan signature `%PDF-`.
2. `pdf-parse` mengambil teks PDF. PDF yang gagal dibaca atau memiliki kurang dari 20 karakter teks ditolak; OCR untuk PDF hasil scan tidak tersedia.
3. CV disimpan di `uploads/<UUID>.pdf`; record aplikasi dibuat sebelum AI dipanggil.
4. Status analisis diperbarui ke `processing`. Service mengambil requirements lowongan, menyusun prompt dengan aturan agar konten CV diperlakukan sebagai data tak tepercaya, lalu meminta Gemini mengembalikan JSON.
5. Zod memvalidasi profil (`name`, `email`, `experience`, `skills`, `education`), `summary`, `score` integer 0–100, serta satu hasil untuk setiap requirement: tipe, verdict (`met`/`partial`/`not_met`), evidence, dan reason.
6. Hasil masuk ke tabel `analyses` dan status menjadi `completed`. Kegagalan Gemini, JSON, atau validasi menandai analisis `failed`, namun lamaran yang sudah tersimpan tetap diterima dan endpoint submission tetap mengirim konfirmasi.
7. Retry hanya menerima status `failed`, mengklaim status menjadi `processing`, membaca ulang file, lalu mengulangi ekstraksi dan analisis. Kegagalan retry mengembalikan status ke `failed`.

Pemrosesan submission dan retry berjalan sinkron pada request HTTP, bukan melalui queue. Service memakai update bersyarat saat retry untuk menghindari klaim ganda.

## Database, migration, dan seed

Drizzle membaca schema dari `src/db/schemas/*.ts`; `drizzle.config.ts` memakai `DATABASE_URL` dan output `./drizzle`.

```bash
npm ci
npm run db:migrate
npm run db:seed       # Opsional: isi/perbarui lowongan dari src/db/data/jobs.json
npm run dev
```

Seed memperbarui deskripsi dan mengganti requirements untuk pasangan `id` + `title` yang cocok; record lain dari database tidak otomatis dihapus. `npm run db:reset` menjatuhkan tabel aplikasi dan bersifat destruktif.

Script package lain: `npm run build` mengompilasi TypeScript ke `dist/`; `npm start` menjalankan `dist/index.js`. Pada Docker, `dist/db/migrate.js` dijalankan sebelum server dimulai dan seed tidak otomatis dipanggil.

## Environment variables

| Variable | Fungsi | Wajib |
| --- | --- | --- |
| `DATABASE_URL` | URL koneksi PostgreSQL | Ya |
| `PORT` | Port listener Hono | Ya |
| `FRONTEND_URL` | Origin CORS; jika tidak diset, default `http://localhost:3000` | Opsional dengan origin default |
| `GEMINI_STUDIO_API_KEY` | Kredensial Google Gemini | Untuk analisis AI |
| `GEMINI_STUDIO_MODEL` | Nama model yang dipakai `generateContent` | Untuk analisis AI |

Contoh URL lokal: `postgresql://postgres:password@localhost:5432/ats_system`. Jangan menaruh API key ke source control atau image Docker. Di Compose, credentials diberikan sebagai environment runtime dan URL database menunjuk hostname service `db`.

## Instalasi lokal

1. Siapkan PostgreSQL dan database kosong.
2. Buat `backend/.env` dengan `PORT`, `DATABASE_URL`, `FRONTEND_URL`, `GEMINI_STUDIO_API_KEY`, dan `GEMINI_STUDIO_MODEL` sesuai kebutuhan.
3. Jalankan `npm ci`, `npm run db:migrate`, lalu `npm run dev` dari direktori `backend`.
4. Jalankan `npm ci` dan `npm run dev` dari direktori `frontend`.

Backend tidak menentukan nilai fallback untuk `PORT`; isi variable tersebut saat menjalankan lokal. Ikuti instruksi environment dan Docker lengkap di [README root](../README.md).

## Docker

Backend adalah service Compose root; Compose menyediakan PostgreSQL, menunggu status sehat, lalu menjalankan Drizzle migration sebelum API. Database disimpan pada named volume `postgres_data`, sedangkan CV pada `uploaded_cvs`. Ikuti [panduan Docker root](../README.md#menjalankan-dengan-docker); jangan jalankan backend container terpisah dari service database yang didefinisikan di sana.

## Error handling dan keterbatasan

- Controller mengembalikan status HTTP sesuai validasi, not-found, konflik retry, dan kegagalan server. Error internal umumnya dicatat melalui `console.error`.
- Daftar lamaran kosong dikembalikan sebagai `404`, bukan array sukses kosong; frontend menangani kondisi ini sebagai state kosong.
- Tidak ada autentikasi/authorization. Endpoint detail, unduh CV, retry, dan perubahan status dapat dipanggil tanpa identitas HR.
- File CV disimpan di disk server/container. Di luar Compose, backup dan persistensi directory `uploads/` harus diatur sendiri.
- Tidak ada OCR, background worker, rate limiting, atau integrasi observability khusus.
