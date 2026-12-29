import type { Metadata } from "next";

export const SITE_URL = "https://www.mukhlasin.or.id";
export const SITE_NAME = "Yayasan Darul Mukhlasin Kroya";
export const FALLBACK_IMAGE = SITE_URL + "/images/og-home.jpg";
export const PUBLIC_PAGES = ["/", "/program", "/blog", "/kalkulator", "/tentang-kami", "/kontak", "/faq", "/bantuan", "/peta-situs", "/kebijakan-privasi", "/syarat-ketentuan", "/refund-policy"];

export const PRIVATE_ROUTES = ["/login", "/akun", "/donasi-saya", "/favorit", "/pengaturan", "/notifikasi", "/kuitansi", "/referral", "/fundraiser/stats", "/studio", "/auth", "/pay-qris", "/donation", "/thank-you", "/checkout"];

export function publicMetadata(path: string, title: string, description: string, options: { image?: string; article?: boolean; publishedAt?: string; noindex?: boolean } = {}): Metadata {
  const url = SITE_URL + path;
  const image = options.image || FALLBACK_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, locale: "id_ID", type: options.article ? "article" : "website", images: [{ url: image, alt: title }], ...(options.article && options.publishedAt ? { publishedTime: options.publishedAt } : {}) },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    other: { "og:image": image, "og:image:secure_url": image },
    robots: { index: !options.noindex, follow: true, googleBot: { index: !options.noindex, follow: true, "max-image-preview": "large" } },
  };
}

export function documentSlug(value: unknown): string | null {
  return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(value) ? value : null;
}

export function plainExcerpt(value: unknown): string {
  const text = typeof value === "string" ? value.replace(/<[^>]*>/g, " ") : Array.isArray(value) ? value.map(b => b?._type === "block" && Array.isArray(b.children) ? b.children.map((c: {text?: unknown}) => typeof c.text === "string" ? c.text : "").join("") : "").join(" ") : "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 170 ? clean.slice(0, 167).trimEnd() + "…" : clean;
}

export function socialImage(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return FALLBACK_IMAGE;
  try {
    const url = new URL(value, SITE_URL);
    if (url.protocol !== "https:") return FALLBACK_IMAGE;
    if (url.hostname === "cdn.sanity.io" && url.pathname.startsWith("/images/")) {
      Object.entries({fm: "jpg", w: "1200", h: "630", fit: "crop", q: "85"}).forEach(([k,v]) => url.searchParams.set(k,v));
      return url.toString();
    }
    return url.origin === SITE_URL ? url.toString() : FALLBACK_IMAGE;
  } catch { return FALLBACK_IMAGE; }
}

export function validLastModified(value: unknown): Date | undefined {
  if (typeof value !== "string") return undefined;
  const date = new Date(value);
  return Number.isFinite(+date) && +date <= Date.now() ? date : undefined;
}
