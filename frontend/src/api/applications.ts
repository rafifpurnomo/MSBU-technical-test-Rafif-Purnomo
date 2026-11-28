import { apiRequest } from "@/src/lib/api-client";
import type {
  ApiResponse,
  ApplicationDetail,
  ApplicationStatus,
  ApplicationSummary,
  CandidateApplicationStatus,
  CandidateApplicationConfirmation,
} from "@/src/types/api";

export interface SubmitApplicationInput {
  jobsId: number;
  name: string;
  email: string;
  cv: File;
}

export async function submitApplication(
  input: SubmitApplicationInput,
): Promise<CandidateApplicationConfirmation> {
  const formData = new FormData();
  formData.append("jobsId", String(input.jobsId));
  formData.append("name", input.name);
  formData.append("email", input.email);
  formData.append("cv", input.cv);

  const response = await apiRequest<
    ApiResponse<CandidateApplicationConfirmation>
  >("/api/applications", {
    method: "POST",
    body: formData,
  });

  return response.data;
}

export async function getApplications(): Promise<ApplicationSummary[]> {
  const response =
    await apiRequest<ApiResponse<ApplicationSummary[]>>("/api/applications");
  return response.data;
}

export async function searchApplicationsByEmail(
  email: string,
): Promise<CandidateApplicationStatus[]> {
  const response = await apiRequest<ApiResponse<CandidateApplicationStatus[]>>(
    "/api/applications/search",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    },
  );

  return response.data;
}

export async function getApplicationById(
  id: number | string,
): Promise<ApplicationDetail> {
  const response = await apiRequest<ApiResponse<ApplicationDetail>>(
    `/api/applications/${encodeURIComponent(String(id))}`,
  );
  return response.data;
}

export async function updateApplicationStatus(
  id: number | string,
  status: ApplicationStatus,
): Promise<
  Pick<ApplicationDetail, "id" | "jobsId" | "name" | "email" | "status">
> {
  const response = await apiRequest<
    ApiResponse<
      Pick<ApplicationDetail, "id" | "jobsId" | "name" | "email" | "status">
    >
  >(`/api/applications/${encodeURIComponent(String(id))}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  return response.data;
}

export async function downloadApplicationCV(
  id: number,
  name: string,
): Promise<void> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/applications/${id}/cv`,
  );

  if (!response.ok) {
    throw new Error("Failed to download CV");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `CV-${name.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
