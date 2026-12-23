import { API_BASE_URL, REQUEST_TIMEOUT_MS } from "../config/env";
import { ApiResponse } from "../types/api";
import { clearTokens, getTokens, saveTokens } from "../storage/tokenStorage";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorizedHandler(cb: (() => void) | null): void {
  onUnauthorizedCallback = cb;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(
        "Server is waking up or timed out. Please try again.",
        408,
        "TIMEOUT"
      );
    }
    throw new ApiError(
      "Unable to reach server. Check your internet connection.",
      0,
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const { refreshToken } = await getTokens();
    if (!refreshToken) {
      return null;
    }

    try {
      const response = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/refresh`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        }
      );

      if (!response.ok) {
        await clearTokens();
        onUnauthorizedCallback?.();
        return null;
      }

      const json = (await response.json()) as ApiResponse<{
        accessToken: string;
        refreshToken: string;
      }>;

      if (!json.success || !json.data?.accessToken || !json.data?.refreshToken) {
        await clearTokens();
        onUnauthorizedCallback?.();
        return null;
      }

      await saveTokens(json.data.accessToken, json.data.refreshToken);
      return json.data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: unknown;
    auth?: boolean;
  } = {}
): Promise<T> {
  const { method = "GET", body, auth = true } = options;

  const doFetch = async (token: string | null) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (auth && token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetchWithTimeout(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  let accessToken: string | null = null;
  if (auth) {
    accessToken = (await getTokens()).accessToken;
  }

  let response = await doFetch(accessToken);

  if (auth && response.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await doFetch(newToken);
    } else {
      onUnauthorizedCallback?.();
    }
  }

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.error?.message || `Request failed (${response.status})`,
      response.status,
      payload?.error?.code
    );
  }

  return payload.data;
}
