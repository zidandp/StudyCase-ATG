'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, X, Receipt, History } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatDate, formatIDR } from '@/lib/format';

export function OrderConfirmationModal() {
  const { lastOrder, setLastOrder } = useCart();

  useEffect(() => {
    if (!lastOrder) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLastOrder(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lastOrder, setLastOrder]);

  if (!lastOrder) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241610]/55 p-4 backdrop-blur-xs"
      onClick={() => setLastOrder(null)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setLastOrder(null)}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#6E5649] transition-colors hover:bg-[#F4ECE2] hover:text-[#241610]"
          aria-label="Tutup konfirmasi pesanan"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="border-b border-[#D5E8DC] bg-[#EBF5EF] px-6 pb-5 pt-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D1EAD9] text-[#2D6A4F]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2
            id="order-success-title"
            className="font-display mt-3 text-xl font-bold text-[#241610]"
          >
            Pesanan Berhasil!
          </h2>
          <p className="mt-1 text-sm text-[#5C4033]">
            Terima kasih,{' '}
            <span className="font-semibold">{lastOrder.customer_name}</span>.
            Pesananmu sudah dicatat dan disimpan ke riwayat lokal.
          </p>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7DDD2] bg-[#FAF5EE] px-4 py-3 text-xs text-[#6E5649]">
            <div className="flex items-center gap-2 font-semibold text-[#241610]">
              <Receipt className="h-4 w-4 text-[#B85024]" />
              {lastOrder.order_number}
            </div>
            <span>{formatDate(lastOrder.created_at)}</span>
          </div>

          <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto pr-1">
            {lastOrder.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border-b border-[#F4ECE2] pb-2 text-sm last:border-none"
              >
                <div>
                  <p className="font-medium text-[#241610]">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-[#6E5649] tabular-nums">
                    {item.quantity} × {formatIDR(item.unit_price)}
                  </p>
                </div>
                <span className="font-semibold text-[#241610] tabular-nums">
                  {formatIDR(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          {lastOrder.notes && (
            <p className="mt-3 rounded-xl border border-[#E7DDD2] bg-[#FAF5EE] px-3 py-2 text-xs text-[#6E5649]">
              <span className="font-semibold text-[#241610]">Catatan:</span>{' '}
              {lastOrder.notes}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-[#E7DDD2] pt-4">
            <span className="text-sm font-semibold text-[#6E5649]">
              Total ({lastOrder.total_items} item)
            </span>
            <span className="text-lg font-extrabold text-[#B85024] tabular-nums">
              {formatIDR(lastOrder.total_amount)}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              href="/pesanan"
              onClick={() => setLastOrder(null)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FAF5EE] px-4 py-2.5 text-sm font-semibold text-[#241610] transition-colors hover:bg-[#F4ECE2]"
            >
              <History className="h-4 w-4 text-[#6E5649]" />
              Riwayat Pesanan
            </Link>
            <button
              type="button"
              onClick={() => setLastOrder(null)}
              className="rounded-xl bg-[#B85024] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
            >
              Lanjut Belanja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
