'use client';

import React, { useEffect, useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import type { Product, ProductFormPayload } from '@/types';
import { ApiRequestError } from '@/lib/api';
import { ProductImage } from '../ProductImage';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSubmit: (payload: ProductFormPayload, editingId?: number) => Promise<void>;
}

const SUGGESTED_CATEGORIES = [
  'Kue Kering',
  'Cookies',
  'Cake & Brownies',
  'Hampers',
];

export function ProductFormModal({
  isOpen,
  editingProduct,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ProductFormModalContent
      key={editingProduct?.id ?? 'new'}
      editingProduct={editingProduct}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function ProductFormModalContent({
  editingProduct,
  onClose,
  onSubmit,
}: {
  editingProduct: Product | null;
  onClose: () => void;
  onSubmit: (payload: ProductFormPayload, editingId?: number) => Promise<void>;
}) {
  const [name, setName] = useState(editingProduct?.name ?? '');
  const [category, setCategory] = useState(
    editingProduct?.category ?? 'Kue Kering'
  );
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : ''
  );
  const [stock, setStock] = useState(
    editingProduct ? String(editingProduct.stock) : '10'
  );
  const [imageUrl, setImageUrl] = useState(editingProduct?.image_url ?? '');
  const [description, setDescription] = useState(
    editingProduct?.description ?? ''
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name.trim() || !category.trim() || !description.trim()) {
      setErrorMsg('Harap isi semua kolom wajib terlebih dahulu.');
      return;
    }

    if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
      setErrorMsg('Harga harus berupa bilangan bulat non-negatif.');
      return;
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setErrorMsg('Stok harus berupa bilangan bulat non-negatif.');
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          category: category.trim(),
          price: parsedPrice,
          stock: parsedStock,
          image_url: imageUrl.trim() ? imageUrl.trim() : null,
          description: description.trim(),
        },
        editingProduct?.id
      );
      onClose();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        const firstErr = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        setErrorMsg(firstErr || err.message);
      } else {
        setErrorMsg('Gagal menyimpan produk kue.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241610]/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E7DDD2] bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E7DDD2] px-6 py-4">
          <h2
            id="product-form-title"
            className="font-display text-lg font-bold text-[#241610]"
          >
            {editingProduct ? 'Edit Menu Kue' : 'Tambah Menu Kue Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6E5649] hover:bg-[#F4ECE2] hover:text-[#241610]"
            aria-label="Tutup form produk"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-h-[80vh] space-y-4 overflow-y-auto p-6"
        >
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-[#F6C8C5] bg-[#FEECEB] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
              Nama Kue / Produk *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="cth. Nastar Wisjman Premium (500g)"
              className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                Kategori *
              </label>
              <input
                type="text"
                required
                list="category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Kue Kering"
                className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <datalist id="category-suggestions">
                {SUGGESTED_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                Harga (IDR) *
              </label>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="135000"
                className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] tabular-nums focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                Stok *
              </label>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="15"
                className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] tabular-nums focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
              URL Foto Kue (opsional)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#E7DDD2] bg-[#F4ECE2]">
                <ProductImage
                  src={imageUrl.trim() || null}
                  alt="Pratinjau foto"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
              Deskripsi Singkat *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan bahan, berat/isi box, dan cita rasa kue..."
              className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#F4ECE2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E7DDD2] px-4 py-2 text-sm font-semibold text-[#241610] hover:bg-[#FAF5EE]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B85024] px-5 py-2 text-sm font-semibold text-white hover:bg-[#983E18] disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingProduct ? 'Simpan Perubahan' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
