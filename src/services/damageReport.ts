import { api } from "./api";
import { UPLOAD_TIMEOUT_MS } from "@/constants/constants";
import { request } from "@/lib/request";
import { translate } from "@/lib/translate";
import { AdminDamageReport, DamageReportStatus, DamageReportSummary, DamageUploadTicket } from "@/types";

export interface DamageReportInput {
  orderId: string;
  productId: string;
  description: string;
  photos: File[];
}

export class DamageReportService {
  static async getMine(): Promise<DamageReportSummary[]> {
    return api<DamageReportSummary[]>({ method: "GET", endpoint: "/damage-reports" });
  }

  static async submit({ orderId, productId, description, photos }: DamageReportInput): Promise<{ id: string }> {
    const tickets = await api<DamageUploadTicket[]>({
      method: "POST",
      endpoint: "/damage-reports/uploads",
      body: { orderId, productId, count: photos.length },
    });
    await Promise.all(tickets.map((ticket, i) => this.uploadPhoto(ticket, photos[i])));
    return api<{ id: string }>({
      method: "POST",
      endpoint: "/damage-reports",
      body: { orderId, productId, description, photoIds: tickets.map((ticket) => ticket.publicId) },
    });
  }

  private static async uploadPhoto({ url, fields }: DamageUploadTicket, photo: File): Promise<void> {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.append(key, value));
    body.append("file", photo);
    const res = await request(url, { method: "POST", body, timeoutMs: UPLOAD_TIMEOUT_MS }).catch(() => null);
    if (!res?.ok) throw new Error(translate("api.damageUploadFailed"));
  }

  static async getAll(): Promise<AdminDamageReport[]> {
    return api<AdminDamageReport[]>({ method: "GET", endpoint: "/admin/damage-reports" });
  }

  static async update(
    id: string,
    data: { status: DamageReportStatus }
  ): Promise<Pick<AdminDamageReport, "status" | "images">> {
    return api<Pick<AdminDamageReport, "status" | "images">>({
      method: "PATCH",
      endpoint: `/admin/damage-reports/${id}`,
      body: data,
    });
  }
}
