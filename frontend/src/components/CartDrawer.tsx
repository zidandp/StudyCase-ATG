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
import { useToast } from '@/context/ToastContext';
import { ApiRequestError, createOrder } from '@/lib/api';
import { formatIDR } from '@/lib/format';
import { saveCustomerOrder } from '@/lib/orderHistory';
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
  const { toast } = useToast();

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

  const handleQtyChange = (
    productId: number,
    productName: string,
    nextQty: number
  ) => {
    setErrorMsg(null);
    const res = updateQuantity(productId, nextQty);
    if (!res.ok && res.message) {
      setStockNotice(res.message);
      toast({
        type: 'warning',
        title: 'Batas stok tercapai',
        description: res.message,
      });
      window.setTimeout(() => setStockNotice(null), 2200);
      return;
    }

    if (nextQty <= 0) {
      toast({
        type: 'info',
        title: 'Dihapus dari keranjang',
        description: productName,
      });
    }
  };

  const handleRemoveItem = (productId: number, productName: string) => {
    removeItem(productId);
    toast({
      type: 'info',
      title: 'Dihapus dari keranjang',
      description: productName,
    });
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

      saveCustomerOrder(response.data);
      clearCart();
      setCustomerName('');
      setCustomerEmail('');
      setNotes('');
      closeDrawer();
      setLastOrder(response.data);
      toast({
        type: 'success',
        title: 'Pesanan berhasil dibuat!',
        description: `Nomor pesanan ${response.data.order_number}`,
      });
      window.dispatchEvent(new CustomEvent('minishop:order-placed'));
    } catch (err) {
      if (err instanceof ApiRequestError) {
        const firstFieldError = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        const message = firstFieldError || err.message;
        setErrorMsg(message);

        if (err.status === 422) {
          toast({
            type: 'error',
            title: 'Stok produk telah berubah',
            description:
              'Beberapa kue sudah habis atau berkurang. Keranjang sedang disinkronkan ulang.',
            durationMs: 4500,
          });
          // Sinkronkan ulang stok katalog & keranjang jika guest lain baru saja checkout
          window.dispatchEvent(new CustomEvent('minishop:sync-catalog'));
        } else {
          toast({
            type: 'error',
            title: 'Checkout gagal',
            description: message,
          });
        }
      } else {
        const fallback = 'Gagal memproses pesanan. Periksa koneksi lalu coba lagi.';
        setErrorMsg(fallback);
        toast({
          type: 'error',
          title: 'Koneksi bermasalah',
          description: fallback,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#241610]/50 backdrop-blur-xs"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E7DDD2] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#B85024]" />
            <h2 className="font-display text-lg font-bold text-[#241610]">
              Keranjang Belanja ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-[#6E5649] transition-colors hover:bg-[#F4ECE2] hover:text-[#241610]"
            aria-label="Tutup keranjang"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {stockNotice && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-[#FEF7E0] px-3 py-2 text-xs font-medium text-[#A16207]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {stockNotice}
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#F6C8C5] bg-[#FEECEB] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4ECE2] text-[#9C8476]">
                <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#241610]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6E5649]">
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
                    className="flex gap-3 rounded-2xl border border-[#E7DDD2] bg-[#FAF5EE] p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4ECE2]">
                      <ProductImage
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="line-clamp-1 text-sm font-semibold text-[#241610]">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#6E5649] tabular-nums">
                            {formatIDR(item.price)} / pcs · Stok: {item.stock}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveItem(item.productId, item.name)
                          }
                          className="rounded-lg p-1 text-[#9C8476] transition-colors hover:bg-[#FEECEB] hover:text-[#B91C1C]"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#E7DDD2] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyChange(
                                item.productId,
                                item.name,
                                item.quantity - 1
                              )
                            }
                            className="p-1.5 text-[#6E5649] hover:text-[#241610]"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-bold text-[#241610] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQtyChange(
                                item.productId,
                                item.name,
                                item.quantity + 1
                              )
                            }
                            disabled={item.quantity >= item.stock}
                            className="p-1.5 text-[#6E5649] hover:text-[#241610] disabled:opacity-40"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#241610] tabular-nums">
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
            className="border-t border-[#E7DDD2] bg-[#FAF5EE] px-5 py-4"
          >
            <div className="mb-4 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama pemesan (opsional)"
                  maxLength={120}
                  className="w-full rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3 py-2 text-xs text-[#241610] placeholder:text-[#9C8476] focus:border-[#B85024] focus:outline-none"
                />
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email (opsional)"
                  maxLength={180}
                  className="w-full rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3 py-2 text-xs text-[#241610] placeholder:text-[#9C8476] focus:border-[#B85024] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan (mis. kartu ucapan / pita hampers)"
                maxLength={500}
                className="w-full rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3 py-2 text-xs text-[#241610] placeholder:text-[#9C8476] focus:border-[#B85024] focus:outline-none"
              />
            </div>

            <div className="mb-4 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#6E5649]">
                <span>Total Item ({totalItems} pcs)</span>
                <span className="tabular-nums">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E7DDD2] pt-2 text-base font-bold text-[#241610]">
                <span>Total Belanja</span>
                <span className="text-[#B85024] tabular-nums">
                  {formatIDR(subtotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B85024] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#983E18] disabled:cursor-not-allowed disabled:opacity-60"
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
