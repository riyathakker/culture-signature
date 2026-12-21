import { SITE_URL } from "@/constants/constants";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/api", "/bag", "/wishlist"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
