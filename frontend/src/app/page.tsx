import React, { Suspense } from 'react';
import { connection } from 'next/server';
import type { Product } from '@/types';
import { getProducts } from '@/lib/api';
import { CatalogClient } from '@/components/CatalogClient';

async function CatalogServerData() {
  await connection();

  let initialProducts: Product[] = [];
  let initialCategories: string[] = [];
  let initialError: string | null = null;

  try {
    const response = await getProducts({ sort: 'newest' });
    initialProducts = response.data;
    initialCategories = response.meta.categories;
  } catch {
    initialError =
      'Gagal memuat katalog kue dari server. Pastikan backend Laravel sedang berjalan.';
  }

  return (
    <CatalogClient
      initialProducts={initialProducts}
      initialCategories={initialCategories}
      initialError={initialError}
    />
  );
}

function CatalogFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-48 w-full animate-pulse rounded-2xl bg-[#F4ECE2]" />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-72 animate-pulse rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF]"
          />
        ))}
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogServerData />
    </Suspense>
  );
}
