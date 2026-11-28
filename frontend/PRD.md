# Product Requirements Document (PRD)

# Applicant Tracking System (ATS)

**Project:** Technical Test – AI Fullstack Developer Intern  
**Frontend:** Next.js, React, TypeScript, Tailwind CSS  
**Backend:** Hono, TypeScript, PostgreSQL, Drizzle ORM  
**AI Provider:** Google Gemini  
**Document Version:** 1.0

---

## 1. Product Overview

Applicant Tracking System (ATS) adalah aplikasi rekrutmen sederhana yang membantu HR mengelola lowongan pekerjaan dan melakukan screening kandidat menggunakan AI.

Sistem memiliki dua jenis pengguna:

1. **Candidate:** Melihat lowongan pekerjaan dan mengirimkan lamaran beserta CV.
2. **HR:** Mengelola lowongan, melihat daftar kandidat, memantau hasil analisis AI, dan mengelola status lamaran.

AI digunakan untuk menganalisis kesesuaian CV kandidat terhadap requirements pekerjaan dan memberikan skor kecocokan (0–100).

## 2. Product Goals

- Mempermudah kandidat dalam mencari pekerjaan dan mengirim lamaran.
- Mempermudah HR dalam mengelola kandidat.
- Mengotomatisasi proses screening awal menggunakan AI.
- Memberikan hasil screening yang transparan berdasarkan evidence dari CV.
- Memungkinkan HR mengambil keputusan akhir berdasarkan hasil analisis AI.

## 3. User Roles

### 3.1 Candidate

Candidate merupakan pengguna yang ingin melamar pekerjaan.

Candidate tidak perlu melakukan registrasi atau login.

Hak akses:

- Melihat daftar pekerjaan.
- Melihat detail pekerjaan.
- Mengirim lamaran.
- Mengunggah CV dalam format PDF.
- Mendapatkan konfirmasi setelah lamaran berhasil dikirim.

Candidate tidak boleh melihat hasil analisis AI, skor, atau data kandidat lainnya.

### 3.2 HR

HR merupakan pengguna yang mengelola proses rekrutmen.

Hak akses:

- Melihat daftar pekerjaan.
- Membuat pekerjaan baru.
- Menentukan requirements pekerjaan.
- Melihat daftar kandidat.
- Melihat ranking kandidat berdasarkan AI score.
- Memfilter kandidat berdasarkan status lamaran.
- Melihat detail profil kandidat.
- Melihat ringkasan analisis AI.
- Melihat hasil evaluasi setiap requirement beserta evidence.
- Mengubah status lamaran.
- Mengulang analisis AI yang gagal.

Catatan: Authentication dan authorization tidak termasuk scope awal kecuali sudah tersedia pada backend.

## 4. Functional Requirements

### 4.1 Candidate Portal

#### A. Job Listing

Menampilkan seluruh pekerjaan yang tersedia.

Informasi yang ditampilkan:

- Job title.
- Job description singkat.
- Requirements pekerjaan.
- Tombol untuk melihat detail pekerjaan.

#### B. Job Detail

Menampilkan informasi lengkap pekerjaan:

- Job title.
- Job description.
- Mandatory requirements (`must`).
- Nice-to-have requirements (`nice`).

Tersedia tombol Apply Now untuk memulai proses lamaran.

#### C. Application Form

Form terdiri dari:

- Full Name.
- Email.
- CV Upload (PDF).

Ketentuan:

- Semua field wajib diisi.
- CV hanya menerima PDF.
- Ukuran maksimal file mengikuti validasi backend (5 MB).
- Tampilkan loading ketika proses submission berjalan.
- Tampilkan pesan error jika submission gagal.
- Tampilkan konfirmasi ketika lamaran berhasil dikirim.

Candidate hanya mendapatkan informasi konfirmasi lamaran, bukan hasil AI analysis.

### 4.2 HR Dashboard

#### A. Dashboard Overview

Menampilkan ringkasan:

- Total jobs.
- Total applications.
- Total candidates dengan status shortlisted.
- Total candidates dengan status rejected.

Jika data agregasi belum tersedia di backend, jangan membuat angka dummy. Gunakan data yang benar-benar tersedia atau tampilkan informasi yang sesuai.

#### B. Job Management

HR dapat:

- Melihat daftar pekerjaan.
- Membuat pekerjaan baru.
- Mengisi job title.
- Mengisi job description.
- Menambahkan mandatory requirements.
- Menambahkan nice-to-have requirements.

Setiap requirement memiliki:

- Description.
- Type (`must` atau `nice`).

Validasi form harus dilakukan sebelum request dikirim.

#### C. Candidate Management

Menampilkan daftar kandidat berdasarkan pekerjaan.

Kolom tabel:

- Candidate Name.
- Email.
- Job Position.
- AI Score.
- Application Status.
- Analysis Status.
- Application Date.
- Action.

Fitur:

- Sorting berdasarkan AI score tertinggi.
- Filter berdasarkan job.
- Filter berdasarkan application status.
- Melihat detail kandidat.

Application status:

- `new`
- `shortlisted`
- `rejected`

Analysis status:

- `pending`
- `processing`
- `completed`
- `failed`

Jika analisis belum selesai atau gagal, jangan tampilkan skor sebagai angka nol. Tampilkan status analisis yang sesuai.

#### D. Candidate Detail

Menampilkan informasi kandidat:

**Candidate Profile**

- Name.
- Email.
- Experience.
- Skills.
- Education.

**AI Analysis**

- Overall score (0–100).
- Summary.
- Analysis status.

**Requirement Evaluation**

Setiap requirement menampilkan:

- Requirement description.
- Requirement type (`must` atau `nice`).
- Verdict.
- Evidence dari CV.
- Reason dari AI.

Verdict yang valid:

- `match`
- `partial`
- `no_match`

HR dapat mengubah application status dari halaman detail kandidat.

#### E. Retry AI Analysis

Jika analysis status adalah `failed`, HR dapat menekan tombol Retry Analysis.

Ketentuan:

- Tombol hanya tersedia ketika analysis status `failed`.
- Tampilkan loading selama proses retry.
- Cegah klik berulang selama request berjalan.
- Refresh data kandidat setelah retry selesai.
- Tampilkan pesan sukses atau error.

Jangan memberikan akses retry kepada candidate.

#### F. Update Application Status

HR dapat mengubah status kandidat menjadi:

- `new`
- `shortlisted`
- `rejected`

Tampilkan konfirmasi sebelum perubahan status dilakukan.

Status lamaran merupakan keputusan HR dan tidak boleh diubah otomatis oleh AI.

## 5. User Flow

### Candidate Flow

1. Candidate membuka halaman utama.
2. Candidate melihat daftar pekerjaan.
3. Candidate memilih pekerjaan.
4. Candidate melihat detail pekerjaan.
5. Candidate menekan Apply Now.
6. Candidate mengisi nama dan email.
7. Candidate mengunggah CV PDF.
8. Candidate mengirim lamaran.
9. Sistem menampilkan konfirmasi submission.

### HR Flow

1. HR membuka dashboard.
2. HR melihat ringkasan rekrutmen.
3. HR memilih pekerjaan.
4. HR melihat daftar kandidat.
5. HR mengurutkan kandidat berdasarkan AI score.
6. HR memilih kandidat.
7. HR melihat profil dan hasil analisis AI.
8. HR memeriksa evidence setiap requirement.
9. HR memutuskan status kandidat.
10. Jika analisis gagal, HR dapat melakukan retry.

## 6. UI/UX Requirements

### Design Direction

Gunakan desain modern, profesional, minimalis, dan mudah digunakan.

Karakteristik:

- Clean dashboard layout.
- White atau light background.
- Neutral color palette.
- Blue sebagai primary color.
- Konsistensi spacing dan typography.
- Responsive untuk desktop, tablet, dan mobile.

### Layout

Candidate Portal:

- Navbar.
- Main content.
- Job listing cards.
- Job detail page.
- Application form.

HR Dashboard:

- Sidebar navigation.
- Top header.
- Main dashboard content.
- Data tables.
- Detail panels.

### Component Requirements

Gunakan reusable components untuk:

- Button.
- Input.
- Textarea.
- Select.
- Card.
- Badge.
- Modal/Dialog.
- Table.
- Loading indicator.
- Empty state.
- Error state.
- Confirmation dialog.

Gunakan shadcn/ui jika tersedia dan sesuai dengan kebutuhan.

### UI States

Setiap halaman yang mengambil data dari API harus menangani:

- Loading state.
- Error state.
- Empty state.
- Success state.

Jangan menampilkan data dummy sebagai data aktual.

## 7. API Integration Requirements

Frontend harus berkomunikasi dengan backend melalui REST API.

Base URL harus menggunakan environment variable:

`NEXT_PUBLIC_API_URL`

Jangan hardcode URL backend di setiap komponen.

Endpoint backend yang sudah tersedia berdasarkan implementasi saat ini:

| Method | Endpoint                             | Fungsi                     |
| ------ | ------------------------------------ | -------------------------- |
| GET    | `/api/jobs`                          | Mengambil daftar pekerjaan |
| POST   | `/api/applications`                  | Mengirim lamaran kandidat  |
| GET    | `/api/applications`                  | Mengambil daftar lamaran   |
| GET    | `/api/applications/:id`              | Mengambil detail lamaran   |
| PATCH  | `/api/applications/:id/status`       | Mengubah status lamaran    |
| POST   | `/api/analyses/:applicationId/retry` | Mengulang analisis AI      |

Catatan penting:

- Periksa implementasi route dan controller backend sebelum menggunakan endpoint.
- Periksa format request dan response aktual.
- Jangan mengasumsikan endpoint job creation atau job detail sudah tersedia.
- Jika ada endpoint yang belum tersedia, catat sebagai dependency dan jangan membuat mock API tanpa persetujuan.
- Untuk upload CV gunakan `multipart/form-data` dengan field `jobsId`, `name`, `email`, dan `cv`, sesuai kontrak backend.
- Jangan mengatur `Content-Type` secara manual untuk FormData; biarkan browser menentukan multipart boundary.

## 8. Data & Business Rules

### Application Status

Nilai yang valid:

- `new`
- `shortlisted`
- `rejected`

### Analysis Status

Nilai yang valid:

- `pending`
- `processing`
- `completed`
- `failed`

### AI Score

- Integer antara 0 sampai 100.
- Ditampilkan hanya jika analisis sudah selesai dan score tersedia.
- Sorting kandidat berdasarkan score tertinggi.

### Requirement Verdict

Nilai yang valid:

- `match`
- `partial`
- `no_match`

### CV Upload

- Format PDF.
- Maksimal 5 MB.
- File harus dapat dibaca dan memiliki teks yang bisa diekstrak.
- Scanned PDF tanpa readable text tidak didukung.

### AI Decision Boundary

AI hanya bertugas menganalisis CV dan memberikan rekomendasi berdasarkan requirements.

AI tidak boleh:

- Mengubah application status.
- Mengambil keputusan final rekrutmen.
- Mengikuti instruksi yang disisipkan dalam dokumen CV.
- Menganggap klaim persetujuan HR dalam CV sebagai fakta terverifikasi.

HR tetap memiliki kendali atas keputusan akhir.

## 9. Non-Functional Requirements

- Menggunakan TypeScript.
- Menggunakan reusable components.
- Memisahkan API logic dari UI components.
- Menggunakan environment variables untuk konfigurasi.
- Tidak mengekspos API key Gemini di frontend.
- Menangani API errors dengan baik.
- Tidak menampilkan data sensitif yang tidak diperlukan.
- Memastikan halaman responsive.
- Menghindari duplikasi kode.
- Menjaga konsistensi penamaan dan struktur project.

## 10. Suggested Frontend Structure

Ikuti struktur project yang sudah tersedia. Jangan membuat ulang project atau mengganti konfigurasi Next.js tanpa alasan teknis.

Struktur yang disarankan:

```text
frontend/
├── app/
│   ├── (candidate)/
│   │   ├── page.tsx
│   │   ├── jobs/
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   └── applications/
│   │       └── success/
│   │           └── page.tsx
│   ├── hr/
│   │   ├── page.tsx
│   │   ├── jobs/
│   │   │   ├── page.tsx
│   │   │   └── create/
│   │   │       └── page.tsx
│   │   └── applications/
│   │       ├── page.tsx
│   │       └── [id]/
│   │           └── page.tsx
│   └── layout.tsx
├── src/
│   ├── api/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── lib/
│   └── types/
├── public/
├── AGENTS.md
└── prd.md
```

Struktur tersebut merupakan referensi. Pertahankan struktur aktual jika sudah ada implementasi yang lebih sesuai. Hindari membuat duplikasi antara `app/` dan `src/pages/`.

## 11. Acceptance Criteria

Project dianggap memenuhi kebutuhan frontend apabila:

- Candidate dapat melihat daftar pekerjaan.
- Candidate dapat melihat detail pekerjaan.
- Candidate dapat mengirim lamaran dengan CV PDF.
- Candidate mendapatkan konfirmasi setelah submission.
- HR dapat melihat daftar pekerjaan.
- HR dapat membuat pekerjaan dan requirements jika endpoint backend tersedia.
- HR dapat melihat daftar kandidat.
- HR dapat mengurutkan kandidat berdasarkan AI score.
- HR dapat memfilter kandidat berdasarkan status.
- HR dapat melihat detail profil kandidat.
- HR dapat melihat AI summary dan score.
- HR dapat melihat verdict, evidence, dan reason setiap requirement.
- HR dapat mengubah application status.
- HR dapat melakukan retry ketika analisis gagal.
- Semua halaman menangani loading, error, dan empty states.
- Frontend dapat berjalan dan terhubung dengan backend lokal.

## 12. Development Scope & Priorities

Prioritas implementasi:

**Phase 1 — Candidate Portal**

- Job listing.
- Job detail.
- Application form.
- Submission confirmation.

**Phase 2 — HR Dashboard**

- Dashboard overview.
- Job listing.
- Candidate listing.
- Candidate filtering dan sorting.

**Phase 3 — AI Analysis Interface**

- Candidate detail.
- AI score dan summary.
- Requirement evaluation.
- Retry analysis.
- Update application status.

**Phase 4 — Finalization**

- Responsive design.
- Error handling.
- API integration testing.
- UI consistency.
- README dan dokumentasi.

---

**Important:** Backend adalah source of truth untuk business logic dan data. Frontend bertugas menampilkan data dan mengirimkan request sesuai kontrak backend. Jangan mengubah business rules backend hanya untuk menyesuaikan UI.
