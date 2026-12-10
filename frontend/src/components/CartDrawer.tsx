'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ApiRequestError, createOrder } from '@/lib/api';
import { formatIDR } from '@/lib/format';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    totalItems,
    subtotal,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    setLastOrder,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stockNotice, setStockNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleQtyChange = (productId: number, nextQty: number) => {
    setErrorMsg(null);
    const res = updateQuantity(productId, nextQty);
    if (!res.ok && res.message) {
      setStockNotice(res.message);
      window.setTimeout(() => setStockNotice(null), 2200);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const response = await createOrder({
        customer_name: customerName.trim() || undefined,
        customer_email: customerEmail.trim() || undefined,
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      });

      clearCart();
      setCustomerName('');
      setCustomerEmail('');
      setNotes('');
      closeDrawer();
      setLastOrder(response.data);
      window.dispatchEvent(new CustomEvent('minishop:order-placed'));
    } catch (err) {
      if (err instanceof ApiRequestError) {
        const firstFieldError = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        setErrorMsg(firstFieldError || err.message);
      } else {
        setErrorMsg('Gagal memproses pesanan. Silakan coba lagi.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2C1810]/50 backdrop-blur-xs"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EBDCD0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C25E28]" />
            <h2 className="font-display text-lg font-bold text-[#2C1810]">
              Keranjang Belanja ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-[#6B4F43] transition-colors hover:bg-[#F3E7DB] hover:text-[#2C1810]"
            aria-label="Tutup keranjang"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {stockNotice && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-medium text-[#92400E]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {stockNotice}
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#FECDD3] bg-[#FFE4E6] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5EBE0] text-[#9C7B6B]">
                <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#2C1810]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6B4F43]">
                Pilih kue kering, soft cookies, atau hampers favoritmu dari
                katalog DapurMama.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const lineSubtotal = item.price * item.quantity;
                return (
                  <li
                    key={item.productId}
                    className="flex gap-3 rounded-2xl border border-[#EBDCD0] bg-[#FDF8F3] p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5EBE0]">
                      <ProductImage
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="line-clamp-1 text-sm font-semibold text-[#2C1810]">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#6B4F43]">
                            {formatIDR(item.price)} / pcs · Stok: {item.stock}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="rounded-lg p-1 text-[#9C7B6B] transition-colors hover:bg-[#FFE4E6] hover:text-[#BE123C]"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#EBDCD0] bg-[#FFFDF9]">
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyChange(item.productId, item.quantity - 1)
                            }
                            className="p-1.5 text-[#6B4F43] hover:text-[#2C1810]"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-bold text-[#2C1810]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyChange(item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock}
                            className="p-1.5 text-[#6B4F43] hover:text-[#2C1810] disabled:opacity-40"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#2C1810]">
                          {formatIDR(lineSubtotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="border-t border-[#EBDCD0] bg-[#FDF8F3] px-5 py-4"
          >
            <div className="mb-4 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama pemesan (opsional)"
                  maxLength={120}
                  className="w-full rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2C1810] placeholder:text-[#9C7B6B] focus:border-[#C25E28] focus:outline-none"
                />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email (opsional)"
                  maxLength={180}
                  className="w-full rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2C1810] placeholder:text-[#9C7B6B] focus:border-[#C25E28] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan (mis. kartu ucapan / pita hampers)"
                maxLength={500}
                className="w-full rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] px-3 py-2 text-xs text-[#2C1810] placeholder:text-[#9C7B6B] focus:border-[#C25E28] focus:outline-none"
              />
            </div>

            <div className="mb-4 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#6B4F43]">
                <span>Total Item ({totalItems} pcs)</span>
                <span>{formatIDR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#EBDCD0] pt-2 text-base font-bold text-[#2C1810]">
                <span>Total Belanja</span>
                <span className="text-[#C25E28]">{formatIDR(subtotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C25E28] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A44B1D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses Pesanan...
                </>
              ) : (
                <>
                  Checkout Sekarang
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
