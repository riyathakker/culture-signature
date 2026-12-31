import { SITE_URL } from "@/constants/constants";
import type { Metadata } from "next";
import { getProductById, getRelatedProducts } from "@/lib/catalog";
import { resolveVariant } from "@/lib/colorVariant";
import { ProductPageClient } from "./ProductPageClient";

import { translate } from "@/lib/translate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return { title: translate("seo.productNotFound") };
  }

  const title = product.name; // root layout adds " | Culture Signature"
  const description =
    product.description?.slice(0, 160) ||
    `Shop ${product.name} from Culture Signature - handcrafted Indian jewellery.`;
  const url = `${SITE_URL}/product/${product.id}`;
  const images = product.images?.length ? product.images : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  const related = product?.categoryId
    ? await getRelatedProducts(product.categoryId, product.id)
    : [];

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description || undefined,
        image: product.images,
        sku: product.id,
        brand: { "@type": "Brand", name: translate("common.brandName") },
        category: product.category?.name,
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/product/${product.id}`,
          priceCurrency: "INR",
          price: resolveVariant(product).price,
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductPageClient initialProduct={product} initialRelated={related} />
    </>
  );
}
