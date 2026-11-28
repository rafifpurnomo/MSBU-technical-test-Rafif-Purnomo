import { apiRequest } from "@/src/lib/api-client";
import type { ApiResponse, Job } from "@/src/types/api";

export async function getJobs(): Promise<Job[]> {
  const response = await apiRequest<ApiResponse<Job[]>>("/api/jobs");
  return response.data;
}
