// components/Campaign.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { publicImageProps, restoreOriginalImage } from '@/lib/editorial-image';

interface CampaignItem {
  id: string;
  title: string;
  slug: string;
  image: string;
  category?: string;
  collectedAmount?: number;
  collectedRaw?: number;
  targetAmount?: number;
  targetRaw?: number;
  daysLeft?: number;
  donorsCount?: number;
}

interface CampaignProps {
  initialData?: CampaignItem[];
  mendesak?: CampaignItem[];
  unggulan?: CampaignItem[];
  pilihan?: CampaignItem[];
}

export default function Campaign({ initialData = [], mendesak = [], unggulan = [], pilihan = [] }: CampaignProps) {
  const getCollected = (item: CampaignItem) => Number(item.collectedAmount ?? item.collectedRaw ?? 0);

  const getDonorsCount = (item: CampaignItem) => item.donorsCount ?? 0;
  const displayed = initialData.length ? initialData : pilihan;

  return (
    <div className="space-y-6 w-full text-left">
      
      {/* ================= SECTION 1: PENGGALANGAN DANA MENDESAK ================= */}
      {mendesak.length > 0 && (
        <section className="bg-white p-4 sm:p-5 border border-gray-200/90 shadow-sm space-y-3.5 rounded-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">Penggalangan Dana Mendesak</h2>
            <Link href="/program?section=mendesak" className="text-xs font-bold text-emerald-800 hover:underline">
              Lihat Semua &gt;
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal">Pilih program yang berarti bagi Anda dan Mereka</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {mendesak.map((item) => {
              const collected = getCollected(item);
              const target = item.targetAmount || item.targetRaw || 50000000;
              const percentage = Math.min(Math.round((collected / target) * 100), 100);
              const donorCount = getDonorsCount(item);
              return (
                <Link key={item.id} href={`/campaign/${item.slug}`} className="group border border-gray-200/90 overflow-hidden p-3 bg-gray-50/60 space-y-2.5 block hover:shadow-md transition rounded-xl">
                  <div className="aspect-[16/10] bg-gray-200 overflow-hidden relative rounded-lg">
                    <img {...publicImageProps(item.image || "/images/og-home.jpg", "(min-width: 640px) 184px, calc(100vw - 104px)", [320, 480, 640])} loading="lazy" decoding="async" onError={(e) => restoreOriginalImage(e.currentTarget, item.image || "/images/og-home.jpg")} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    {item.daysLeft && (
                      <span className="absolute top-2 left-2 bg-emerald-800 text-white text-[10px] font-bold px-2 py-0.5 shadow rounded-md">
                        {item.daysLeft} hari lagi
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-800 transition-colors">{item.title}</h3>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-extrabold text-emerald-900">Rp {collected.toLocaleString('id-ID')}</span>
                      <span className="text-slate-500 font-medium">Donatur: <strong className="text-slate-800">{donorCount}</strong></span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 overflow-hidden rounded-full">
                      <div className="bg-[#e91e63] h-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= SECTION 2: PROGRAM UNGGULAN ================= */}
      {unggulan.length > 0 && (
        <section className="bg-white p-4 sm:p-5 border border-gray-200/90 shadow-sm space-y-3.5 rounded-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">Program Unggulan</h2>
            <Link href="/program?section=unggulan" className="text-xs font-bold text-emerald-800 hover:underline">
              Lihat Semua &gt;
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal">Pilih program yang berarti bagi Anda dan Mereka</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {unggulan.map((item) => {
              const collected = getCollected(item);
              const target = item.targetAmount || item.targetRaw || 50000000;
              const percentage = Math.min(Math.round((collected / target) * 100), 100);
              const donorCount = getDonorsCount(item);
              return (
                <Link key={item.id} href={`/campaign/${item.slug}`} className="group border border-gray-200/90 overflow-hidden p-3 bg-gray-50/60 space-y-2.5 block hover:shadow-md transition rounded-xl">
                  <div className="aspect-[16/10] bg-gray-200 overflow-hidden rounded-lg">
                    <img {...publicImageProps(item.image || "/images/og-home.jpg", "(min-width: 640px) 184px, calc(100vw - 104px)", [320, 480, 640])} loading="lazy" decoding="async" onError={(e) => restoreOriginalImage(e.currentTarget, item.image || "/images/og-home.jpg")} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-800 transition-colors">{item.title}</h3>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-extrabold text-emerald-900">Rp {collected.toLocaleString('id-ID')}</span>
                      <span className="text-slate-500 font-medium">Donatur: <strong className="text-slate-800">{donorCount}</strong></span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 overflow-hidden rounded-full">
                      <div className="bg-[#e91e63] h-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= SECTION 3: PROGRAM PILIHAN ================= */}
      {displayed.length > 0 && (
        <section className="bg-white p-4 sm:p-5 border border-gray-200/90 shadow-sm space-y-3.5 rounded-xl">
          <div className="flex justify-between items-center">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">{initialData.length ? "Daftar Program" : "Program Pilihan"}</h2>
            {!initialData.length && <Link href="/program?section=pilihan" className="text-xs font-bold text-emerald-800 hover:underline">
              Lihat Semua &gt;
            </Link>}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal">Pilih program yang berarti bagi Anda dan Mereka</p>

          <div className="space-y-3.5 pt-1">
            {displayed.map((item) => {
              const collected = getCollected(item);
              const donorCount = getDonorsCount(item);
              return (
                <Link key={item.id} href={`/campaign/${item.slug}`} className="group flex gap-3.5 items-center border-b border-gray-100 pb-3.5 last:border-none block hover:opacity-90 transition">
                  <div className="w-28 sm:w-32 aspect-[16/10] bg-gray-200 overflow-hidden shrink-0 shadow-inner rounded-lg">
                    <img {...publicImageProps(item.image || "/images/og-home.jpg", "(min-width: 640px) 128px, 112px", [160, 240, 320])} loading="lazy" decoding="async" onError={(e) => restoreOriginalImage(e.currentTarget, item.image || "/images/og-home.jpg")} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  </div>
                  <div className="flex-1 space-y-1.5 py-0.5">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-800 transition-colors">{item.title}</h3>
                    <div className="flex justify-between text-[11px] text-slate-500 font-medium pt-0.5">
                      <span>Terkumpul<br/><strong className="text-emerald-900 font-bold">Rp {collected.toLocaleString('id-ID')}</strong></span>
                      <span className="text-right">Donatur<br/><strong className="text-slate-800 font-bold">{donorCount}</strong></span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}