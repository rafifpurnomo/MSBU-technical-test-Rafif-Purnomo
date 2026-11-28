import { apiRequest } from "@/src/lib/api-client";
import type { ApiResponse, RetryAnalysisResult } from "@/src/types/api";

export async function retryAnalysis(
  applicationId: number | string,
): Promise<RetryAnalysisResult> {
  const response = await apiRequest<ApiResponse<RetryAnalysisResult>>(
    `/api/analyses/${encodeURIComponent(String(applicationId))}/retry`,
    { method: "POST" },
  );

  return response.data;
}
