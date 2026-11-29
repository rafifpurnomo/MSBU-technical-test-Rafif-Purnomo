# Update History

## 2026-11-29 — Docker Compose untuk ATS

- Menambahkan konfigurasi Docker production untuk backend Hono dan frontend Next.js standalone, plus PostgreSQL di `docker-compose.yml`.
- Menjalankan Drizzle migrations sebelum API menerima request, menunggu PostgreSQL sehat, dan menyimpan database serta CV di named volumes.
- Memisahkan URL API browser dan SSR, menambahkan contoh environment root, serta mengecualikan `.env` dari Git dan build context.

## 2026-11-29 — Perbaikan waktu pengajuan

- Memastikan PostgreSQL `timestamp` tanpa zona waktu dibaca sebagai waktu WIB (UTC+7), agar serialisasi backend tidak bergantung pada zona waktu mesin.
- Ini mencegah waktu pengajuan bergeser tujuh jam saat ditampilkan sebagai WIB.

## 2026-11-29 — Detail lowongan khusus HR

- Mendesain ulang halaman detail HR agar menjadi tampilan manajemen internal yang berbeda dari portal kandidat.
- Menambahkan navigasi kembali, ringkasan jumlah requirement, daftar kriteria bertipe wajib/nilai tambah, metadata `jobsId` dan Job ID, serta waktu pembuatan dan pembaruan lowongan.
- Menghapus badge status lowongan yang tidak didukung API dan menyediakan tindakan ke daftar/tambah lowongan.

## 2026-11-29 — Sinkronisasi sequence primary key job

- Menyelaraskan sequence `jobs.jobs_id` dengan ID tertinggi sebelum create job agar insert tidak memakai primary key yang sudah ada.
- Mengubah seed supaya tidak mengirim `jobsId` eksplisit dari dataset dan membungkus kode PostgreSQL di dalam `cause` agar error duplikat ditangani benar.
- Verifikasi backend build dan smoke check endpoint create dengan service database dimock.

## 2026-11-29 — Lamaran timestamp dan manajemen lowongan HR

- Menyamakan format waktu lamaran di detail HR, daftar HR, dan cek status kandidat ke zona Asia/Jakarta serta menampilkan jam dan menit.
- Mengubah daftar HR Jobs ke layout manajemen yang menampilkan Job ID dan tindakan kelola detail, tanpa label status yang tidak tersedia pada API.
- Memperbaiki handler `POST /api/jobs` agar menyimpan requirements dari request, memvalidasi payload, menangani Job ID duplikat, dan menerima body JSON yang invalid dengan respons 4xx.
- Memastikan frontend memanggil root `/api/jobs` tanpa trailing slash sesuai routing Hono yang terpasang.
- Verifikasi: backend build, frontend TypeScript, frontend ESLint, dan smoke check route POST.

## 2026-11-29 — Applied job details on applicant page

- Updated application detail and HR application summary types to match the nested `appliedJob` response.
- Added a disclosure on the HR applicant detail page that shows the applied job title and reveals its description when opened.
- Updated the HR dashboard and application list to read nested applied job titles.
- Verified with `npx tsc --noEmit` and `npm run lint`.

## 2026-11-29 — Job foreign keys use `jobsId`

- Changed application and requirement foreign keys to the integer `jobsId` primary key, including CV analysis, job joins, seed operations, and a data migration that maps old `job_id` values through `jobs.id` before removing those columns.
- Changed application creation to accept multipart `jobsId` and included `jobsId` in create, list, detail, and email-search application responses.
- Updated frontend submission and application/job response types to use `jobsId` consistently.
- Verified backend `npm run build`, frontend `npx tsc --noEmit`, and frontend `npm run lint`.

## 2026-11-28 — Job detail identifiers

- Switched HR and candidate job detail URLs to the integer `jobsId` and updated `getJobById()` to request `/api/jobs/:jobsId`.
- Updated job listing keys and links, create-success navigation, candidate detail/apply routing, and the job/requirement API types to use `jobsId` where appropriate.
- Kept the string job `id` for application submission because the current application API contract still uses that foreign key.
- Verified with `npx tsc --noEmit` and `npm run lint`.

## 2026-11-28 — HR job management

- Added HR job detail loading through `GET /api/jobs/:id`, preserving the string job ID in the URL and rendering returned requirements.
- Added `/hr/jobs/create` with required job fields, add/remove requirement controls, `must`/`nice` types, validation, submission state, and API errors.
- Added `POST /api/jobs` API helper and the “Tambah Lowongan” action on the HR jobs listing; successful creation navigates to the created job detail.
- Verified frontend TypeScript with `npx tsc --noEmit` and lint with `npm run lint`.

## 2026-11-28 — HR applicant detail

- Added `/hr/applications/[id]` with candidate details, analysis status, score visualization, profile, summary, and requirement evidence grouped by requirement type.
- Added confirmed application status updates with pending/success/error feedback and immediate UI refresh.
- Added retry analysis for failed applications, with loading feedback and application data refresh after success.
- Confirmed the current detail API does not expose a CV URL/path and the backend has no file-serving route; the page reports that the CV link is unavailable.

## 2026-11-28 — HR dashboard and applications list

- Added `/hr` overview statistics computed from the existing applications API response.
- Added `/hr/applications` with name/email search, application status filter, responsive table, and detail links.
- Added shared HR navigation, application loading/error/empty states, and a reusable applications data hook.
- Show AI score only when analysis is completed and a score is present; no candidate portal routes were changed.

## 2026-11-28 — Candidate application and status lookup

- Added `/jobs/[id]/apply` with required name/email/PDF validation, 5 MB upload limit, submission loading/error states, and safe candidate confirmation.
- Added `/check-status` with email lookup, result/empty/error states, application status badges, and candidate-facing application fields only.
- Added a candidate-safe API type and `searchApplicationsByEmail()` for the verified backend `POST /api/applications/search` contract.
- Connected the job detail Apply button and added status lookup navigation to the candidate home page.

## 2026-11-28 — Candidate job detail

- Added the dynamic `/jobs/[id]` route using the Next.js 16 async `params` contract.
- Loaded the backend job list with `getJobs()`, selected the matching ID, and used `notFound()` when no match exists.
- Added responsive job description and must/nice requirement sections, a return link, and a disabled Apply button reserved for the application flow stage.
- Confirmed the job listing detail links target `/jobs/{id}`.

## 2026-11-28 — Candidate job listing

- Replaced the starter home screen with a responsive Candidate Portal job listing powered by `getJobs()`.
- Added loading skeletons, API error with retry, empty state, and must/nice requirement counts.
- Updated page metadata and document language for the Indonesian ATS portal.

## 2026-11-28 — Frontend API foundation

- Added `NEXT_PUBLIC_API_URL` configuration example and a reusable JSON API client with HTTP and backend error handling.
- Added TypeScript contracts and API functions for jobs, applications, status updates, and analysis retry.
- Kept candidate submission confirmation separate from HR analysis response types.
- Verified routes, payloads, and response shapes against the current backend implementation.

## 2026-11-29 — Drag-and-drop CV upload

- Replaced the application form's standard file picker display with an accessible drag-and-drop area that also opens the computer file picker.
- Kept PDF-only and 5 MB validation, showed the selected filename, and added a way to remove the file before submission.
- Kept the existing application API submission contract unchanged.
