# ATS — Applicant Tracking System

ATS ini menyediakan portal kandidat untuk mencari lowongan dan mengirim lamaran, serta dashboard HR untuk meninjau kandidat dan hasil analisis CV berbantuan AI.

## Gambaran umum

Sistem memisahkan status keputusan lamaran dari status pemrosesan AI. Candidate dapat mengirim CV PDF tanpa akun; HR dapat meninjau profil, bukti kecocokan requirement, dan skor AI, lalu menentukan status lamaran.

### Fitur

**Candidate**

- Melihat daftar lowongan dan detail pekerjaan beserta requirement.
- Melamar dengan nama, email, dan CV PDF maksimal 5 MB. CV dapat dipilih dari komputer atau di-drag-and-drop.
- Memeriksa status lamaran menggunakan email.
- Menerima konfirmasi submission tanpa paparan hasil analisis AI.

**HR**

- Melihat ringkasan dan daftar lamaran, mencari berdasarkan nama/email, serta memfilter status.
- Membuka detail profil kandidat, hasil analisis, dan CV.
- Mengubah status lamaran menjadi `new`, `shortlisted`, atau `rejected`.
- Mengulang analisis yang gagal.
- Melihat dan membuat lowongan beserta requirement `must` dan `nice`.

Belum tersedia autentikasi atau authorization. Route HR dan API terkait saat ini tidak membatasi akses berdasarkan role.

### Teknologi

| Area | Teknologi |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Hono, Node.js, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| AI | Google Gemini melalui `@google/genai`, output JSON divalidasi dengan Zod |
| Infrastruktur | Docker Compose, Docker multi-stage, PostgreSQL named volume |

## Struktur project

```text
.
├── backend/
│   ├── drizzle/           # SQL migrations dan snapshots Drizzle
│   ├── src/
│   │   ├── controllers/   # Validasi request dan HTTP response
│   │   ├── db/            # Koneksi, schema, migration runner, seed
│   │   ├── routes/        # Route Hono
│   │   ├── schemas/       # Schema validasi Zod
│   │   └── services/      # Logika jobs, lamaran, PDF, dan AI
│   ├── Dockerfile
│   └── package.json
├── dataset/               # Dataset lowongan dan contoh CV
├── docs/                  # Brief technical test
├── frontend/
│   ├── app/               # Route dan halaman Next.js
│   ├── src/api/           # Fungsi pemanggilan API
│   ├── src/hooks/         # Hook data lamaran
│   ├── src/lib/           # API client dan helper
│   ├── src/types/         # Tipe kontrak API
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Menjalankan tanpa Docker

### Prasyarat

- Node.js 22 direkomendasikan (Next.js memerlukan Node.js 20.9 atau lebih baru).
- PostgreSQL yang dapat diakses dari backend.
- Gemini API key dan nama model untuk menjalankan analisis CV.

Clone repository, kemudian buat database PostgreSQL kosong, misalnya `ats_system`. Konfigurasikan environment lokal sebelum menjalankan aplikasi.

```bash
git clone <URL_REPOSITORY>
cd HRIS-Teknikal-Test
```

`backend/.env`:

```env
PORT=4000
DATABASE_URL=postgresql://postgres:password@localhost:5432/ats_system
FRONTEND_URL=http://localhost:3000
GEMINI_STUDIO_API_KEY=isi_api_key_lokal
GEMINI_STUDIO_MODEL=isi_nama_model_yang_didukung
```

`frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
# Opsional untuk SSR lokal; jika kosong, frontend memakai NEXT_PUBLIC_API_URL.
API_INTERNAL_URL=http://localhost:4000
```

Install dependency, jalankan migration, dan secara opsional isi data lowongan dari dataset backend:

```bash
cd backend
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

`db:seed` membaca `backend/src/db/data/jobs.json`. Seed memperbarui lowongan yang cocok berdasarkan `id` dan `title`, lalu mengganti requirement lowongan tersebut; gunakan hanya jika data contoh memang diinginkan.

Di terminal lain:

```bash
cd frontend
npm ci
npm run dev
```

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:4000`. Script yang tersedia juga mencakup `npm run build` dan `npm run lint` di frontend, serta `npm run build` dan `npm start` di backend.

## Environment variables

### Backend lokal

| Variable | Fungsi | Wajib |
| --- | --- | --- |
| `DATABASE_URL` | URL koneksi PostgreSQL | Ya |
| `PORT` | Port Hono; backend tidak menyediakan default sendiri | Ya |
| `FRONTEND_URL` | Origin yang diizinkan oleh CORS; default kode `http://localhost:3000` | Opsional jika memakai default |
| `GEMINI_STUDIO_API_KEY` | Kredensial Google Gemini | Untuk analisis AI |
| `GEMINI_STUDIO_MODEL` | Model yang dipanggil Gemini SDK | Untuk analisis AI |

### Docker Compose root

| Variable | Fungsi | Default Compose |
| --- | --- | --- |
| `POSTGRES_DB` | Nama database container | `ats_system` |
| `POSTGRES_USER` | User PostgreSQL | `ats_user` |
| `POSTGRES_PASSWORD` | Password PostgreSQL | Password lokal development di Compose; ganti untuk penggunaan lain |
| `FRONTEND_PORT` | Port host untuk frontend | `3000` |
| `BACKEND_PORT` | Port host untuk API | `4000` |
| `NEXT_PUBLIC_API_URL` | URL API yang digunakan browser dan dibake saat build frontend | `http://localhost:4000` |
| `FRONTEND_URL` | Origin browser yang diizinkan CORS | `http://localhost:3000` |
| `GEMINI_STUDIO_API_KEY` | API key Gemini yang diberikan ke container backend saat runtime | Kosong |
| `GEMINI_STUDIO_MODEL` | Nama model Gemini | Kosong |

Nilai Docker Compose dapat disiapkan di `.env` root. Salin `.env.example` sebagai titik awal dan jangan commit `.env`. URL PostgreSQL internal dibentuk oleh Compose dengan hostname `db`; aplikasi backend lokal tetap memakai `DATABASE_URL` yang ditujukan ke PostgreSQL lokal.

## Menjalankan dengan Docker

Prasyarat: Docker Desktop (Windows/macOS) atau Docker Engine dengan Docker Compose plugin. Dari root repository:

```bash
cp .env.example .env
# Edit .env, terutama POSTGRES_PASSWORD dan Gemini variables bila analisis AI diperlukan.
docker compose up --build
```

Di PowerShell, salin file contoh dengan `Copy-Item .env.example .env`. Tanpa `.env`, konfigurasi tetap dapat dijalankan memakai nilai lokal bawaan Compose.

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000`

Next.js memakai `NEXT_PUBLIC_API_URL` untuk request dari browser (nilai ini ditentukan saat build). Request server-side rendering memakai `API_INTERNAL_URL=http://backend:4000`. PostgreSQL hanya diakses backend melalui `db:5432`, dan backend menunggu health check PostgreSQL sebelum mulai. Container backend menjalankan migrasi SQL sebelum memulai server; seed tidak dijalankan otomatis.

Perintah operasional:

```bash
docker compose logs -f                 # Semua service
docker compose logs -f backend         # Backend
docker compose down                    # Hentikan dan hapus container/network
docker compose up --build -d           # Jalankan ulang di background
```

Named volume `postgres_data` menyimpan database dan `uploaded_cvs` menyimpan CV. `docker compose down` tidak menghapus isi volume. `docker compose down -v` menghapus volume beserta data database dan CV.

## Arsitektur

```mermaid
flowchart LR
  U[Candidate / HR browser] -->|HTTP| F[Next.js frontend]
  F -->|Browser: host URL; SSR: backend service URL| B[Hono API]
  B -->|Drizzle ORM| D[(PostgreSQL)]
  B -->|CV analysis request| G[Gemini API]
  B -->|PDF files| V[(uploads volume / uploads folder)]
```

Next.js menangani halaman Candidate dan HR, Hono mengelola REST API serta alur lamaran, PostgreSQL menyimpan data relasional dan hasil analisis, sedangkan file CV disimpan pada filesystem backend. Gemini menghasilkan rekomendasi analisis; status keputusan lamaran diubah secara terpisah oleh HR.

## Alur upload dan analisis CV

1. Kandidat memilih lowongan dan mengirim nama, email, serta CV melalui `multipart/form-data`.
2. Backend memastikan lowongan ada, ukuran file 1 byte–5 MB, signature `%PDF-` valid, dan PDF dapat diekstrak menjadi sedikitnya 20 karakter teks. PDF scan tanpa teks OCR tidak didukung.
3. File disimpan sebagai UUID di `backend/uploads/` dan record lamaran dibuat dengan `analysisStatus` awal `pending`.
4. Dalam request submission yang sama, backend mengubah status analisis menjadi `processing`, mengambil requirements, lalu mengirim teks CV dan requirements ke Gemini.
5. Backend memvalidasi JSON AI dengan Zod: profil, ringkasan, skor integer 0–100, dan evaluasi setiap requirement dengan verdict `met`, `partial`, atau `not_met` beserta evidence dan reason.
6. Hasil disimpan ke tabel `analyses`; status analisis menjadi `completed`. Jika AI, parsing respons, atau validasi gagal, lamaran tetap tersimpan dan status menjadi `failed`. Kandidat tetap menerima respons konfirmasi submission.
7. HR dapat meminta retry untuk analisis berstatus `failed`. Retry memproses ulang CV secara sinkron dan mengembalikan status ke `failed` jika gagal kembali.

Lowongan tanpa requirement tidak dapat dianalisis oleh service dan akan menghasilkan status `failed` setelah submission.

## API utama

Semua endpoint memakai prefix `/api`. Detail request dan response ada di [backend/README.md](./backend/README.md).

| Area | Endpoint |
| --- | --- |
| Jobs | `GET /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs` |
| Applications | `GET /api/applications`, `POST /api/applications`, `POST /api/applications/search`, `GET /api/applications/:id`, `PATCH /api/applications/:id/status`, `GET /api/applications/:id/cv` |
| Analysis | `POST /api/analyses/:applicationId/retry` |

## Keputusan teknis dan trade-off

- **Frontend dan API dipisah.** Pemisahan Next.js dan Hono menjaga UI dan layanan API mandiri, dengan biaya konfigurasi URL/CORS dan dua proses deployment.
- **PostgreSQL dengan Drizzle dan SQL migrations.** Relasi dan enum dikelola dengan schema TypeScript dan migrasi yang dapat direview; perubahan schema memerlukan migration baru.
- **Gemini memberi analisis terstruktur.** Output JSON divalidasi dan dipastikan mencakup semua requirement. Model eksternal dapat gagal atau menghasilkan format yang tidak valid, sehingga skor bukan keputusan final.
- **Application status berbeda dari analysis status.** Kegagalan AI tidak otomatis menolak kandidat. Alur AI saat ini sinkron dengan submission, sehingga waktu respons dipengaruhi proses PDF dan provider AI.
- **Docker Compose memakai named volumes.** Database dan CV bertahan saat container diganti; backup/restore volume tidak disediakan otomatis.

## Batasan dan pengembangan lanjutan

- Belum ada autentikasi/authorization untuk area HR, perubahan status, retry, atau akses file CV.
- PDF hasil scan tanpa teks tidak dapat dianalisis karena OCR belum tersedia.
- Analisis dan retry berjalan dalam request HTTP, belum memakai background queue.
- Belum ada pagination/filter server-side pada API lamaran; frontend mengambil daftar lamaran lalu mencari/memfilter di browser.
- Belum ada script test di package frontend/backend; logging terutama memakai `console`.
- Penyimpanan CV berbasis filesystem cocok untuk satu instance; deployment multi-instance akan memerlukan object storage dan pengaturan akses.
- Kolom waktu database bertipe `timestamp` tanpa zona, sementara backend menafsirkannya sebagai WIB (UTC+7). Untuk deployment dengan zona database berbeda, samakan zona database atau migrasikan kolom waktu ke `timestamptz`.
- Perlu hardening deployment seperti authentication, rate limiting, secret management, backup, dan observability.

## Lisensi dan catatan

Tidak ada lisensi project yang dinyatakan di dokumentasi ini. Folder `dataset/` berisi data contoh lowongan dan CV untuk keperluan project.

## Dokumentasi lanjutan

- [Frontend](./frontend/README.md)
- [Backend dan API](./backend/README.md)
