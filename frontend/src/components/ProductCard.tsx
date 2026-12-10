'use client';

import React, { useState } from 'react';
import { Plus, Check, AlertCircle } from 'lucide-react';
import type { Product } from '@/types';
import { formatIDR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addItem, getItemQuantity } = useCart();
  const [feedback, setFeedback] = useState<{
    type: 'added' | 'error';
    message?: string;
  } | null>(null);

  const inCartQty = getItemQuantity(product.id);
  const isOutOfStock = product.stock <= 0;
  const isAtStockLimit = !isOutOfStock && inCartQty >= product.stock;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const res = addItem(product, 1);
    if (res.ok) {
      setFeedback({ type: 'added' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
    window.setTimeout(() => setFeedback(null), 1800);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9C2B0] hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EBE0] text-left focus:outline-none"
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#FFFDF9]/92 px-2.5 py-1 text-xs font-semibold text-[#5C4033] shadow-xs backdrop-blur-sm">
          {product.category}
        </span>

        {isOutOfStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-[#BE123C]/95 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
            Habis
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute right-3 top-3 rounded-full bg-[#B45309]/95 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
            Sisa {product.stock}
          </span>
        ) : (
          <span className="absolute right-3 top-3 rounded-full bg-[#2F6F4E]/92 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
            Stok: {product.stock}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left focus:outline-none"
        >
          <h3 className="line-clamp-1 text-base font-bold text-[#2C1810] transition-colors group-hover:text-[#C25E28]">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#6B4F43]">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F3E7DB] pt-3">
          <div>
            <p className="text-base font-bold text-[#2C1810]">
              {formatIDR(product.price)}
            </p>
            {inCartQty > 0 && (
              <p className="text-xs font-medium text-[#C25E28]">
                {inCartQty} di keranjang
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock || isAtStockLimit}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              isOutOfStock || isAtStockLimit
                ? 'cursor-not-allowed bg-[#F3E7DB] text-[#9C7B6B]'
                : feedback?.type === 'added'
                ? 'bg-[#2F6F4E] text-white'
                : 'bg-[#C25E28] text-white shadow-xs hover:bg-[#A44B1D] active:scale-[0.97]'
            }`}
          >
            {isOutOfStock ? (
              'Habis'
            ) : isAtStockLimit ? (
              'Stok Maks'
            ) : feedback?.type === 'added' ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Ditambahkan
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </>
            )}
          </button>
        </div>

        {feedback?.type === 'error' && feedback.message && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#BE123C]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {feedback.message}
          </p>
        )}
      </div>
    </article>
  );
}
