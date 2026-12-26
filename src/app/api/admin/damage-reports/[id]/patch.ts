import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { translate } from "@/lib/translate";

const STATUSES = ["OPEN", "APPROVED", "REJECTED"] as const;

export default async function handler(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user as { role?: string }).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { id } = await context.params;
  const { status, adminNote } = await req.json();
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: translate("api.statusIsRequired") }, { status: 400 });
  }

  try {
    const report = await prisma.damageReport.update({
      where: { id },
      data: { status, adminNote: typeof adminNote === "string" ? adminNote.trim().slice(0, 500) || null : undefined },
    });
    return NextResponse.json(report);
  } catch {
    return NextResponse.json({ error: translate("api.damageFailed") }, { status: 404 });
  }
}
