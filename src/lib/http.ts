import { request } from "@/lib/request";

/** Sends JSON without throwing on HTTP errors. */
export async function postJson<T = any>(url: string, body: unknown) {
  const res = await request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}
