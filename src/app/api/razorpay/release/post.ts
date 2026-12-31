import { NextResponse, type NextRequest } from "next/server";
import { releaseStockHold } from "@/lib/paidOrder";
import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest) {
  const { razorpay_order_id } = await req.json().catch(() => ({}));
  if (!razorpay_order_id || typeof razorpay_order_id !== "string") {
    return NextResponse.json({ error: translate("api.missingOrderInformation") }, { status: 400 });
  }
  await releaseStockHold(razorpay_order_id);
  return NextResponse.json({ ok: true });
}
