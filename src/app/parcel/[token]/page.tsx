import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { readParcelToken } from "@/lib/parcelToken";
import { translate } from "@/lib/translate";
import { ParcelCheck } from "@/components/account/ParcelCheck";

export const metadata: Metadata = {
  title: translate("parcel.title"),
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ParcelPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const orderId = readParcelToken(token);
  const order = orderId
    ? await prisma.order.findFirst({
        where: { id: orderId, isDeleted: false },
        select: {
          id: true,
          status: true,
          notReceivedAt: true,
          items: { select: { id: true, product: { select: { name: true, images: true } } } },
        },
      })
    : null;
  if (!order) notFound();

  return (
    <ParcelCheck
      orderId={order.id}
      token={token}
      status={order.status}
      notReceived={!!order.notReceivedAt}
      items={order.items.map(({ id, product }) => ({ id, name: product.name, image: product.images[0] }))}
    />
  );
}
