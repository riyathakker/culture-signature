import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string }) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: translate("api.productIdRequired") }, { status: 400 });
  }

  try {
    const reviews = await prisma.review.findMany({
      where: { productId, isDeleted: false },
      include: {
        user: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(reviews);
  } catch {
    return NextResponse.json({ error: translate("api.failedToFetchReviews") }, { status: 500 });
  }
}
