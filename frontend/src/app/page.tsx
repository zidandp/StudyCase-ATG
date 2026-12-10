'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Cookie,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { Product } from '@/types';
import { getProducts } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';

export default function CatalogPage() {
  const { syncProducts } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadCatalog = useCallback(
    async (opts?: { showLoading?: boolean }) => {
      if (opts?.showLoading) {
        setLoading(true);
      }
      setError(null);
      try {
        const response = await getProducts({
          search: debouncedSearch,
          category: selectedCategory,
          sort: sortBy,
        });
        setProducts(response.data);
        setCategories(response.meta.categories);
        syncProducts(response.data);
      } catch {
        setError(
          'Gagal memuat katalog kue dari server. Pastikan backend Laravel sedang berjalan.'
        );
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, selectedCategory, sortBy, syncProducts]
  );

  useEffect(() => {
    let active = true;
    getProducts({
      search: debouncedSearch,
      category: selectedCategory,
      sort: sortBy,
    })
      .then((response) => {
        if (!active) return;
        setProducts(response.data);
        setCategories(response.meta.categories);
        setError(null);
        syncProducts(response.data);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Gagal memuat katalog kue dari server. Pastikan backend Laravel sedang berjalan.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory, sortBy, syncProducts]);

  useEffect(() => {
    const handleOrderPlaced = () => {
      loadCatalog();
    };
    window.addEventListener('minishop:order-placed', handleOrderPlaced);
    return () =>
      window.removeEventListener('minishop:order-placed', handleOrderPlaced);
  }, [loadCatalog]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8 overflow-hidden rounded-3xl border border-[#EBDCD0] bg-gradient-to-br from-[#3D2317] via-[#5C3320] to-[#A44B1D] px-6 py-8 text-[#FFFDF9] shadow-lg sm:px-10 sm:py-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#FDE8D7] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Toko Kue UMKM · Fresh dari Oven Rumahan
          </span>
          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
            Kue Rumahan Hangat, Dipanggang Segar Setiap Hari
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#F5DFCE] sm:text-base">
            Temukan nastar Wisjman, soft cookies lumer, brownies panggang,
            hingga hampers cantik DapurMama dengan stok harian terbaru.
          </p>
        </div>
      </section>

      <section className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C7B6B]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari kue atau cookies..."
            aria-label="Cari kue berdasarkan nama"
            className="w-full rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] py-2.5 pl-10 pr-4 text-sm text-[#2C1810] shadow-xs placeholder:text-[#9C7B6B] focus:border-[#C25E28] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter berdasarkan kategori"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#C25E28] text-white shadow-xs'
                  : 'border border-[#EBDCD0] bg-[#FFFDF9] text-[#6B4F43] hover:bg-[#F7EDE3]'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#C25E28] text-white shadow-xs'
                    : 'border border-[#EBDCD0] bg-[#FFFDF9] text-[#6B4F43] hover:bg-[#F7EDE3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] px-3 py-1.5 shadow-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#9C7B6B]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Urutkan produk"
              className="bg-transparent text-xs font-semibold text-[#5C4033] focus:outline-none"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Termurah</option>
              <option value="price_desc">Harga Termahal</option>
              <option value="name_asc">Nama A–Z</option>
            </select>
          </div>
        </div>
      </section>

      {error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFE4E6]/70 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#BE123C]">{error}</p>
          <button
            type="button"
            onClick={() => loadCatalog({ showLoading: true })}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#BE123C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9F1239]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-4"
            >
              <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[#F3E7DB]" />
              <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-[#F3E7DB]" />
              <div className="mt-2 h-3 w-full animate-pulse rounded bg-[#F7EDE3]" />
              <div className="mt-1.5 h-3 w-2/3 animate-pulse rounded bg-[#F7EDE3]" />
              <div className="mt-5 flex items-center justify-between">
                <div className="h-5 w-24 animate-pulse rounded bg-[#F3E7DB]" />
                <div className="h-8 w-24 animate-pulse rounded-xl bg-[#F3E7DB]" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D9C2B0] bg-[#FFFDF9] px-6 py-16 text-center">
          <Cookie className="h-12 w-12 text-[#C9B0A0]" />
          <h2 className="mt-4 text-base font-bold text-[#2C1810]">
            Kue tidak ditemukan
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#6B4F43]">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo; untuk
            melihat seluruh menu DapurMama.
          </p>
          {(searchInput || selectedCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setSelectedCategory('all');
              }}
              className="mt-4 rounded-xl bg-[#C25E28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A44B1D]"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
            />
          ))}
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
