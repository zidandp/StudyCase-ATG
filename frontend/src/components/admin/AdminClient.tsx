'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Pencil,
  Trash2,
  Cookie,
  ReceiptText,
  AlertTriangle,
  Wallet,
  Eye,
  Search,
  Loader2,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { Order, Product, ProductFormPayload } from '@/types';
import {
  createProduct,
  deleteProduct,
  getOrders,
  getProducts,
  updateProduct,
} from '@/lib/api';
import { formatDate, formatIDR } from '@/lib/format';
import { useUserRole } from '@/context/UserRoleContext';
import { useToast } from '@/context/ToastContext';
import { ProductImage } from '@/components/ProductImage';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { OrderDetailModal } from '@/components/admin/OrderDetailModal';

type AdminTab = 'products' | 'orders';

interface AdminClientProps {
  initialProducts: Product[];
  initialOrders: Order[];
  initialError?: string | null;
}

export function AdminClient({
  initialProducts,
  initialOrders,
  initialError = null,
}: AdminClientProps) {
  const router = useRouter();
  const { role, setRole, isHydrated } = useUserRole();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(
    initialProducts.length === 0 && !initialError
  );
  const [error, setError] = useState<string | null>(initialError);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const refreshAdminData = useCallback(async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        getProducts({ sort: 'newest' }),
        getOrders(),
      ]);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setError(null);
    } catch {
      setError(
        'Gagal memuat data toko. Pastikan backend Laravel sedang berjalan.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      initialProducts.length > 0 ||
      initialOrders.length > 0 ||
      initialError
    ) {
      return;
    }
    let active = true;
    Promise.all([getProducts({ sort: 'newest' }), getOrders()])
      .then(([productsRes, ordersRes]) => {
        if (!active) return;
        setProducts(productsRes.data);
        setOrders(ordersRes.data);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Gagal memuat data toko. Pastikan backend Laravel sedang berjalan.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialProducts.length, initialOrders.length, initialError]);

  useEffect(() => {
    const handleOrderPlaced = () => {
      refreshAdminData();
    };
    window.addEventListener('minishop:order-placed', handleOrderPlaced);
    return () =>
      window.removeEventListener('minishop:order-placed', handleOrderPlaced);
  }, [refreshAdminData]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  const stats = useMemo(() => {
    const lowOrEmpty = products.filter((p) => p.stock <= 5).length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
    return {
      totalProducts: products.length,
      lowOrEmpty,
      totalOrders: orders.length,
      totalRevenue,
    };
  }, [products, orders]);

  const handleSaveProduct = async (
    payload: ProductFormPayload,
    editingId?: number
  ) => {
    if (editingId) {
      const res = await updateProduct(editingId, payload);
      setProducts((prev) =>
        prev.map((p) => (p.id === editingId ? res.data : p))
      );
      toast({
        type: 'success',
        title: 'Perubahan produk disimpan',
        description: res.data.name,
      });
    } else {
      const res = await createProduct(payload);
      setProducts((prev) => [res.data, ...prev]);
      toast({
        type: 'success',
        title: 'Menu kue berhasil ditambahkan',
        description: res.data.name,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    const targetName = deletingProduct.name;
    setIsDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
      toast({
        type: 'info',
        title: 'Produk berhasil dihapus',
        description: targetName,
      });
    } catch {
      toast({
        type: 'error',
        title: 'Gagal menghapus produk',
        description: 'Silakan coba lagi beberapa saat.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSwitchToCustomer = () => {
    setRole('customer');
    toast({
      type: 'info',
      title: 'Beralih ke Mode Pelanggan',
      description: 'Kamu sekarang bisa memesan kue dari katalog.',
    });
    router.push('/');
  };

  if (isHydrated && role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF3EE] text-[#B85024]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-xl font-bold text-[#241610]">
            Mode Admin Diperlukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6E5649]">
            Saat ini profil aktif adalah <strong>Pelanggan</strong>. Beralih ke
            peran <strong>Admin</strong> untuk mengelola stok kue dan melihat
            daftar pesanan.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                toast({
                  type: 'info',
                  title: 'Beralih ke Mode Admin',
                  description: 'Kamu sekarang berada di halaman Kelola Produk.',
                });
              }}
              className="rounded-xl bg-[#B85024] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#983E18]"
            >
              Masuk sebagai Admin
            </button>
            <Link
              href="/"
              className="rounded-xl border border-[#E7DDD2] bg-[#FAF5EE] px-5 py-2.5 text-sm font-semibold text-[#241610] transition-colors hover:bg-[#F4ECE2]"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E7DDD2] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B85024]">
            Mode Admin · Kelola Produk &amp; Pesanan
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#241610] sm:text-3xl">
            Dashboard DapurMama
          </h1>
          <p className="mt-1 text-sm text-[#6E5649]">
            Tambah, edit, atau hapus menu kue dan pantau pesanan pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwitchToCustomer}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-semibold text-[#241610] transition-colors hover:bg-[#F4ECE2] sm:text-sm"
          >
            <User className="h-4 w-4 text-[#6E5649]" />
            Ubah ke Pelanggan
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85024] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#983E18] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Tambah Kue
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 md:mb-8 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6E5649]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Total Produk
            </span>
            <Cookie className="h-4 w-4 text-[#B85024]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#241610] tabular-nums">
            {stats.totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6E5649]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Stok Menipis
            </span>
            <AlertTriangle className="h-4 w-4 text-[#A16207]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#241610] tabular-nums">
            {stats.lowOrEmpty}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6E5649]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Total Pesanan
            </span>
            <ReceiptText className="h-4 w-4 text-[#2D6A4F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#241610] tabular-nums">
            {stats.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6E5649]">
            <span className="text-[11px] font-semibold uppercase tracking-wide">
              Total Omzet
            </span>
            <Wallet className="h-4 w-4 text-[#B85024]" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-[#241610] tabular-nums sm:text-2xl">
            {formatIDR(stats.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-[#241610] text-[#FAF5EE]'
                : 'text-[#6E5649] hover:text-[#241610]'
            }`}
          >
            Kelola Produk ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'bg-[#241610] text-[#FAF5EE]'
                : 'text-[#6E5649] hover:text-[#241610]'
            }`}
          >
            Daftar Pesanan ({orders.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C8476]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter nama atau kategori..."
              className="w-full rounded-xl border border-[#E7DDD2] bg-[#FFFFFF] py-2 pl-9 pr-3 text-sm text-[#241610] placeholder:text-[#9C8476] focus:border-[#B85024] focus:outline-none"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-[#F6C8C5] bg-[#FEECEB] px-4 py-3 text-sm font-medium text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] py-16 text-[#6E5649]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : activeTab === 'products' ? (
        <>
          <div className="space-y-3 md:hidden">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E5649]">
                Tidak ada produk yang cocok dengan filter.
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F4ECE2]">
                      <ProductImage
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5649]">
                        {product.category}
                      </p>
                      <p className="truncate text-sm font-bold text-[#241610]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#B85024] tabular-nums">
                        {formatIDR(product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F4ECE2] pt-3">
                    <StockBadge stock={product.stock} />
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(product);
                          setIsFormOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7DDD2] px-2.5 py-1.5 text-xs font-semibold text-[#241610]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProduct(product)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#F6C8C5] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7DDD2] bg-[#FAF5EE] text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                  <tr>
                    <th className="px-5 py-3.5">Produk</th>
                    <th className="px-5 py-3.5">Kategori</th>
                    <th className="px-5 py-3.5">Harga</th>
                    <th className="px-5 py-3.5">Stok</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4ECE2]">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-sm text-[#6E5649]"
                      >
                        Tidak ada produk yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-[#FAF5EE]/60"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#F4ECE2]">
                              <ProductImage
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#241610]">
                                {product.name}
                              </p>
                              <p className="line-clamp-1 max-w-xs text-xs text-[#6E5649]">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-[#F4ECE2] px-2.5 py-1 text-xs font-medium text-[#6E5649]">
                            {product.category}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#241610] tabular-nums">
                          {formatIDR(product.price)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StockBadge stock={product.stock} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(product);
                                setIsFormOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E7DDD2] px-2.5 py-1.5 text-xs font-semibold text-[#241610] hover:bg-[#FAF5EE]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProduct(product)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#F6C8C5] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEECEB]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-8 text-center text-sm text-[#6E5649]">
                Belum ada pesanan masuk.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#241610]">
                      {order.order_number}
                    </span>
                    <span className="rounded-full bg-[#EBF5EF] px-2.5 py-0.5 text-xs font-semibold text-[#2D6A4F]">
                      {order.status === 'completed' ? 'Selesai' : order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#241610]">
                    {order.customer_name}
                  </p>
                  <p className="text-xs text-[#6E5649]">
                    {formatDate(order.created_at)} · {order.total_items} pcs
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#F4ECE2] pt-3">
                    <span className="text-sm font-bold text-[#B85024] tabular-nums">
                      {formatIDR(order.total_amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DDD2] px-3 py-1.5 text-xs font-semibold text-[#241610]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Detail
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7DDD2] bg-[#FAF5EE] text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                  <tr>
                    <th className="px-5 py-3.5">No. Pesanan</th>
                    <th className="px-5 py-3.5">Pemesan</th>
                    <th className="px-5 py-3.5">Tanggal</th>
                    <th className="px-5 py-3.5">Jumlah</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4ECE2]">
                  {orders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-10 text-center text-sm text-[#6E5649]"
                      >
                        Belum ada pesanan masuk.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-[#FAF5EE]/60"
                      >
                        <td className="px-5 py-3.5 font-bold text-[#241610]">
                          {order.order_number}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#241610]">
                            {order.customer_name}
                          </p>
                          {order.customer_email && (
                            <p className="text-xs text-[#6E5649]">
                              {order.customer_email}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#6E5649]">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-3.5 text-[#241610] tabular-nums">
                          {order.total_items} pcs
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#B85024] tabular-nums">
                          {formatIDR(order.total_amount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-full bg-[#EBF5EF] px-2.5 py-1 text-xs font-semibold capitalize text-[#2D6A4F]">
                            {order.status === 'completed'
                              ? 'Selesai'
                              : order.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DDD2] px-3 py-1.5 text-xs font-semibold text-[#241610] hover:bg-[#FAF5EE]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <ProductFormModal
        isOpen={isFormOpen}
        editingProduct={editingProduct}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveProduct}
      />

      <OrderDetailModal
        orderId={selectedOrder?.id ?? null}
        initialOrder={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />

      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241610]/55 p-4 backdrop-blur-xs"
          onClick={() => !isDeleting && setDeletingProduct(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#241610]">
              Hapus Produk Kue?
            </h3>
            <p className="mt-2 text-sm text-[#6E5649]">
              Yakin ingin menghapus{' '}
              <span className="font-semibold text-[#241610]">
                {deletingProduct.name}
              </span>
              ? Catatan pesanan lama yang pernah membeli kue ini tetap aman.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
                className="rounded-xl border border-[#E7DDD2] px-4 py-2 text-sm font-semibold text-[#241610] hover:bg-[#FAF5EE]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="rounded-full bg-[#FEECEB] px-2.5 py-1 text-xs font-semibold text-[#B91C1C]">
        Habis
      </span>
    );
  }
  if (stock <= 5) {
    return (
      <span className="rounded-full bg-[#FEF7E0] px-2.5 py-1 text-xs font-semibold text-[#A16207]">
        Menipis ({stock})
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[#EBF5EF] px-2.5 py-1 text-xs font-semibold text-[#2D6A4F] tabular-nums">
      {stock}
    </span>
  );
}
