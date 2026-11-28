# Update History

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
