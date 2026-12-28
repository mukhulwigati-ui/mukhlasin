"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BAZNAS_2026_MONTHLY_NISAB, calculateEstimate, parseNonNegativeRupiah, type ZakatType } from "@/lib/zakat-estimate";

const rupiah = (value: number) => "Rp " + value.toLocaleString("id-ID");

function MoneyInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex items-center gap-2 border border-slate-200 px-3 py-2">
        <span className="text-xs text-slate-500">Rp</span>
        <input className="min-w-0 flex-1 text-sm outline-none" inputMode="numeric" type="text"
          value={value} placeholder={placeholder}
          onChange={e => {
            const raw = e.target.value.replace(/[^0-9]/g, "");
            const number = parseNonNegativeRupiah(raw);
            if (!raw || number !== null) onChange(number === null ? "" : number.toLocaleString("id-ID"));
          }} />
      </div>
    </label>
  );
}

export default function ZakatCalculator({ onApplyAmount }: { onApplyAmount?: (value: string) => void } = {}) {
  const [activeTab, setActiveTab] = useState<ZakatType>("penghasilan");
  const [penghasilan, setPenghasilan] = useState("");
  const [bonus, setBonus] = useState("");
  const [tabungan, setTabungan] = useState("");
  const [investasi, setInvestasi] = useState("");
  const [beratEmas, setBeratEmas] = useState("");
  const [goldPrice, setGoldPrice] = useState("");
  const [monthlyNisab, setMonthlyNisab] = useState("");
  const [haul, setHaul] = useState(false);

  const money = (value: string) => parseNonNegativeRupiah(value) ?? 0;
  const amount = activeTab === "penghasilan" ? money(penghasilan) + money(bonus)
    : activeTab === "maal" ? money(tabungan) + money(investasi) : Number(beratEmas || 0);
  const hasInput = activeTab === "penghasilan" ? !!(penghasilan || bonus)
    : activeTab === "maal" ? !!(tabungan || investasi) : beratEmas !== "";
  const result = hasInput ? calculateEstimate({
    type: activeTab, amount, goldPrice: money(goldPrice), monthlyNisab: money(monthlyNisab), haul,
  }) : null;

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Jenis zakat" className="grid grid-cols-3 border border-slate-200">
        {([["penghasilan", "Penghasilan"], ["maal", "Maal / tabungan"], ["emas", "Emas"]] as const).map(([key, title]) =>
          <button key={key} type="button" aria-pressed={activeTab === key}
            onClick={() => { setActiveTab(key); setHaul(false); }}
            className={`p-3 text-xs font-bold ${activeTab === key ? "border-b-2 border-emerald-700 bg-emerald-50 text-emerald-800" : "text-slate-500"}`}>
            {title}
          </button>
        )}
      </div>
      <div className="space-y-3">
        {activeTab === "penghasilan" ? <>
          <MoneyInput label="Penghasilan bulanan" value={penghasilan} onChange={setPenghasilan} placeholder="10.000.000" />
          <MoneyInput label="Penghasilan lain / bonus (opsional)" value={bonus} onChange={setBonus} />
          <MoneyInput label="Nisab bulanan sesuai tahun perhitungan" value={monthlyNisab} onChange={setMonthlyNisab} />
          <p className="text-xs leading-relaxed text-slate-600">BAZNAS menetapkan nisab pendapatan dan jasa tahun 2026 sebesar Rp7.640.144 per bulan. Gunakan hanya jika menghitung periode 2026; periksa ketetapan tahun berikutnya.</p>
          <button type="button" className="text-xs font-semibold text-sky-800 underline" onClick={() => setMonthlyNisab(BAZNAS_2026_MONTHLY_NISAB.toLocaleString("id-ID"))}>Gunakan nisab 2026</button>
          <p className="text-xs text-slate-600">Jika penghasilan bulanan tidak tetap, periksa akumulasi setahun dan ketentuan resmi.</p>
        </> : <>
          {activeTab === "maal" ? <>
            <MoneyInput label="Tabungan dan simpanan yang memenuhi syarat" value={tabungan} onChange={setTabungan} />
            <MoneyInput label="Aset lain yang wajib dizakati (opsional)" value={investasi} onChange={setInvestasi} />
          </> : <label className="block space-y-1 text-xs font-semibold text-slate-700">
            Berat emas simpanan (gram)
            <input type="number" inputMode="decimal" min="0" step="0.01" value={beratEmas}
              onChange={e => setBeratEmas(e.target.value)} className="block w-full border border-slate-200 px-3 py-2 text-sm" />
          </label>}
          <MoneyInput label="Harga buyback emas saat perhitungan (per gram)" value={goldPrice} onChange={setGoldPrice} />
          <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
            <input type="checkbox" checked={haul} onChange={e => setHaul(e.target.checked)} className="mt-0.5" />
            Harta yang dihitung telah dimiliki selama satu haul dan memenuhi syarat kepemilikan.
          </label>
          <p className="text-xs text-slate-600">Nisab emas adalah 85 gram. Nilai rupiah mengikuti harga yang Anda masukkan. Untuk aset yang kompleks atau emas perhiasan, konsultasikan ketentuannya.</p>
        </>}
      </div>
      <div aria-live="polite" className="space-y-3 border border-slate-200 bg-slate-50 p-4 text-center">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">Estimasi zakat (2,5%)</p>
        <p className="text-2xl font-extrabold text-emerald-700">{result ? rupiah(result.estimate) : "—"}</p>
        <p className="text-xs leading-relaxed text-slate-600">{result
          ? result.meetsNisab ? `Berdasarkan input ini, jumlah mencapai nisab ${rupiah(result.nisab)}.` : `Berdasarkan input ini, jumlah belum mencapai nisab ${rupiah(result.nisab)}.`
          : "Lengkapi nilai rujukan dan syarat yang berlaku untuk melihat estimasi."}</p>
        <p className="text-xs text-slate-500">Ini simulasi, bukan penetapan kewajiban individual atau bukti pembayaran.</p>
        <a href="https://www.baznas.go.id/zakatpenghasilan" className="block text-xs font-semibold text-sky-800 underline">Rujukan nisab zakat penghasilan BAZNAS</a>
        <a href="https://www.baznas.go.id/zakatemas" className="block text-xs font-semibold text-sky-800 underline">Rujukan zakat emas BAZNAS</a>
        {onApplyAmount && result && result.estimate > 0 && <button type="button" className="block w-full border border-emerald-700 px-3 py-2 text-xs font-bold text-emerald-800" onClick={() => onApplyAmount(result.estimate.toLocaleString("id-ID"))}>Salin estimasi ke nominal donasi</button>}
        <Link href="/program" className="block border border-emerald-700 px-3 py-2 text-xs font-bold text-emerald-800">Lihat informasi program kebaikan</Link>
      </div>
    </div>
  );
}
