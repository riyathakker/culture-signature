import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const userEmail = req.userEmail;

  if (!userEmail) {
    return NextResponse.json({ message: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, mobileNo } = body;

    const updatedUser = await prisma.user.update({
      where: { email: userEmail },
      data: {
        name,
        mobileNo,
      },
    });

    return NextResponse.json({
      message: translate("account.settings.messages.updateSuccess"),
      user: {
        name: updatedUser.name,
        mobileNo: updatedUser.mobileNo,
      },
    });
  } catch (error: any) {
    console.error("Profile Update Error:", error);
    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
