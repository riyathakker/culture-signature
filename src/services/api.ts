import { NETWORK_ERROR, SERVER_ERROR, SESSION_EXPIRED } from "@/constants/constants";
import { ApiError } from "@/lib/errors";
import { handleSessionExpired } from "@/lib/sessionExpiry";

import { translate } from "@/lib/translate";
interface ApiOptions {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  endpoint: string;
  body?: any;
  headers?: Record<string, string>;
}

export async function api<T>({
  method,
  endpoint,
  body,
  headers,
}: ApiOptions): Promise<T> {
  const url = `/api${endpoint}`;

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  const config: RequestInit = {
    method,
    headers: defaultHeaders,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(url, config);
  } catch {
    // The request never got an answer: offline, DNS failure, server unreachable.
    throw new ApiError(NETWORK_ERROR, 0);
  }

  if (!response.ok) {
    if (response.status === 401) {
      handleSessionExpired();
      throw new ApiError(SESSION_EXPIRED, 401);
    }
    const errorData = await response.json().catch(() => ({}));
    const fallback = response.status >= 500 ? SERVER_ERROR : translate("errors.generic");
    throw new ApiError(errorData.error || errorData.message || fallback, response.status);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  return {} as T;
}

export function toQueryString(params: Record<string, string | number | boolean | undefined> = {}): string {
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => [k, String(v)]);
  return entries.length ? `?${new URLSearchParams(entries)}` : "";
}
