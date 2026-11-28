"use client";

import { useCallback, useEffect, useState } from "react";
import { getApplications } from "@/src/api/applications";
import { ApiError } from "@/src/lib/api-client";
import type { ApplicationSummary } from "@/src/types/api";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Data lamaran gagal dimuat. Silakan coba lagi.";
}

export function useApplications() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestApplications = useCallback(async () => {
    try {
      return await getApplications();
    } catch (caughtError) {
      // The backend represents an empty application list with HTTP 404.
      if (caughtError instanceof ApiError && caughtError.status === 404) return [];
      throw caughtError;
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    requestApplications()
      .then((result) => {
        if (isActive) setApplications(result);
      })
      .catch((caughtError: unknown) => {
        if (isActive) setError(getErrorMessage(caughtError));
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [requestApplications]);

  const retry = () => {
    setIsLoading(true);
    setError(null);

    requestApplications()
      .then(setApplications)
      .catch((caughtError: unknown) => setError(getErrorMessage(caughtError)))
      .finally(() => setIsLoading(false));
  };

  return { applications, isLoading, error, retry };
}
