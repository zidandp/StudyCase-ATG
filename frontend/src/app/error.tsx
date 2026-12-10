'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEECEB] text-[#B91C1C]">
        <AlertCircle className="h-8 w-8 stroke-[1.5]" />
      </div>
      <h1 className="font-display mt-5 text-2xl font-bold text-[#241610]">
        Terjadi kesalahan tak terduga
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6E5649]">
        Maaf, halaman gagal dimuat dengan normal. Silakan muat ulang atau
        kembali ke katalog utama.
      </p>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85024] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
        >
          <RefreshCw className="h-4 w-4" />
          Muat Ulang
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#241610] transition-colors hover:bg-[#F4ECE2]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
      </div>
    </div>
  );
}
