/** User-facing messages and helpers shared by every client-side request path. */

export const NETWORK_ERROR = "Can't reach the server. Check your internet connection and try again.";
export const OFFLINE_ERROR = "You're offline. Some things won't work until your connection is back.";
export const SESSION_EXPIRED = "Your session has expired. Please sign in again.";
export const SERVER_ERROR = "Something went wrong on our side. Please try again in a moment.";

/** An error from our own API, carrying the HTTP status (0 = the request never reached the server). */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** True when a request failed before getting any response (offline, DNS, server unreachable, CORS…). */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof ApiError) return error.status === 0;
  if (error instanceof TypeError) return true; // what fetch() throws on network failure
  return error instanceof Error && /failed to fetch|networkerror|load failed|network request failed/i.test(error.message);
}

/** A message that is safe to show: network failures get the connectivity message, everything else its own text. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (isNetworkError(error)) return NETWORK_ERROR;
  return error instanceof Error && error.message ? error.message : fallback;
}
