import { apiRequest } from "@/src/lib/api-client";
import type { ApiResponse, Job, RequirementType } from "@/src/types/api";

export interface CreateJobInput {
  id: string;
  title: string;
  description: string;
  requirements: { description: string; type: RequirementType }[];
}

export async function getJobs(): Promise<Job[]> {
  const response = await apiRequest<ApiResponse<Job[]>>("/api/jobs");
  return response.data;
}

export async function getJobById(jobsId: number): Promise<Job> {
  const response = await apiRequest<ApiResponse<Job>>(
    `/api/jobs/${encodeURIComponent(String(jobsId))}`,
  );
  return response.data;
}

export async function createJob(input: CreateJobInput): Promise<Job> {
  const response = await apiRequest<ApiResponse<Job>>("/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return response.data;
}
