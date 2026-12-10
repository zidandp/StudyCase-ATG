'use client';

import React, { useEffect, useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import type { Product, ProductFormPayload } from '@/types';
import { ApiRequestError } from '@/lib/api';
import { formatIDR } from '@/lib/format';
import { ProductImage } from '../ProductImage';

const MAX_PRICE = 99_999_999;
const MAX_STOCK = 99_999;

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

function sanitizeBoundedDigits(raw: string, max: number): {
  value: string;
  capped: boolean;
} {
  const digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly === '') {
    return { value: '', capped: false };
  }
  const normalized = digitsOnly.replace(/^0+(?=\d)/, '');
  const numeric = Number(normalized);
  if (numeric > max) {
    return { value: String(max), capped: true };
  }
  return { value: normalized, capped: false };
}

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
  const [limitHint, setLimitHint] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handlePriceChange = (raw: string) => {
    const { value, capped } = sanitizeBoundedDigits(raw, MAX_PRICE);
    setPrice(value);
    if (capped) {
      setLimitHint(`Maksimal harga adalah ${formatIDR(MAX_PRICE)}.`);
    } else {
      setLimitHint(null);
    }
  };

  const handleStockChange = (raw: string) => {
    const { value, capped } = sanitizeBoundedDigits(raw, MAX_STOCK);
    setStock(value);
    if (capped) {
      setLimitHint(
        `Maksimal stok adalah ${MAX_STOCK.toLocaleString('id-ID')} pcs.`
      );
    } else {
      setLimitHint(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedPrice = price === '' ? NaN : Number(price);
    const parsedStock = stock === '' ? NaN : Number(stock);

    if (!name.trim() || !category.trim() || !description.trim()) {
      setErrorMsg('Harap isi semua kolom wajib terlebih dahulu.');
      return;
    }

    if (
      !Number.isInteger(parsedPrice) ||
      parsedPrice < 0 ||
      parsedPrice > MAX_PRICE
    ) {
      setErrorMsg(
        `Harga harus berupa angka bulat antara 0 sampai ${formatIDR(MAX_PRICE)}.`
      );
      return;
    }

    if (
      !Number.isInteger(parsedStock) ||
      parsedStock < 0 ||
      parsedStock > MAX_STOCK
    ) {
      setErrorMsg(
        `Stok harus berupa angka bulat antara 0 sampai ${MAX_STOCK.toLocaleString('id-ID')}.`
      );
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

          {limitHint && !errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#F3DFB2] bg-[#FEF7E0] px-3.5 py-2 text-xs font-medium text-[#A16207]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{limitHint}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
              Nama Kue / Produk *
            </label>
            <input
              type="text"
              required
              maxLength={255}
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
                maxLength={100}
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
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                maxLength={8}
                value={price}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="135000"
                className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] tabular-nums focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#6E5649]">
                {price !== ''
                  ? formatIDR(Number(price))
                  : 'Maks. Rp 99.999.999'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6E5649]">
                Stok *
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                maxLength={5}
                value={stock}
                onChange={(e) => handleStockChange(e.target.value)}
                placeholder="15"
                className="mt-1.5 w-full rounded-xl border border-[#E7DDD2] bg-[#FAF5EE]/40 px-3.5 py-2.5 text-sm text-[#241610] tabular-nums focus:border-[#B85024] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#6E5649]">
                Angka bulat, maks. 99.999
              </p>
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
              maxLength={2000}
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
