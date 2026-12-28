import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPublished, publicClient, NEWS_FILTER } from "@/lib/public-content";
import { publicMetadata, plainExcerpt, socialImage, SITE_URL, validLastModified } from "@/lib/public-seo";
import BlogDetailClient from "@/components/BlogDetailClient";

interface Props { params: Promise<{slug: string}> }
export const dynamic = "force-dynamic";

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const item = await findPublished("news", (await params).slug);
  if (!item) notFound();
  const description = plainExcerpt(item.excerpt) || plainExcerpt(item.content) || `Kabar ${item.title} dari Yayasan Darul Mukhlasin Kroya.`;
  return publicMetadata("/blog/" + encodeURIComponent(item.slug), item.title, description, {article:true, image:socialImage(item.image), publishedAt:validLastModified(item.publishedAt)?.toISOString()});
}

export default async function BlogPage({params}: Props) {
  const item = await findPublished("news", (await params).slug);
  if (!item) notFound();
  const data = await publicClient.fetch(`{
    "article": *[${NEWS_FILTER} && slug.current == $slug][0] {
      "id":_id, title, "slug":slug.current, "imageUrl":coalesce(image.asset->url, mainImage.asset->url), "caption":image.caption, "alt":image.alt, publishedAt, category,
      content[]{...,asset->{...,url},markDefs[]{...,_type=="reference"=>{"slug":@->slug.current}}}
    },
    "allNews": *[${NEWS_FILTER}] | order(publishedAt desc)[0...6] {"id":_id,title,"slug":slug.current,"imageUrl":image.asset->url,publishedAt,category},
    "sidebarCampaigns": []
  }`, {slug:item.slug}, {cache:"no-store"});
  if (!data?.article) notFound();
  const date = validLastModified(item.publishedAt)?.toISOString();
  const ld = {"@context":"https://schema.org","@type":"Article","headline":item.title,"description":plainExcerpt(item.excerpt) || plainExcerpt(item.content),"mainEntityOfPage":SITE_URL+"/blog/"+encodeURIComponent(item.slug),"image":socialImage(item.image),"publisher":{"@type":"Organization","name":"Yayasan Darul Mukhlasin Kroya","url":SITE_URL}, ...(date ? {datePublished:date} : {}), ...(validLastModified(item._updatedAt) ? {dateModified:validLastModified(item._updatedAt)?.toISOString()} : {})};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld).replace(/</g,"\\u003c")}}/><BlogDetailClient slug={item.slug} initialData={data} /></>;
}
