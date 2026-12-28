import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPublished } from "@/lib/public-content";
import { publicMetadata, plainExcerpt, socialImage } from "@/lib/public-seo";
import CampaignDetailClient from "@/components/CampaignDetailClient";

type Props = {params: Promise<{slug: string}>; searchParams: Promise<{ref?: string}>};
export const dynamic = "force-dynamic";

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const item = await findPublished("program", slug);
  if (!item) notFound();
  const description = plainExcerpt(item.excerpt) || plainExcerpt(item.shortDescription) || plainExcerpt(item.description) || `Informasi program ${item.title} dari Yayasan Darul Mukhlasin Kroya.`;
  return publicMetadata("/campaign/" + encodeURIComponent(item.slug), item.title, description, {image: socialImage(item.image)});
}

export default async function CampaignPage({params, searchParams}: Props) {
  const {slug} = await params;
  const {ref} = await searchParams;
  const item = await findPublished("program", slug);
  if (!item) notFound();
  return <CampaignDetailClient slug={item.slug} referral={typeof ref === "string" ? ref : null} initialTitle={item.title} initialDescription={plainExcerpt(item.excerpt) || plainExcerpt(item.shortDescription) || plainExcerpt(item.description)} />;
}
