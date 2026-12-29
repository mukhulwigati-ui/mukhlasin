// app/page.tsx

import React from 'react';
import Link from 'next/link';
import { SITE_URL as CANONICAL_SITE } from '@/lib/public-seo';
import type { Metadata } from 'next';
import { createClient } from '@sanity/client';

import Hero, { HeroBanner } from '@/components/Hero';
import TotalAccumulationWidget from '@/components/TotalAccumulationWidget';
import Campaign from '@/components/Campaign';
import News from '@/components/News';
import Footer from '@/components/Footer';

// ============================================================================
// WEBSITE CONFIG
// ============================================================================

const SITE_URL = 'https://www.mukhlasin.or.id';

const SITE_NAME = 'mukhlasin.or.id';

const HOME_TITLE =
  'mukhlasin.or.id | Yayasan Darul Mukhlasin Kroya';

const HOME_DESCRIPTION =
  'Kenali program kebaikan, kegiatan dan layanan Yayasan Darul Mukhlasin Kroya, Cilacap.';

// ============================================================================
// HOMEPAGE OPEN GRAPH IMAGE
//
// File:
// public/images/og-home.jpg
//
// Format:
// JPEG
//
// Ukuran:
// 1200 x 630
//
// Dibuat khusus lebih ringan agar mudah dibaca crawler WhatsApp / Meta.
// ============================================================================

const HOME_OG_IMAGE =
  `${SITE_URL}/images/og-home.jpg`;

// ============================================================================
// HOMEPAGE METADATA
// ============================================================================

export const metadata: Metadata = {
  // --------------------------------------------------------------------------
  // METADATA BASE
  // --------------------------------------------------------------------------

  metadataBase: new URL(SITE_URL),
  robots: {index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large"}},

  // --------------------------------------------------------------------------
  // TITLE
  // --------------------------------------------------------------------------

  title: { absolute: HOME_TITLE },

  // --------------------------------------------------------------------------
  // DESCRIPTION
  // --------------------------------------------------------------------------

  description:
    'Informasi yayasan, program kebaikan, kalkulator zakat dan kabar Yayasan Darul Mukhlasin Kroya, Cilacap.',

  // --------------------------------------------------------------------------
  // CANONICAL
  // --------------------------------------------------------------------------

  alternates: {
    canonical: CANONICAL_SITE + "/",
  },

  // --------------------------------------------------------------------------
  // OPEN GRAPH
  //
  // Digunakan oleh:
  // WhatsApp
  // Facebook
  // Telegram
  // LinkedIn
  // dan crawler sosial lainnya.
  // --------------------------------------------------------------------------

  openGraph: {
    title: HOME_TITLE,

    description: HOME_DESCRIPTION,

    url: SITE_URL,

    siteName: SITE_NAME,

    locale: 'id_ID',

    type: 'website',

    images: [
      {
        url: HOME_OG_IMAGE,

        secureUrl: HOME_OG_IMAGE,

        width: 1200,

        height: 630,

        type: 'image/jpeg',

        alt:
          'mukhlasin.or.id - Yayasan Darul Mukhlasin Kroya',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // TWITTER / X
  // --------------------------------------------------------------------------

  twitter: {
    card: 'summary_large_image',

    title: HOME_TITLE,

    description: HOME_DESCRIPTION,

    images: [
      {
        url: HOME_OG_IMAGE,

        width: 1200,

        height: 630,

        alt:
          'mukhlasin.or.id - Yayasan Darul Mukhlasin Kroya',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // META TAMBAHAN UNTUK CRAWLER SOSIAL
  //
  // Sengaja menggunakan pola yang sama seperti campaign yang sudah
  // berhasil menampilkan preview gambar di WhatsApp.
  //
  // Ini menghasilkan tambahan:
  //
  // <meta name="og:image" ...>
  // <meta name="og:image:secure_url" ...>
  //
  // Sedangkan openGraph.images menghasilkan:
  //
  // <meta property="og:image" ...>
  // <meta property="og:image:secure_url" ...>
  // <meta property="og:image:type" content="image/jpeg">
  // <meta property="og:image:width" content="1200">
  // <meta property="og:image:height" content="630">
  // --------------------------------------------------------------------------

  other: {
    'og:image': HOME_OG_IMAGE,

    'og:image:secure_url': HOME_OG_IMAGE,
  },
};

// ============================================================================
// SANITY CONFIG
// ============================================================================

const projectId =
  process.env.NEXT_SANITY_PROJECT_ID ||
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  'a45erd4y';

const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  process.env.NEXT_SANITY_DATASET ||
  process.env.NEXT_DATASET ||
  'production';

// ============================================================================
// SANITY SERVER CLIENT
// ============================================================================

const serverClient = createClient({
  projectId,

  dataset,

  useCdn: true,

  apiVersion: '2024-01-01',
});

// ============================================================================
// DYNAMIC RENDERING
// ============================================================================

export const dynamic = 'force-dynamic';

export const revalidate = 0;

// ============================================================================
// HOMEPAGE
// ============================================================================

export default async function HomePage() {
  let heroBanners: HeroBanner[] = [];

  let mendesakPrograms: any[] = [];

  let unggulanPrograms: any[] = [];

  let pilihanPrograms: any[] = [];

  try {
    // ========================================================================
    // QUERY HOMEPAGE
    // ========================================================================

    const query = `{
      "heroBanners": *[
        _type in ["heroBanner", "banner", "hero"]
      ] | order(_createdAt desc)[0...5] {
        "id": _id,

        "title": coalesce(
          title,
          name,
          "Program Kebaikan"
        ),

        "imageUrl": coalesce(
          image.asset->url,
          banner.asset->url,
          mainImage.asset->url
        ),

        "linkUrl": coalesce(
          link,
          slug.current
        )
      },

      "mendesak": *[
        _type in ["program", "campaign", "donasi"] && active != false && defined(slug.current) &&
        sectionType == "mendesak"
      ] | order(_createdAt desc)[0...4] {
        "id": _id,

        "title": coalesce(
          title,
          name,
          "Program Donasi"
        ),

        "slug": coalesce(
          slug.current
        ),

        "image": coalesce(
          image.asset->url,
          mainImage.asset->url,
          thumbnail.asset->url,
          banner.asset->url
        ),

        "collectedAmount": coalesce(
          collectedAmount,
          collectedRaw,
          0
        ),

        "targetAmount": coalesce(
          targetAmount,
          50000000
        ),

        "daysLeft": coalesce(
          daysLeft,
          30
        ),

        "donorsCount": coalesce(donorsCount, count(donors), 0)
      },

      "unggulan": *[
        _type in ["program", "campaign", "donasi"] && active != false && defined(slug.current) &&
        sectionType == "unggulan"
      ] | order(_createdAt desc)[0...4] {
        "id": _id,

        "title": coalesce(
          title,
          name,
          "Program Donasi"
        ),

        "slug": coalesce(
          slug.current
        ),

        "image": coalesce(
          image.asset->url,
          mainImage.asset->url,
          thumbnail.asset->url,
          banner.asset->url
        ),

        "collectedAmount": coalesce(
          collectedAmount,
          collectedRaw,
          0
        ),

        "targetAmount": coalesce(
          targetAmount,
          50000000
        ),

        "daysLeft": coalesce(
          daysLeft,
          30
        ),

        "donorsCount": coalesce(donorsCount, count(donors), 0)
      },

      "pilihan": *[
        _type in ["program", "campaign", "donasi"] && active != false && defined(slug.current) &&
        sectionType == "pilihan"
      ] | order(_createdAt desc)[0...6] {
        "id": _id,

        "title": coalesce(
          title,
          name,
          "Program Donasi"
        ),

        "slug": coalesce(
          slug.current
        ),

        "image": coalesce(
          image.asset->url,
          mainImage.asset->url,
          thumbnail.asset->url,
          banner.asset->url
        ),

        "collectedAmount": coalesce(
          collectedAmount,
          collectedRaw,
          0
        ),

        "targetAmount": coalesce(
          targetAmount,
          50000000
        ),

        "daysLeft": coalesce(
          daysLeft,
          30
        ),

        "donorsCount": coalesce(donorsCount, count(donors), 0)
      }
    }`;

    // ========================================================================
    // FETCH SANITY
    // ========================================================================

    const data = await serverClient.fetch(query);

    // ========================================================================
    // HERO BANNERS
    // ========================================================================

    if (
      data?.heroBanners &&
      Array.isArray(data.heroBanners)
    ) {
      heroBanners = data.heroBanners.map(
        (item: any) => ({
          _id:
            item.id ||
            Math.random().toString(),

          title:
            item.title,

          imageUrl:
            item.imageUrl ||
            '/images/banner.png',

          linkUrl: typeof item.linkUrl === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(item.linkUrl)
            ? `/campaign/${item.linkUrl}`
            : "/program",
        })
      );
    }

    // ========================================================================
    // DEFAULT HERO
    // ========================================================================

    if (heroBanners.length === 0) {
      heroBanners = [
        {
          _id:
            'default-banner',

          title:
            'Mari Salurkan Kebaikan Bersama mukhlasin.or.id',

          imageUrl:
            '/images/banner.png',
        },
      ];
    }

    // ========================================================================
    // CAMPAIGN DATA
    // ========================================================================

    mendesakPrograms =
      data?.mendesak || [];

    unggulanPrograms =
      data?.unggulan || [];

    pilihanPrograms =
      data?.pilihan || [];
  } catch (err) {
    console.error(
      '🔥 Gagal mengambil data homepage dari Sanity:',
      err
    );
  }

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-start w-full overflow-x-hidden pb-24">
      <div className="w-full max-w-md mx-auto px-3 py-4 space-y-4">

        <section className="bg-white border border-gray-200 rounded-xl p-4 text-left">
          <h1 className="font-extrabold text-xl text-slate-900">Yayasan Darul Mukhlasin Kroya, Cilacap</h1>
          <p className="text-sm text-slate-600 mt-2">Informasi program sedekah, infak dan kegiatan sosial yayasan, serta panduan menghitung zakat.</p>
          <div className="flex flex-wrap gap-3 mt-3 text-sm font-semibold text-emerald-800">
            <Link href="/program">Program kebaikan</Link><Link href="/tentang-kami">Tentang yayasan</Link><Link href="/kalkulator">Kalkulator zakat</Link><Link href="/blog">Kabar yayasan</Link>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":CANONICAL_SITE+"/#organization","name":"Yayasan Darul Mukhlasin Kroya","url":CANONICAL_SITE+"/","logo":CANONICAL_SITE+"/images/logo.png"},{"@type":"WebSite","name":"Mukhlasin","url":CANONICAL_SITE+"/","publisher":{"@id":CANONICAL_SITE+"/#organization"},"inLanguage":"id"}]}).replace(/</g, "\\u003c")}} />
        {/* ==================================================================
            HERO
        ================================================================== */}

        <Hero
          initialBanners={heroBanners}
        />

        {/* ==================================================================
            TOTAL AKUMULASI DONASI
        ================================================================== */}

        <TotalAccumulationWidget />

        {/* ==================================================================
            CAMPAIGN
        ================================================================== */}

        <Campaign
          mendesak={mendesakPrograms}
          unggulan={unggulanPrograms}
          pilihan={pilihanPrograms}
        />

        {/* ==================================================================
            NEWS
        ================================================================== */}

        <News />

        {/* ==================================================================
            FOOTER
        ================================================================== */}

        <Footer />

      </div>
    </main>
  );
}