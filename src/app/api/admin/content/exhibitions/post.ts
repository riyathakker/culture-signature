import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { reverseGeocodeCity } from "@/lib/geocode";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }
  try {
    const body = await req.json();
    const city = await reverseGeocodeCity(body.location);
    const exhibition = await prisma.exhibition.create({ data: { ...body, city } });
    return NextResponse.json(exhibition);
  } catch (e) {
    console.error("[EXHIBITION_POST]", e);
    return NextResponse.json({ error: (e as Error)?.message || "Internal server error" }, { status: 500 });
  }
}
