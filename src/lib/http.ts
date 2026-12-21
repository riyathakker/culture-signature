import { NETWORK_ERROR } from "@/constants/constants";
import { ApiError } from "@/lib/errors";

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
