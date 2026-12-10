import { ApiError, NETWORK_ERROR, SERVER_ERROR, SESSION_EXPIRED } from "@/lib/errors";
import { handleSessionExpired } from "@/lib/sessionExpiry";

/** POST JSON and return the parsed body without throwing on HTTP errors. A dropped connection throws ApiError(status 0). */
export async function postJson<T = any>(url: string, body: unknown) {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(NETWORK_ERROR, 0);
  }
  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}

/**
 * POST JSON and return the body, throwing an ApiError with a user-presentable message on any failure:
 * a dropped connection, an expired session (which also sends the user to sign in again), or a rejected request.
 */
export async function postJsonOrThrow<T = any>(url: string, body: unknown, fallbackMessage?: string): Promise<T> {
  const { ok, status, data } = await postJson<any>(url, body);
  if (ok) return data as T;
  if (status === 401) {
    handleSessionExpired();
    throw new ApiError(SESSION_EXPIRED, 401);
  }
  throw new ApiError(data?.error || data?.message || fallbackMessage || (status >= 500 ? SERVER_ERROR : "That didn't work. Please try again."), status);
}
