import Link from "next/link";
import type { Metadata } from "next";
import Campaign from "@/components/Campaign";
import { publicClient, PROGRAM_FILTER, type PublicDocument } from "@/lib/public-content";
import { documentSlug, publicMetadata } from "@/lib/public-seo";

export const dynamic = "force-dynamic";
type Props = {searchParams: Promise<{section?: string; cat?: string}>};
const sectionLabels: Record<string, string> = {mendesak:"Program Mendesak", unggulan:"Program Unggulan", pilihan:"Program Pilihan"};
export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
  const params = await searchParams;
  return publicMetadata("/program", "Program Kebaikan", "Lihat program sosial, sedekah dan infak Yayasan Darul Mukhlasin Kroya.", {noindex:Boolean(params.section || params.cat)});
}

export default async function ProgramPage({searchParams}: Props) {
  const {section, cat} = await searchParams;
  const all = await publicClient.fetch<PublicDocument[]>(`*[${PROGRAM_FILTER}] | order(order asc,_createdAt desc) {
    "id":_id,title,"slug":slug.current,"image":coalesce(mainImage.asset->url,image.asset->url,banner.asset->url), "category":coalesce(category->title,category),sectionType,
    "collectedRaw":coalesce(collectedAmount,collectedRaw,collected,0),"targetRaw":targetAmount,daysLeft,"donorsCount":coalesce(donorsCount,count(donors),0)
  }`, {}, {cache:"no-store"});
  const sectionKey = typeof section === "string" && sectionLabels[section] ? section : "";
  const categoryKey = typeof cat === "string" ? cat.toLowerCase().slice(0,80).replace(/infaq/g,"infak").replace(/-/g," ") : "";
  const programs = (Array.isArray(all)?all:[]).filter(p => documentSlug(p.slug) && p.title && (!sectionKey || p.sectionType===sectionKey) && (!categoryKey || `${p.category || ""} ${p.title}`.toLowerCase().replace(/infaq/g,"infak").includes(categoryKey))).map(p => ({...p,image:p.image || "/images/og-home.jpg"}));
  return <main className="min-h-screen bg-stone-50 pt-6 pb-24"><div className="w-full max-w-md mx-auto px-3 space-y-4">
    <header className="bg-white p-5 border border-stone-200 text-left"><h1 className="text-xl font-extrabold">{sectionLabels[sectionKey] || "Semua Program Kebaikan"}</h1><p className="text-sm mt-2">Program sosial Yayasan Darul Mukhlasin Kroya.</p>
    {(sectionKey || categoryKey) && <Link className="underline text-emerald-800" href="/program">Lihat semua program</Link>}</header>
    {programs.length > 0 ? <Campaign initialData={programs}/> : <p className="bg-white rounded-lg p-4 text-slate-600">Belum ada program aktif dalam kategori ini. <Link href="/program" className="underline">Lihat semua program</Link>.</p>}
  </div></main>;
}
