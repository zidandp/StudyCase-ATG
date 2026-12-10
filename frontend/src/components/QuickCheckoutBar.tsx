'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useUserRole } from '@/context/UserRoleContext';
import { useToast } from '@/context/ToastContext';
import { ApiRequestError, createOrder } from '@/lib/api';
import { formatIDR } from '@/lib/format';
import { saveCustomerOrder } from '@/lib/orderHistory';

export function QuickCheckoutBar() {
  const pathname = usePathname();
  const {
    items,
    totalItems,
    subtotal,
    isHydrated,
    isDrawerOpen,
    openDrawer,
    clearCart,
    setLastOrder,
  } = useCart();
  const { role, isHydrated: roleHydrated } = useUserRole();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCatalog = pathname === '/';
  const isCustomer = !roleHydrated || role === 'customer';

  if (!isHydrated || !isCatalog || !isCustomer || totalItems === 0 || isDrawerOpen) {
    return null;
  }

  const handleQuickCheckout = async () => {
    if (items.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await createOrder({
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      });

      saveCustomerOrder(response.data);
      clearCart();
      setLastOrder(response.data);
      toast({
        type: 'success',
        title: 'Pesanan berhasil dibuat!',
        description: `Nomor pesanan ${response.data.order_number}`,
      });
      window.dispatchEvent(new CustomEvent('minishop:order-placed'));
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 422) {
        const firstFieldError = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        toast({
          type: 'error',
          title: 'Stok produk telah berubah',
          description:
            firstFieldError ||
            'Beberapa kue habis atau berkurang. Cek keranjangmu.',
          durationMs: 4500,
        });
        window.dispatchEvent(new CustomEvent('minishop:sync-catalog'));
        openDrawer();
      } else {
        toast({
          type: 'error',
          title: 'Checkout gagal',
          description: 'Silakan periksa koneksi atau buka keranjang.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-24 left-4 right-4 z-30 md:bottom-6 md:left-1/2 md:right-auto md:w-full md:max-w-lg md:-translate-x-1/2">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF]/96 p-2.5 pl-4 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={openDrawer}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-label="Lihat detail keranjang"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF3EE] text-[#B85024]">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#6E5649]">
              {totalItems} item · Lihat keranjang
            </p>
            <p className="truncate text-sm font-extrabold text-[#241610] tabular-nums sm:text-base">
              {formatIDR(subtotal)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleQuickCheckout}
          disabled={isSubmitting}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#B85024] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#983E18] disabled:opacity-60 sm:px-5 sm:text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <>
              <span>Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
