import { NETWORK_ERROR, READ_TIMEOUT_MS, RETRY_DELAY_MS, SERVER_ERROR, TIMEOUT_ERROR, WRITE_TIMEOUT_MS } from "@/constants/constants";
import { ServiceUnavailableError, withBreaker } from "@/lib/circuitBreaker";
import { ApiError } from "@/lib/errors";

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

class ServerFailure extends Error {
  constructor(readonly response: Response) {
    super(`Server error ${response.status}`);
  }
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    // Read the body here, so the time limit covers a stalled download too.
    const body = await response.blob();
    return new Response(body.size ? body : null, response);
  } catch {
    throw new ApiError(controller.signal.aborted ? TIMEOUT_ERROR : NETWORK_ERROR, 0);
  } finally {
    clearTimeout(timer);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** fetch() with a time limit. Reads are also retried once and paused while the server keeps failing. */
export async function request(url: string, { timeoutMs, ...init }: RequestOptions = {}): Promise<Response> {
  const isRead = !init.method || init.method === "GET";
  if (!isRead) return fetchWithTimeout(url, init, timeoutMs ?? WRITE_TIMEOUT_MS);

  const read = async () => {
    const response = await fetchWithTimeout(url, init, timeoutMs ?? READ_TIMEOUT_MS);
    if (response.status >= 500) throw new ServerFailure(response);
    return response;
  };

  try {
    return await withBreaker(url.split("?")[0], async () => {
      try {
        return await read();
      } catch (error) {
        if (error instanceof ApiError && error.message === TIMEOUT_ERROR) throw error;
        await wait(RETRY_DELAY_MS);
        return read();
      }
    }, () => navigator.onLine);
  } catch (error) {
    if (error instanceof ServerFailure) return error.response;
    if (error instanceof ServiceUnavailableError) throw new ApiError(SERVER_ERROR, 503);
    throw error;
  }
}
