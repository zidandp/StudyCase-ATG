'use client';

import React, { useState } from 'react';
import { Plus, Minus, AlertCircle } from 'lucide-react';
import type { Product } from '@/types';
import { formatIDR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inCartQty = getItemQuantity(product.id);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= 5;

  const showError = (msg?: string) => {
    if (!msg) return;
    setErrorMsg(msg);
    window.setTimeout(() => setErrorMsg(null), 2000);
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = addItem(product, 1);
    if (!res.ok) showError(res.message);
  };

  const handleStep = (e: React.MouseEvent, nextQty: number) => {
    e.stopPropagation();
    const res = updateQuantity(product.id, nextQty);
    if (!res.ok) showError(res.message);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D5C6B6] hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4ECE2] text-left focus:outline-none"
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
            isOutOfStock ? 'opacity-65 grayscale-[25%]' : ''
          }`}
        />

        {isOutOfStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-[#B91C1C] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
            Habis
          </span>
        ) : isLowStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-[#A16207] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
            Sisa {product.stock}
          </span>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5649]">
          {product.category}
        </span>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left focus:outline-none"
        >
          <h3 className="line-clamp-1 text-base font-bold text-[#241610] transition-colors group-hover:text-[#B85024]">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#6E5649]">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F4ECE2] pt-3.5">
          <div>
            <p className="text-base font-bold text-[#241610] tabular-nums">
              {formatIDR(product.price)}
            </p>
            <p className="text-[11px] text-[#6E5649]">
              {isOutOfStock ? 'Stok habis' : `Stok tersedia ${product.stock}`}
            </p>
          </div>

          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-xl bg-[#F4ECE2] px-3.5 py-2 text-xs font-semibold text-[#9C8476]"
            >
              Habis
            </button>
          ) : inCartQty > 0 ? (
            <div
              className="inline-flex items-center rounded-xl border border-[#B85024]/30 bg-[#FDF3EE]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={(e) => handleStep(e, inCartQty - 1)}
                className="p-2 text-[#983E18] hover:text-[#241610]"
                aria-label={`Kurangi ${product.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-6 text-center text-xs font-bold text-[#241610] tabular-nums">
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={(e) => handleStep(e, inCartQty + 1)}
                disabled={inCartQty >= product.stock}
                className="p-2 text-[#983E18] hover:text-[#241610] disabled:opacity-40"
                aria-label={`Tambah ${product.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B85024] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#983E18] active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" />
              Keranjang
            </button>
          )}
        </div>

        {errorMsg && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {errorMsg}
          </p>
        )}
      </div>
    </article>
  );
}
