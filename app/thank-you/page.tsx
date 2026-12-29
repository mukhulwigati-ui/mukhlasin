import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {title:"Status Donasi",robots:{index:false,follow:false,googleBot:{index:false,follow:false}}};

export default function ThankYouPage() {
  return <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4"><div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-center">
    <h1 className="text-xl font-bold">Terima kasih atas kepedulian Anda</h1>
    <p>Halaman ini tidak membuktikan pembayaran berhasil. Periksa status pembayaran melalui metode yang digunakan atau riwayat donasi Anda. Jika status tidak jelas, hubungi tim yayasan.</p>
    <div className="flex gap-4 justify-center"><Link className="underline" href="/donasi-saya">Riwayat donasi</Link><Link className="underline" href="/kontak">Hubungi kami</Link></div>
    <Link className="block bg-emerald-900 text-white rounded-lg p-3" href="/">Kembali ke beranda</Link>
  </div></main>;
}
