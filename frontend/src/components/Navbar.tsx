'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cookie, ShoppingCart, Store, ClipboardList } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, openDrawer, isHydrated } = useCart();

  const isCatalog = pathname === '/';
  const isAdmin = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 border-b border-[#EBDCD0] bg-[#FFFDF9]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 sm:gap-7">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#2C1810] transition-opacity hover:opacity-85"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C25E28] text-white shadow-sm shadow-[#C25E28]/25">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold tracking-tight leading-none">
                DapurMama
              </span>
              <span className="text-[11px] font-medium text-[#6B4F43]">
                Kue Rumahan &amp; Cookies
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Navigasi utama">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isCatalog
                  ? 'bg-[#FDF0E6] text-[#A44B1D]'
                  : 'text-[#6B4F43] hover:bg-[#F7EDE3] hover:text-[#2C1810]'
              }`}
            >
              <Store className="h-4 w-4" />
              Katalog Kue
            </Link>
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isAdmin
                  ? 'bg-[#FDF0E6] text-[#A44B1D]'
                  : 'text-[#6B4F43] hover:bg-[#F7EDE3] hover:text-[#2C1810]'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Kelola Toko
            </Link>
          </nav>
        </div>

        <button
          type="button"
          onClick={openDrawer}
          className="relative inline-flex items-center gap-2 rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] px-3.5 py-2 text-sm font-semibold text-[#2C1810] shadow-xs transition-all hover:border-[#C25E28]/50 hover:bg-[#FDF0E6]/60 hover:text-[#A44B1D] active:scale-[0.98]"
          aria-label="Buka keranjang belanja"
        >
          <ShoppingCart className="h-4 w-4" />
          <span className="hidden sm:inline">Keranjang</span>
          <span
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-none ${
              isHydrated && totalItems > 0
                ? 'bg-[#C25E28] text-white'
                : 'bg-[#F3E7DB] text-[#6B4F43]'
            }`}
          >
            {isHydrated ? totalItems : 0}
          </span>
        </button>
      </div>
    </header>
  );
}
