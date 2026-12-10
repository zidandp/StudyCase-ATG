'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, Cookie, RefreshCw } from 'lucide-react';
import type { Product } from '@/types';
import { getProducts } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';

interface CatalogClientProps {
  initialProducts: Product[];
  initialCategories: string[];
  initialError?: string | null;
}

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1000&q=80';

export function CatalogClient({
  initialProducts,
  initialCategories,
  initialError = null,
}: CatalogClientProps) {
  const { syncProducts } = useCart();

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const isFirstRender = useRef(true);

  useEffect(() => {
    syncProducts(initialProducts);
  }, [initialProducts, syncProducts]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 260);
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
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (initialProducts.length > 0 || initialError) {
        return;
      }
    }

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
  }, [
    debouncedSearch,
    selectedCategory,
    sortBy,
    syncProducts,
    initialProducts.length,
    initialError,
  ]);

  useEffect(() => {
    const handleOrderPlaced = () => {
      loadCatalog();
    };
    window.addEventListener('minishop:order-placed', handleOrderPlaced);
    return () =>
      window.removeEventListener('minishop:order-placed', handleOrderPlaced);
  }, [loadCatalog]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="mb-8 border-b border-[#E7DDD2] pb-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B85024]">
              DapurMama · Panggang Harian
            </p>
            <h1 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#241610] sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
              Kue rumahan hangat untuk setiap momen keluarga.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6E5649] sm:text-base">
              Nastar mentega Wisjman, soft cookies lumer, brownies sekat, dan
              hampers pilihan — dibuat segar dalam batch kecil setiap pagi.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#6E5649]">
              <span>{categories.length || 4} kategori pilihan</span>
              <span aria-hidden="true" className="text-[#D5C6B6]">
                •
              </span>
              <span>{products.length} menu tersedia di katalog</span>
              <span aria-hidden="true" className="text-[#D5C6B6]">
                •
              </span>
              <span>Stok diperbarui real-time</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-2 shadow-xs">
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#F4ECE2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMAGE_URL}
                  alt="Koleksi kue kering dan cookies DapurMama"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-2 pb-1 pt-2.5 text-xs text-[#6E5649]">
                <span className="font-medium text-[#241610]">
                  Nastar Wisjman &amp; Soft Cookies
                </span>
                <span>Batch Pagi</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C8476]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nastar, cookies, brownies..."
            aria-label="Cari kue berdasarkan nama"
            className="w-full rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#241610] placeholder:text-[#9C8476] focus:border-[#B85024] focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
          <div
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            role="group"
            aria-label="Filter berdasarkan kategori"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#241610] text-[#FAF5EE]'
                  : 'border border-[#E7DDD2] bg-[#FFFFFF] text-[#6E5649] hover:bg-[#F4ECE2]'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#241610] text-[#FAF5EE]'
                    : 'border border-[#E7DDD2] bg-[#FFFFFF] text-[#6E5649] hover:bg-[#F4ECE2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#9C8476]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Urutkan produk"
              className="bg-transparent text-xs font-semibold text-[#241610] focus:outline-none"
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#F6C8C5] bg-[#FEECEB]/75 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#B91C1C]">{error}</p>
          <button
            type="button"
            onClick={() => loadCatalog({ showLoading: true })}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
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
              className="overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4"
            >
              <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[#F4ECE2]" />
              <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-[#F4ECE2]" />
              <div className="mt-2 h-3 w-full animate-pulse rounded bg-[#FAF5EE]" />
              <div className="mt-5 flex items-center justify-between">
                <div className="h-5 w-24 animate-pulse rounded bg-[#F4ECE2]" />
                <div className="h-8 w-24 animate-pulse rounded-xl bg-[#F4ECE2]" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5C6B6] bg-[#FFFFFF] px-6 py-16 text-center">
          <Cookie className="h-12 w-12 text-[#C9B6A6]" />
          <h2 className="mt-4 text-base font-bold text-[#241610]">
            Kue tidak ditemukan
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#6E5649]">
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
              className="mt-4 rounded-xl bg-[#B85024] px-4 py-2 text-xs font-semibold text-white hover:bg-[#983E18]"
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
