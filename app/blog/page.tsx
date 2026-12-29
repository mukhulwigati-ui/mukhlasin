import Link from "next/link";
import {getPublicNews} from "@/lib/public-content";
import {publicMetadata} from "@/lib/public-seo";

export const dynamic = "force-dynamic";
export const metadata = publicMetadata("/blog", "Blog & Berita", "Baca kabar kegiatan, artikel dan informasi Yayasan Darul Mukhlasin Kroya, Cilacap.");

export default async function BlogPage() {
  const news = await getPublicNews();
  return <main className="min-h-screen bg-gray-50 pt-6 pb-24"><div className="w-full max-w-md mx-auto px-3 space-y-4">
    <h1 className="text-xl font-extrabold text-slate-900">Blog & Berita Yayasan Darul Mukhlasin</h1>
    {news.length === 0 ? <p className="text-slate-500 py-10">Belum ada artikel blog yang diterbitkan. Lihat <Link className="underline" href="/program">program kebaikan</Link> atau <Link className="underline" href="/tentang-kami">profil yayasan</Link>.</p> :
    <ul className="space-y-3">{news.map(post => <li key={post.id}><Link href={"/blog/"+encodeURIComponent(post.slug)} className="flex gap-3 items-center bg-white rounded-xl p-3 border border-slate-200">
      <img src={post.image || "/images/og-home.jpg"} alt={post.title} loading="lazy" className="w-28 aspect-video object-cover rounded-lg" />
      <div><h2 className="font-bold text-sm">{post.title}</h2>{post.publishedAt && <time dateTime={post.publishedAt} className="text-xs text-slate-500">{new Date(post.publishedAt).toLocaleDateString("id-ID",{dateStyle:"long",timeZone:"Asia/Jakarta"})}</time>}</div>
    </Link></li>)}</ul>}
  </div></main>;
}
