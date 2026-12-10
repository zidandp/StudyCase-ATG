import React, { Suspense } from 'react';
import { connection } from 'next/server';
import type { Order, Product } from '@/types';
import { getOrders, getProducts } from '@/lib/api';
import { AdminClient } from '@/components/admin/AdminClient';

async function AdminServerData() {
  await connection();

  let initialProducts: Product[] = [];
  let initialOrders: Order[] = [];
  let initialError: string | null = null;

  try {
    const [productsRes, ordersRes] = await Promise.all([
      getProducts({ sort: 'newest' }),
      getOrders(),
    ]);
    initialProducts = productsRes.data;
    initialOrders = ordersRes.data;
  } catch {
    initialError =
      'Gagal memuat data toko. Pastikan backend Laravel sedang berjalan.';
  }

  return (
    <AdminClient
      initialProducts={initialProducts}
      initialOrders={initialOrders}
      initialError={initialError}
    />
  );
}

function AdminFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-24 w-full animate-pulse rounded-2xl bg-[#F4ECE2]" />
      <div className="mt-6 h-80 w-full animate-pulse rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF]" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminServerData />
    </Suspense>
  );
}
