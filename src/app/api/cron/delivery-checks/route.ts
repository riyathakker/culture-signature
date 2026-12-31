import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cronAuth";
import { sendDueDeliveryChecks } from "@/lib/deliveryCheck";
import { translate } from "@/lib/translate";

export const maxDuration = 60;

export async function GET(req: Request) {
  if (!isCronAuthorized(req)) return new Response("Unauthorized", { status: 401 });

  try {
    return NextResponse.json({ success: true, ...(await sendDueDeliveryChecks()) });
  } catch (error) {
    console.error("[CRON_DELIVERY_CHECKS]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}
