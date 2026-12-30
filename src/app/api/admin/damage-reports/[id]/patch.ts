import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { deleteUploads } from "@/lib/damageUpload";
import { translate } from "@/lib/translate";

const STATUSES = ["OPEN", "APPROVED", "REJECTED"] as const;

export default async function handler(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user as { role?: string }).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { id } = await context.params;
  const { status } = await req.json();
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: translate("api.statusIsRequired") }, { status: 400 });
  }

  try {
    const report = await prisma.damageReport.update({
      where: { id },
      data: { status },
    });
    if (status === "OPEN" || report.images.length === 0) return NextResponse.json(report);

    // Photos are only needed for the review. Any that fail to delete stay listed and are can be retried by the admin.
    const images = await deleteUploads(report.images);
    return NextResponse.json(await prisma.damageReport.update({ where: { id }, data: { images } }));
  } catch {
    return NextResponse.json({ error: translate("api.damageFailed") }, { status: 404 });
  }
}
