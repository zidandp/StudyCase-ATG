'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { ProductImage } from '@/components/ProductImage';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { OrderDetailModal } from '@/components/admin/OrderDetailModal';

type AdminTab = 'products' | 'orders';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  }, []);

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
    } else {
      const res = await createProduct(payload);
      setProducts((prev) => [res.data, ...prev]);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#2C1810]">
            Dashboard DapurMama
          </h1>
          <p className="mt-1 text-sm text-[#6B4F43]">
            Kelola stok menu kue (CRUD) dan pantau pesanan pelanggan masuk.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C25E28] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A44B1D]"
        >
          <Plus className="h-4 w-4" />
          Tambah Kue
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6B4F43]">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Total Produk
            </span>
            <Cookie className="h-4 w-4 text-[#C25E28]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6B4F43]">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Stok Menipis / Habis
            </span>
            <AlertTriangle className="h-4 w-4 text-[#B45309]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.lowOrEmpty}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6B4F43]">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Total Pesanan
            </span>
            <ReceiptText className="h-4 w-4 text-[#2F6F4E]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {stats.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#6B4F43]">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Total Omzet
            </span>
            <Wallet className="h-4 w-4 text-[#C25E28]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2C1810]">
            {formatIDR(stats.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-[#C25E28] text-white'
                : 'text-[#6B4F43] hover:text-[#2C1810]'
            }`}
          >
            Produk ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'bg-[#C25E28] text-white'
                : 'text-[#6B4F43] hover:text-[#2C1810]'
            }`}
          >
            Pesanan ({orders.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C7B6B]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter nama atau kategori..."
              className="w-full rounded-xl border border-[#EBDCD0] bg-[#FFFDF9] py-2 pl-9 pr-3 text-sm text-[#2C1810] placeholder:text-[#9C7B6B] focus:border-[#C25E28] focus:outline-none"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-[#FECDD3] bg-[#FFE4E6] px-4 py-3 text-sm font-medium text-[#BE123C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] py-16 text-[#6B4F43]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : activeTab === 'products' ? (
        <div className="overflow-hidden rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBDCD0] bg-[#FDF8F3] text-xs font-semibold uppercase tracking-wide text-[#6B4F43]">
                <tr>
                  <th className="px-5 py-3.5">Produk</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Harga</th>
                  <th className="px-5 py-3.5">Stok</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E7DB]">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-[#6B4F43]"
                    >
                      Tidak ada produk yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-[#FDF8F3]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#F5EBE0]">
                            <ProductImage
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#2C1810]">
                              {product.name}
                            </p>
                            <p className="line-clamp-1 max-w-xs text-xs text-[#6B4F43]">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#FDF0E6] px-2.5 py-1 text-xs font-medium text-[#A44B1D]">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#2C1810]">
                        {formatIDR(product.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        {product.stock <= 0 ? (
                          <span className="rounded-full bg-[#FFE4E6] px-2.5 py-1 text-xs font-semibold text-[#BE123C]">
                            Habis
                          </span>
                        ) : product.stock <= 5 ? (
                          <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
                            Menipis ({product.stock})
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#EBF5EF] px-2.5 py-1 text-xs font-semibold text-[#2F6F4E]">
                            {product.stock}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setIsFormOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EBDCD0] px-2.5 py-1.5 text-xs font-semibold text-[#5C4033] hover:bg-[#F7EDE3]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#FECDD3] px-2.5 py-1.5 text-xs font-semibold text-[#BE123C] hover:bg-[#FFE4E6]"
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
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBDCD0] bg-[#FDF8F3] text-xs font-semibold uppercase tracking-wide text-[#6B4F43]">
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
              <tbody className="divide-y divide-[#F3E7DB]">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-[#6B4F43]"
                    >
                      Belum ada pesanan masuk.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[#FDF8F3]"
                    >
                      <td className="px-5 py-3.5 font-bold text-[#2C1810]">
                        {order.order_number}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#2C1810]">
                          {order.customer_name}
                        </p>
                        {order.customer_email && (
                          <p className="text-xs text-[#6B4F43]">
                            {order.customer_email}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#6B4F43]">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-[#5C4033]">
                        {order.total_items} pcs
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#C25E28]">
                        {formatIDR(order.total_amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#EBF5EF] px-2.5 py-1 text-xs font-semibold capitalize text-[#2F6F4E]">
                          {order.status === 'completed' ? 'Selesai' : order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EBDCD0] px-3 py-1.5 text-xs font-semibold text-[#5C4033] hover:bg-[#F7EDE3]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1810]/60 p-4 backdrop-blur-xs"
          onClick={() => !isDeleting && setDeletingProduct(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#EBDCD0] bg-[#FFFDF9] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#2C1810]">
              Hapus Produk Kue?
            </h3>
            <p className="mt-2 text-sm text-[#6B4F43]">
              Yakin ingin menghapus{' '}
              <span className="font-semibold text-[#2C1810]">
                {deletingProduct.name}
              </span>
              ? Catatan pesanan lama yang pernah membeli kue ini tetap aman.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
                className="rounded-xl border border-[#EBDCD0] px-4 py-2 text-sm font-semibold text-[#5C4033] hover:bg-[#F7EDE3]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#BE123C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9F1239] disabled:opacity-60"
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
