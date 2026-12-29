import type { MetadataRoute } from "next";
import { PRIVATE_ROUTES, SITE_URL } from "@/lib/public-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {userAgent: "*", allow: "/", disallow: ["/api", ...PRIVATE_ROUTES.filter(path => path !== "/login")]},
    sitemap: SITE_URL + "/sitemap.xml",
  };
}
