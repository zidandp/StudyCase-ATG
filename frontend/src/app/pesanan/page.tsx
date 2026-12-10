'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  History,
  Receipt,
  RotateCcw,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Order } from '@/types';
import { getProducts } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import {
  clearCustomerOrders,
  useCustomerOrders,
} from '@/lib/orderHistory';
import { formatDate, formatIDR } from '@/lib/format';
import { ProductImage } from '@/components/ProductImage';

export default function CustomerOrdersPage() {
  const orders = useCustomerOrders();
  const { addItem, openDrawer, isHydrated } = useCart();

  const [reorderingId, setReorderingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleReorder = async (order: Order) => {
    setReorderingId(order.id);
    setNotice(null);
    try {
      const response = await getProducts({ sort: 'newest' });
      const productMap = new Map(response.data.map((p) => [p.id, p]));

      let addedCount = 0;
      const skipped: string[] = [];

      for (const item of order.items) {
        if (!item.product_id) {
          skipped.push(item.product_name);
          continue;
        }
        const liveProduct = productMap.get(item.product_id);
        if (!liveProduct || liveProduct.stock <= 0) {
          skipped.push(item.product_name);
          continue;
        }

        const res = addItem(liveProduct, Math.min(item.quantity, liveProduct.stock));
        if (res.ok) {
          addedCount += 1;
        } else {
          skipped.push(item.product_name);
        }
      }

      if (addedCount > 0) {
        openDrawer();
      }

      if (skipped.length > 0) {
        setNotice({
          type: 'warning',
          text:
            addedCount > 0
              ? `Sebagian item masuk ke keranjang. Habis/terbatas: ${skipped.join(', ')}.`
              : `Produk berikut sedang habis atau sudah mencapai batas stok di keranjang: ${skipped.join(', ')}.`,
        });
      } else if (addedCount > 0) {
        setNotice({
          type: 'success',
          text: 'Semua item dari pesanan sebelumnya ditambahkan ke keranjang.',
        });
      }
    } catch {
      setNotice({
        type: 'warning',
        text: 'Gagal mengecek stok terbaru. Pastikan backend Laravel sedang berjalan.',
      });
    } finally {
      setReorderingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E7DDD2] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5649] transition-colors hover:text-[#241610]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog
          </Link>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#241610] sm:text-3xl">
            Riwayat Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-[#6E5649]">
            Pesanan tamu tersimpan otomatis secara lokal di browser perangkat
            ini.
          </p>
        </div>

        {isHydrated && orders.length > 0 && (
          <div>
            {confirmClear ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearCustomerOrders();
                    setConfirmClear(false);
                  }}
                  className="rounded-xl bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#6E5649]"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#6E5649] transition-colors hover:border-[#F6C8C5] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Bersihkan Riwayat
              </button>
            )}
          </div>
        )}
      </div>

      {notice && (
        <div
          className={`mb-6 flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            notice.type === 'success'
              ? 'border-[#C8E4D3] bg-[#EBF5EF] text-[#2D6A4F]'
              : 'border-[#F3DFB2] bg-[#FEF7E0] text-[#A16207]'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {!isHydrated ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF]"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5C6B6] bg-[#FFFFFF] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4ECE2] text-[#9C8476]">
            <History className="h-7 w-7 stroke-[1.5]" />
          </div>
          <h2 className="font-display mt-4 text-lg font-bold text-[#241610]">
            Belum ada pesanan tersimpan
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#6E5649]">
            Setelah melakukan checkout di keranjang belanja, ringkasan pesananmu
            akan langsung muncul di sini.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-xl bg-[#B85024] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
          >
            Lihat Katalog Kue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4ECE2] bg-[#FAF5EE]/60 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#241610]">
                    <Receipt className="h-4 w-4 text-[#B85024]" />
                    {order.order_number}
                  </span>
                  <span className="text-xs text-[#6E5649]">
                    {formatDate(order.created_at)}
                  </span>
                </div>

                <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-xs font-semibold text-[#2D6A4F]">
                  {order.status === 'completed' ? 'Selesai' : order.status}
                </span>
              </div>

              <div className="p-5">
                <ul className="divide-y divide-[#F4ECE2]">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F4ECE2]">
                          <ProductImage
                            src={item.product_image_url}
                            alt={item.product_name}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#241610]">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-[#6E5649] tabular-nums">
                            {item.quantity} × {formatIDR(item.unit_price)}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-semibold text-[#241610] tabular-nums">
                        {formatIDR(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                {order.notes && (
                  <p className="mt-3 rounded-xl bg-[#FAF5EE] px-3 py-2 text-xs text-[#6E5649]">
                    <span className="font-semibold text-[#241610]">
                      Catatan:
                    </span>{' '}
                    {order.notes}
                  </p>
                )}

                <div className="mt-4 flex flex-col gap-3 border-t border-[#E7DDD2] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-[#6E5649]">
                      Pemesan: {order.customer_name} · {order.total_items} item
                    </p>
                    <p className="text-base font-extrabold text-[#B85024] tabular-nums">
                      Total: {formatIDR(order.total_amount)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    disabled={reorderingId === order.id}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FAF5EE] px-4 py-2 text-xs font-semibold text-[#241610] transition-colors hover:border-[#B85024]/50 hover:text-[#B85024] disabled:opacity-60"
                  >
                    {reorderingId === order.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" />
                    )}
                    Pesan Lagi
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
