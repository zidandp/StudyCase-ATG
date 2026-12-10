'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, X, Receipt } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1810]/60 p-4 backdrop-blur-xs"
      onClick={() => setLastOrder(null)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setLastOrder(null)}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#6B4F43] transition-colors hover:bg-[#F3E7DB] hover:text-[#2C1810]"
          aria-label="Tutup konfirmasi pesanan"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="border-b border-[#D5E8DC] bg-[#EBF5EF] px-6 pb-5 pt-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D1EAD9] text-[#2F6F4E]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2
            id="order-success-title"
            className="font-display mt-3 text-xl font-bold text-[#2C1810]"
          >
            Pesanan Berhasil!
          </h2>
          <p className="mt-1 text-sm text-[#5C4033]">
            Terima kasih,{' '}
            <span className="font-semibold">{lastOrder.customer_name}</span>.
            Pesananmu sudah dicatat dan stok kue telah diperbarui.
          </p>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FDF8F3] px-4 py-3 text-xs text-[#6B4F43] border border-[#EBDCD0]">
            <div className="flex items-center gap-2 font-semibold text-[#2C1810]">
              <Receipt className="h-4 w-4 text-[#C25E28]" />
              {lastOrder.order_number}
            </div>
            <span>{formatDate(lastOrder.created_at)}</span>
          </div>

          <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto pr-1">
            {lastOrder.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between border-b border-[#F3E7DB] pb-2 text-sm last:border-none"
              >
                <div>
                  <p className="font-medium text-[#2C1810]">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-[#6B4F43]">
                    {item.quantity} × {formatIDR(item.unit_price)}
                  </p>
                </div>
                <span className="font-semibold text-[#2C1810]">
                  {formatIDR(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          {lastOrder.notes && (
            <p className="mt-3 rounded-xl border border-[#EBDCD0] bg-[#FDF8F3] px-3 py-2 text-xs text-[#6B4F43]">
              <span className="font-semibold text-[#2C1810]">Catatan:</span>{' '}
              {lastOrder.notes}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-[#EBDCD0] pt-4">
            <span className="text-sm font-semibold text-[#5C4033]">
              Total ({lastOrder.total_items} item)
            </span>
            <span className="text-lg font-extrabold text-[#C25E28]">
              {formatIDR(lastOrder.total_amount)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setLastOrder(null)}
            className="mt-5 w-full rounded-xl bg-[#C25E28] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A44B1D]"
          >
            Lanjut Belanja
          </button>
        </div>
      </div>
    </div>
  );
}
