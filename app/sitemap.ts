import type { MetadataRoute } from "next";
import { getPublicIndex } from "@/lib/public-content";
import { PUBLIC_PAGES, SITE_URL, validLastModified } from "@/lib/public-seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = PUBLIC_PAGES.map(path => ({url: SITE_URL + path}));
  // Do not silently turn a transient CMS outage into a sitemap that drops all content.
  const {programs, news} = await getPublicIndex();
  for (const [group, prefix] of [[programs, "/campaign/"], [news, "/blog/"]] as const) {
    for (const item of group) {
      const lastModified = validLastModified(item._updatedAt) || validLastModified(item.publishedAt);
      urls.push({url: SITE_URL + prefix + encodeURIComponent(item.slug), ...(lastModified ? { lastModified } : {})});
    }
  }
  return [...new Map(urls.map(entry => [entry.url, entry])).values()];
}
