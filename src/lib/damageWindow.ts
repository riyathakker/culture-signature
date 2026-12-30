import { DAMAGE_REPORT_WINDOW_HOURS } from "@/constants/constants";

export function getDamageDeadline(deliveredAt?: string | Date | null): Date | null {
  if (!deliveredAt) return null;
  return new Date(new Date(deliveredAt).getTime() + DAMAGE_REPORT_WINDOW_HOURS * 60 * 60 * 1000);
}

export function isDamageWindowOpen(deliveredAt?: string | Date | null): boolean {
  const deadline = getDamageDeadline(deliveredAt);
  return !!deadline && Date.now() <= deadline.getTime();
}
