'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  UtensilsCrossed,
  ShoppingBag,
  ReceiptText,
  ClipboardList,
  User,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUserRole } from '@/context/UserRoleContext';
import { useCustomerOrders } from '@/lib/orderHistory';
import { useToast } from '@/context/ToastContext';

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openDrawer, isHydrated } = useCart();
  const { role, setRole, isHydrated: roleHydrated } = useUserRole();
  const localOrders = useCustomerOrders();
  const { toast } = useToast();

  const activeRole = roleHydrated ? role : 'customer';
  const isCatalog = pathname === '/';
  const isOrders = pathname.startsWith('/pesanan');
  const isAdminRoute = pathname.startsWith('/admin');

  if (activeRole === 'admin') {
    return (
      <nav
        aria-label="Navigasi bawah admin"
        className="fixed bottom-10 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#3B261C] bg-[#241610]/95 p-1.5 text-[#FAF5EE] shadow-xl backdrop-blur-md md:hidden"
      >
        <Link
          href="/admin"
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            isAdminRoute
              ? 'bg-[#B85024] text-white'
              : 'text-[#E7DDD2] hover:bg-white/10'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Kelola Toko</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setRole('customer');
            toast({
              type: 'info',
              title: 'Beralih ke Mode Pelanggan',
              description: 'Kamu sekarang bisa memilih kue dan memesan.',
            });
            router.push('/');
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#E7DDD2] transition-colors hover:bg-white/10"
        >
          <User className="h-4 w-4" />
          <span>Mode Pelanggan</span>
        </button>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi bawah pelanggan"
      className="fixed bottom-10 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#3B261C] bg-[#241610]/95 p-1.5 text-[#FAF5EE] shadow-xl backdrop-blur-md md:hidden"
    >
      <Link
        href="/"
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
          isCatalog
            ? 'bg-[#B85024] text-white'
            : 'text-[#E7DDD2] hover:bg-white/10'
        }`}
      >
        <UtensilsCrossed className="h-4 w-4" />
        <span>Menu</span>
      </Link>

      <button
        type="button"
        onClick={openDrawer}
        className="relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#E7DDD2] transition-colors hover:bg-white/10"
      >
        <ShoppingBag className="h-4 w-4" />
        <span>Keranjang</span>
        {isHydrated && totalItems > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B85024] px-1.5 text-[11px] font-bold text-white tabular-nums">
            {totalItems}
          </span>
        )}
      </button>

      <Link
        href="/pesanan"
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
          isOrders
            ? 'bg-[#B85024] text-white'
            : 'text-[#E7DDD2] hover:bg-white/10'
        }`}
      >
        <ReceiptText className="h-4 w-4" />
        <span>Pesanan</span>
        {isHydrated && localOrders.length > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 text-[11px] font-bold text-[#FAF5EE] tabular-nums">
            {localOrders.length}
          </span>
        )}
      </Link>
    </nav>
  );
}
