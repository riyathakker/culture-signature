import { SITE_URL } from "@/constants/constants";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/account", "/api", "/bag", "/wishlist"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // The white, transparent logo shows as black and white in search results.
      { userAgent: "Googlebot-Image", allow: "/", disallow: [...disallow, "/*Logo_new"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
