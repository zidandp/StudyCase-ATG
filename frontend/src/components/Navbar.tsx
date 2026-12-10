'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag,
  User,
  ShieldCheck,
  Check,
  History,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUserRole, type UserRole } from '@/context/UserRoleContext';
import { useCustomerOrders } from '@/lib/orderHistory';
import { useToast } from '@/context/ToastContext';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openDrawer, isHydrated } = useCart();
  const { role, setRole, isHydrated: roleHydrated } = useUserRole();
  const localOrders = useCustomerOrders();
  const { toast } = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isCatalog = pathname === '/';
  const isOrders = pathname.startsWith('/pesanan');
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSelectRole = (nextRole: UserRole) => {
    if (nextRole !== role) {
      setRole(nextRole);
      toast({
        type: 'info',
        title:
          nextRole === 'admin'
            ? 'Beralih ke Mode Admin'
            : 'Beralih ke Mode Pelanggan',
        description:
          nextRole === 'admin'
            ? 'Kamu diarahkan ke halaman Kelola Produk.'
            : 'Kamu sekarang bisa menjelajahi katalog dan memesan kue.',
      });
    }
    setMenuOpen(false);
    if (nextRole === 'admin') {
      router.push('/admin');
    } else if (isAdminRoute) {
      router.push('/');
    }
  };

  const activeRole = roleHydrated ? role : 'customer';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DDD2] bg-[#FAF5EE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 md:h-16 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href={activeRole === 'admin' ? '/admin' : '/'}
            className="flex items-center gap-2.5 text-[#241610] transition-opacity hover:opacity-80"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#241610] font-display text-xs font-bold tracking-tight text-[#FAF5EE] md:h-9 md:w-9 md:text-sm">
              DM
            </div>
            <div className="flex flex-col">
              <span className="font-display text-base font-bold tracking-tight leading-none md:text-lg">
                DapurMama
              </span>
              <span className="hidden text-[11px] font-medium text-[#6E5649] sm:block">
                Kue Rumahan &amp; Cookies
              </span>
            </div>
          </Link>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Navigasi utama"
          >
            {activeRole === 'admin' ? (
              <>
                <Link
                  href="/admin"
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isAdminRoute
                      ? 'bg-[#FFFFFF] text-[#241610] shadow-xs ring-1 ring-[#E7DDD2]'
                      : 'text-[#6E5649] hover:bg-[#F4ECE2] hover:text-[#241610]'
                  }`}
                >
                  Kelola Toko
                </Link>
                <Link
                  href="/"
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isCatalog
                      ? 'bg-[#FFFFFF] text-[#241610] shadow-xs ring-1 ring-[#E7DDD2]'
                      : 'text-[#6E5649] hover:bg-[#F4ECE2] hover:text-[#241610]'
                  }`}
                >
                  Pratinjau Katalog
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isCatalog
                      ? 'bg-[#FFFFFF] text-[#241610] shadow-xs ring-1 ring-[#E7DDD2]'
                      : 'text-[#6E5649] hover:bg-[#F4ECE2] hover:text-[#241610]'
                  }`}
                >
                  Katalog
                </Link>
                <Link
                  href="/pesanan"
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isOrders
                      ? 'bg-[#FFFFFF] text-[#241610] shadow-xs ring-1 ring-[#E7DDD2]'
                      : 'text-[#6E5649] hover:bg-[#F4ECE2] hover:text-[#241610]'
                  }`}
                >
                  <span>Pesanan Saya</span>
                  {isHydrated && localOrders.length > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F4ECE2] px-1 text-[10px] font-bold text-[#6E5649] tabular-nums">
                      {localOrders.length}
                    </span>
                  )}
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {activeRole === 'customer' && (
            <button
              type="button"
              onClick={openDrawer}
              className="hidden items-center gap-2 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3.5 py-2 text-sm font-semibold text-[#241610] transition-colors hover:border-[#B85024]/50 hover:text-[#B85024] md:inline-flex"
              aria-label="Buka keranjang belanja"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Keranjang</span>
              <span
                className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-none tabular-nums ${
                  isHydrated && totalItems > 0
                    ? 'bg-[#B85024] text-white'
                    : 'bg-[#F4ECE2] text-[#6E5649]'
                }`}
              >
                {isHydrated ? totalItems : 0}
              </span>
            </button>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Ubah akun antara Pelanggan dan Admin"
              className={`inline-flex items-center gap-1.5 rounded-full border py-1.5 pl-2 pr-2.5 text-xs font-semibold transition-colors md:rounded-xl md:px-3 md:py-2 ${
                activeRole === 'admin'
                  ? 'border-[#B85024]/40 bg-[#FDF3EE] text-[#983E18]'
                  : 'border-[#E7DDD2] bg-[#FFFFFF] text-[#241610] hover:bg-[#F4ECE2]/60'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  activeRole === 'admin'
                    ? 'bg-[#B85024] text-white'
                    : 'bg-[#F4ECE2] text-[#241610]'
                }`}
              >
                {activeRole === 'admin' ? (
                  <ShieldCheck className="h-3.5 w-3.5" />
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
              </span>
              <span>{activeRole === 'admin' ? 'Admin' : 'Pelanggan'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#6E5649]" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Pilih mode pengguna"
                className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-1.5 shadow-xl"
              >
                <div className="px-3 py-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5649]">
                    Ganti Akun / Peran
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeRole === 'customer'}
                  onClick={() => handleSelectRole('customer')}
                  className={`flex w-full items-start justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                    activeRole === 'customer'
                      ? 'bg-[#FAF5EE] text-[#241610]'
                      : 'text-[#6E5649] hover:bg-[#FAF5EE]/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-[#241610]" />
                    <div>
                      <p className="text-sm font-semibold text-[#241610]">
                        Pelanggan
                      </p>
                      <p className="text-xs text-[#6E5649]">
                        Belanja kue &amp; riwayat pesanan
                      </p>
                    </div>
                  </div>
                  {activeRole === 'customer' && (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B85024]" />
                  )}
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeRole === 'admin'}
                  onClick={() => handleSelectRole('admin')}
                  className={`mt-1 flex w-full items-start justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                    activeRole === 'admin'
                      ? 'bg-[#FDF3EE] text-[#241610]'
                      : 'text-[#6E5649] hover:bg-[#FAF5EE]/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B85024]" />
                    <div>
                      <p className="text-sm font-semibold text-[#241610]">
                        Admin
                      </p>
                      <p className="text-xs text-[#6E5649]">
                        Kelola produk &amp; pesanan masuk
                      </p>
                    </div>
                  </div>
                  {activeRole === 'admin' && (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B85024]" />
                  )}
                </button>

                {activeRole === 'customer' && (
                  <>
                    <div className="my-1.5 border-t border-[#E7DDD2]" />
                    <Link
                      href="/pesanan"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#241610] transition-colors hover:bg-[#FAF5EE]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <History className="h-3.5 w-3.5 text-[#6E5649]" />
                        Riwayat Pesanan Saya
                      </span>
                      <span className="rounded-full bg-[#F4ECE2] px-2 py-0.5 text-[11px] font-bold text-[#6E5649] tabular-nums">
                        {isHydrated ? localOrders.length : 0}
                      </span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
