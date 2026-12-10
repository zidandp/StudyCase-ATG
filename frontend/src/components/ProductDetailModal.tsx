'use client';

import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, ShoppingBag, Check, AlertCircle } from 'lucide-react';
import type { Product } from '@/types';
import { formatIDR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useUserRole } from '@/context/UserRoleContext';
import { useToast } from '@/context/ToastContext';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <ProductDetailModalContent
      key={product.id}
      product={product}
      onClose={onClose}
    />
  );
}

function ProductDetailModalContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addItem, getItemQuantity, openDrawer } = useCart();
  const { role, setRole, isHydrated: roleHydrated } = useUserRole();
  const { toast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isAdminMode = roleHydrated && role === 'admin';
  const inCartQty = getItemQuantity(product.id);
  const remainingStock = Math.max(0, product.stock - inCartQty);

  const handleAddToCart = () => {
    const res = addItem(product, quantity);
    if (res.ok) {
      setStatusMessage({
        type: 'success',
        text: `${quantity} produk masuk ke keranjang.`,
      });
      toast({
        type: 'success',
        title: 'Ditambahkan ke keranjang',
        description: `${quantity} × ${product.name}`,
      });
      setQuantity(1);
    } else {
      const msg = res.message || 'Gagal menambahkan produk.';
      setStatusMessage({ type: 'error', text: msg });
      toast({
        type: 'warning',
        title: 'Stok tidak mencukupi',
        description: msg,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241610]/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-[#FFFFFF]/92 p-2 text-[#6E5649] shadow-sm transition-colors hover:bg-[#F4ECE2] hover:text-[#241610]"
          aria-label="Tutup detail produk"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[16/10] w-full bg-[#F4ECE2] sm:aspect-[4/3] md:aspect-auto md:h-full">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-col justify-between p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F4ECE2] px-3 py-1 text-xs font-semibold text-[#6E5649]">
                {product.category}
              </span>
              {product.stock <= 0 ? (
                <span className="rounded-full bg-[#FEECEB] px-3 py-1 text-xs font-semibold text-[#B91C1C]">
                  Habis
                </span>
              ) : (
                <span className="rounded-full bg-[#EBF5EF] px-3 py-1 text-xs font-semibold text-[#2D6A4F]">
                  Stok tersedia: {product.stock}
                </span>
              )}
            </div>

            <h2
              id="product-modal-title"
              className="font-display mt-3 text-xl font-bold text-[#241610] sm:text-2xl"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-2xl font-extrabold text-[#B85024] tabular-nums">
              {formatIDR(product.price)}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#6E5649]">
              {product.description}
            </p>

            {!isAdminMode && inCartQty > 0 && (
              <p className="mt-3 text-xs font-medium text-[#B85024]">
                Sudah ada {inCartQty} di keranjang ({remainingStock} lagi
                tersedia).
              </p>
            )}
          </div>

          <div className="mt-6 border-t border-[#E7DDD2] pt-5">
            {isAdminMode ? (
              <button
                type="button"
                onClick={() => {
                  setRole('customer');
                  toast({
                    type: 'info',
                    title: 'Beralih ke Mode Pelanggan',
                    description: 'Kamu sekarang bisa memesan kue ini.',
                  });
                }}
                className="w-full rounded-xl bg-[#241610] px-4 py-2.5 text-sm font-semibold text-[#FAF5EE] transition-colors hover:bg-[#3B261C]"
              >
                Ubah ke Pelanggan untuk Memesan
              </button>
            ) : remainingStock > 0 ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#241610]">
                    Jumlah
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-2 text-[#6E5649] hover:text-[#241610] disabled:opacity-40"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-semibold text-[#241610] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(remainingStock, q + 1))
                      }
                      disabled={quantity >= remainingStock}
                      className="p-2 text-[#6E5649] hover:text-[#241610] disabled:opacity-40"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B85024] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Tambah ke Keranjang · {formatIDR(product.price * quantity)}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-[#F4ECE2] px-4 py-2.5 text-sm font-semibold text-[#9C8476]"
              >
                {product.stock <= 0
                  ? 'Stok Habis Hari Ini'
                  : 'Stok Maksimal Sudah di Keranjang'}
              </button>
            )}

            {statusMessage && (
              <div
                className={`mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium ${
                  statusMessage.type === 'success'
                    ? 'bg-[#EBF5EF] text-[#2D6A4F]'
                    : 'bg-[#FEECEB] text-[#B91C1C]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {statusMessage.type === 'success' ? (
                    <Check className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  {statusMessage.text}
                </span>
                {statusMessage.type === 'success' && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openDrawer();
                    }}
                    className="font-bold underline hover:no-underline"
                  >
                    Lihat Keranjang
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
