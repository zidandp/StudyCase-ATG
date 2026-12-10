'use client';

import React from 'react';
import { Plus, Minus } from 'lucide-react';
import type { Product } from '@/types';
import { formatIDR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useUserRole } from '@/context/UserRoleContext';
import { useToast } from '@/context/ToastContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const { role, isHydrated: roleHydrated } = useUserRole();
  const { toast } = useToast();

  const isAdminMode = roleHydrated && role === 'admin';
  const inCartQty = getItemQuantity(product.id);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= 5;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAdminMode) {
      toast({
        type: 'info',
        title: 'Mode Admin sedang aktif',
        description: 'Ubah ke Mode Pelanggan di kanan atas untuk memesan kue.',
      });
      return;
    }

    const res = addItem(product, 1);
    if (res.ok) {
      toast({
        type: 'success',
        title: 'Ditambahkan ke keranjang',
        description: product.name,
      });
    } else {
      toast({
        type: 'warning',
        title: 'Stok tidak mencukupi',
        description: res.message,
      });
    }
  };

  const handleStep = (e: React.MouseEvent, nextQty: number) => {
    e.stopPropagation();
    const res = updateQuantity(product.id, nextQty);
    if (!res.ok) {
      toast({
        type: 'warning',
        title: 'Batas stok tercapai',
        description: res.message,
      });
      return;
    }
    if (nextQty <= 0) {
      toast({
        type: 'info',
        title: 'Dihapus dari keranjang',
        description: product.name,
      });
    }
  };

  return (
    <article className="group flex flex-row overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] transition-all duration-200 hover:border-[#D5C6B6] hover:shadow-md sm:flex-col sm:hover:-translate-y-0.5">
      {/* Mobile: compact square food-delivery thumbnail | Desktop: 4:3 editorial photo */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative m-2.5 h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F4ECE2] text-left focus:outline-none sm:m-0 sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-none"
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
            isOutOfStock ? 'opacity-65 grayscale-[25%]' : ''
          }`}
        />

        {isOutOfStock ? (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#B91C1C] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs sm:left-auto sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
            Habis
          </span>
        ) : isLowStock ? (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#A16207] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs sm:left-auto sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
            Sisa {product.stock}
          </span>
        ) : null}
      </button>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-2.5 pl-0.5 pr-3 sm:p-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E5649] sm:text-[11px]">
            {product.category}
          </span>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className="mt-0.5 block w-full text-left focus:outline-none sm:mt-1"
          >
            <h3 className="line-clamp-1 text-sm font-bold text-[#241610] transition-colors group-hover:text-[#B85024] sm:text-base">
              {product.name}
            </h3>
          </button>

          <p className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-[#6E5649] sm:mt-1.5 sm:line-clamp-2 sm:text-sm">
            {product.description}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 sm:mt-4 sm:border-t sm:border-[#F4ECE2] sm:pt-3.5">
          <div>
            <p className="text-sm font-bold text-[#241610] tabular-nums sm:text-base">
              {formatIDR(product.price)}
            </p>
            <p className="text-[10px] text-[#6E5649] sm:text-[11px]">
              {isOutOfStock ? 'Stok habis' : `Stok ${product.stock}`}
            </p>
          </div>

          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="cursor-not-allowed rounded-xl bg-[#F4ECE2] px-3 py-1.5 text-xs font-semibold text-[#9C8476] sm:px-3.5 sm:py-2"
            >
              Habis
            </button>
          ) : !isAdminMode && inCartQty > 0 ? (
            <div
              className="inline-flex items-center rounded-xl border border-[#B85024]/30 bg-[#FDF3EE]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={(e) => handleStep(e, inCartQty - 1)}
                className="p-1.5 text-[#983E18] hover:text-[#241610] sm:p-2"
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
                className="p-1.5 text-[#983E18] hover:text-[#241610] disabled:opacity-40 sm:p-2"
                aria-label={`Tambah ${product.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors active:scale-[0.98] sm:gap-1.5 sm:px-3.5 sm:py-2 ${
                isAdminMode
                  ? 'border border-[#E7DDD2] bg-[#FAF5EE] text-[#6E5649] hover:bg-[#F4ECE2]'
                  : 'bg-[#B85024] text-white hover:bg-[#983E18]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
