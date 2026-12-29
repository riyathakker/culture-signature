import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userId?: string }) {
  try {
    const userId = req.userId;
    if (!userId) {
      return NextResponse.json({ message: translate("api.unauthorized") }, { status: 401 });
    }

    // Use a transaction to mark everything as deleted
    await prisma.$transaction([
      // 1. Mark User as deleted
      prisma.user.update({
        where: { id: userId },
        data: { isDeleted: true },
      }),
      // 2. Mark Addresses as deleted
      prisma.address.updateMany({
        where: { userId },
        data: { isDeleted: true },
      }),
      // 3. Mark Orders as deleted
      prisma.order.updateMany({
        where: { userId },
        data: { isDeleted: true },
      }),
      // 4. Mark Reviews as deleted
      prisma.review.updateMany({
        where: { userId },
        data: { isDeleted: true },
      }),
      // 5. Optionally delete wishlist items permanently as they aren't critical history
      prisma.wishlistItem.deleteMany({
        where: { userId },
      }),
    ]);

    return NextResponse.json({ message: translate("api.accountDeletedSuccessfully") });
  } catch (error: any) {
    console.error("Delete account error:", error);
    return NextResponse.json({ message: error.message || translate("api.internalServerError") }, { status: 500 });
  }
}
