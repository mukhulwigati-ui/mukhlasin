import { cache } from "react";
import { clientPublik } from "./sanity";
import { documentSlug } from "./public-seo";

// The public CMS client never receives a write token. Use published documents only.
export const publicClient = clientPublik.withConfig({ useCdn: false, perspective: "published" });

export type PublicDocument = { id: string; slug: string; title: string; image?: string; description?: unknown; excerpt?: unknown; shortDescription?: unknown; content?: unknown; publishedAt?: string; _updatedAt?: string; category?: string; sectionType?: string; collectedRaw?: number; targetRaw?: number; daysLeft?: number; donorsCount?: number };

export const PROGRAM_FILTER = '_type in ["program", "campaign"] && active != false && defined(slug.current)';
export const NEWS_FILTER = '_type == "news" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())';

const projection = '{ "id": _id, "slug": slug.current, title, "image": coalesce(image.asset->url, mainImage.asset->url, thumbnail.asset->url, banner.asset->url), _updatedAt, publishedAt, description, excerpt, shortDescription, content, "category": coalesce(category->title, category), sectionType }';

export const findPublished = cache(async (kind: "program" | "news", slug: string): Promise<PublicDocument | null> => {
  if (!documentSlug(slug)) return null;
  const filter = kind === "program" ? PROGRAM_FILTER : NEWS_FILTER;
  const item = await publicClient.fetch<PublicDocument | null>(`*[${filter} && lower(slug.current) == lower($slug)][0]${projection}`, { slug }, {cache: "no-store"});
  return item && documentSlug(item.slug) && item.title ? item : null;
});

export async function getPublicIndex(): Promise<{ programs: PublicDocument[]; news: PublicDocument[] }> {
  const result = await publicClient.fetch<{programs: PublicDocument[]; news: PublicDocument[]}>(`{
    "programs": *[${PROGRAM_FILTER}] | order(_createdAt desc) {"id": _id, "slug": slug.current, title, _updatedAt},
    "news": *[${NEWS_FILTER}] | order(publishedAt desc) {"id": _id, "slug": slug.current, title, publishedAt, _updatedAt}
  }`, {}, {cache: "no-store"});
  const valid = (items: PublicDocument[]) => Array.isArray(items) ? items.filter(i => documentSlug(i.slug) && i.title) : [];
  return {programs: valid(result?.programs), news: valid(result?.news)};
}

export async function getPublicNews(): Promise<PublicDocument[]> {
  const result = await publicClient.fetch<PublicDocument[]>(`*[${NEWS_FILTER}] | order(publishedAt desc)[0...100] {"id": _id, "slug": slug.current, title, "image": coalesce(image.asset->url, mainImage.asset->url, banner.asset->url), publishedAt}`, {}, {cache: "no-store"});
  return Array.isArray(result) ? result.filter(i => documentSlug(i.slug) && i.title) : [];
}
