import { SITE_URL, STOCK_NOTIFY_BATCH_SIZE } from "@/constants/constants";
import prisma from "@/lib/prisma";
import { sendBackInStock } from "@/lib/email";
import { pushBackInStock } from "@/lib/push";

/** Tells everyone waiting for this product. Each person is told only once. */
export async function notifyBackInStock(productId: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, price: true, discount: true, stock: true, images: true, isDeleted: true },
    });
    if (!product || product.isDeleted || product.stock <= 0) return;

    await pushBackInStock(product);

    const waiting = await prisma.stockNotification.findMany({
      where: { productId, notifiedAt: null },
      select: { id: true, email: true },
    });
    if (waiting.length === 0) return;

    const productUrl = `${SITE_URL}/product/${product.id}`;
    const price = product.price - (product.discount || 0);

    for (let i = 0; i < waiting.length; i += STOCK_NOTIFY_BATCH_SIZE) {
      await Promise.all(
        waiting.slice(i, i + STOCK_NOTIFY_BATCH_SIZE).map(async (n) => {
          const claimed = await prisma.stockNotification.updateMany({
            where: { id: n.id, notifiedAt: null },
            data: { notifiedAt: new Date() },
          });
          if (claimed.count === 0) return; // someone else already handled it

          const sent = await sendBackInStock({
            to: n.email,
            productName: product.name,
            productUrl,
            imageUrl: product.images?.[0],
            price,
          });
          if (!sent) {
            await prisma.stockNotification.updateMany({ where: { id: n.id }, data: { notifiedAt: null } });
          }
        })
      );
    }
  } catch (error) {
    console.error("[STOCK_NOTIFY]", error);
  }
}
