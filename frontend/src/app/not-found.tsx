import React from 'react';
import Link from 'next/link';
import { Cookie, ArrowLeft, History } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4ECE2] text-[#B85024]">
        <Cookie className="h-8 w-8 stroke-[1.5]" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#B85024]">
        404 · Halaman Tidak Ditemukan
      </p>
      <h1 className="font-display mt-2 text-2xl font-bold text-[#241610] sm:text-3xl">
        Wah, halaman yang kamu cari tidak ada.
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-[#6E5649]">
        Link mungkin sudah berubah atau salah ketik. Yuk kembali ke katalog
        DapurMama untuk melihat menu kue hari ini.
      </p>

      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85024] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Kue
        </Link>
        <Link
          href="/pesanan"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#241610] transition-colors hover:bg-[#F4ECE2]"
        >
          <History className="h-4 w-4 text-[#6E5649]" />
          Pesanan Saya
        </Link>
      </div>
    </div>
  );
}
