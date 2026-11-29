function getApiBaseUrl(): string | undefined {
  const configuredUrl =
    typeof window === "undefined"
      ? (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL)
      : process.env.NEXT_PUBLIC_API_URL;

  return configuredUrl?.replace(/\/+$/, "");
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string" &&
    payload.message.trim()
  ) {
    return payload.message;
  }

  return fallback;
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.toLowerCase().includes("application/json");
  let payload: unknown;

  if (isJson) {
    try {
      payload = await response.json();
    } catch {
      if (response.ok) {
        throw new ApiError("The server returned invalid JSON.", response.status);
      }
    }
  } else if (!response.ok) {
    const body = await response.text();
    payload = body ? { message: body } : undefined;
  }

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, `Request failed with status ${response.status}.`),
      response.status,
    );
  }

  if (!isJson) {
    throw new ApiError("The server returned a non-JSON response.", response.status);
  }

  if (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    payload.success === false
  ) {
    throw new ApiError(
      getErrorMessage(payload, "The request was not successful."),
      response.status,
    );
  }

  return payload as T;
}
