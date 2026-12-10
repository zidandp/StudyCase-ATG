'use client';

import React, { useEffect, useState } from 'react';
import { X, Receipt, Loader2 } from 'lucide-react';
import type { Order } from '@/types';
import { getOrder } from '@/lib/api';
import { formatDate, formatIDR } from '@/lib/format';
import { ProductImage } from '../ProductImage';

interface OrderDetailModalProps {
  orderId: number | null;
  initialOrder?: Order | null;
  onClose: () => void;
}

export function OrderDetailModal({
  orderId,
  initialOrder,
  onClose,
}: OrderDetailModalProps) {
  useEffect(() => {
    if (!orderId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [orderId, onClose]);

  if (!orderId) return null;

  return (
    <OrderDetailContent
      key={orderId}
      orderId={orderId}
      initialOrder={initialOrder}
      onClose={onClose}
    />
  );
}

function OrderDetailContent({
  orderId,
  initialOrder,
  onClose,
}: {
  orderId: number;
  initialOrder?: Order | null;
  onClose: () => void;
}) {
  const [order, setOrder] = useState<Order | null>(initialOrder ?? null);
  const [loading, setLoading] = useState(!initialOrder);

  useEffect(() => {
    let active = true;
    getOrder(orderId)
      .then((res) => {
        if (active) setOrder(res.data);
      })
      .catch(() => {
        // Pertahankan initialOrder bila fetch gagal
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1810]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EBDCD0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Receipt className="h-5 w-5 text-[#C25E28]" />
            <h2
              id="order-detail-title"
              className="font-display text-lg font-bold text-[#2C1810]"
            >
              Detail Pesanan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6B4F43] hover:bg-[#F3E7DB] hover:text-[#2C1810]"
            aria-label="Tutup detail pesanan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto p-6">
          {loading && !order ? (
            <div className="flex items-center justify-center py-12 text-[#6B4F43]">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : order ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EBDCD0] bg-[#FDF8F3] p-4 text-xs">
                <div>
                  <span className="text-[#6B4F43]">Nomor Pesanan</span>
                  <p className="mt-0.5 font-bold text-[#2C1810]">
                    {order.order_number}
                  </p>
                </div>
                <div>
                  <span className="text-[#6B4F43]">Status</span>
                  <p className="mt-0.5">
                    <span className="inline-flex rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#2F6F4E]">
                      {order.status === 'completed' ? 'Selesai' : order.status}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-[#6B4F43]">Pemesan</span>
                  <p className="mt-0.5 font-semibold text-[#2C1810]">
                    {order.customer_name}
                    {order.customer_email ? ` (${order.customer_email})` : ''}
                  </p>
                </div>
                <div>
                  <span className="text-[#6B4F43]">Tanggal Pesan</span>
                  <p className="mt-0.5 font-medium text-[#2C1810]">
                    {formatDate(order.created_at)}
                  </p>
                </div>
              </div>

              {order.notes && (
                <div className="rounded-xl border border-[#EBDCD0] bg-white px-4 py-2.5 text-xs text-[#6B4F43]">
                  <span className="font-semibold text-[#2C1810]">Catatan: </span>
                  {order.notes}
                </div>
              )}

              <div>
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#6B4F43]">
                  Item Dipesan ({order.total_items} pcs)
                </h3>
                <ul className="divide-y divide-[#F3E7DB] rounded-xl border border-[#EBDCD0]">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F5EBE0]">
                          <ProductImage
                            src={item.product_image_url}
                            alt={item.product_name}
                            className="h-full w-full"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#2C1810]">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-[#6B4F43]">
                            {item.quantity} × {formatIDR(item.unit_price)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-[#2C1810]">
                        {formatIDR(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between border-t border-[#EBDCD0] pt-4">
                <span className="text-sm font-semibold text-[#5C4033]">
                  Total Pembayaran
                </span>
                <span className="text-xl font-extrabold text-[#C25E28]">
                  {formatIDR(order.total_amount)}
                </span>
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-[#6B4F43]">
              Pesanan tidak ditemukan.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
