import type { CartItem, Product } from '../types/index.ts';

export interface CartActionResult {
  ok: boolean;
  message?: string;
}

export function addItemToCart(
  items: CartItem[],
  product: Product,
  quantity = 1
): { items: CartItem[]; result: CartActionResult } {
  if (quantity < 1 || !Number.isInteger(quantity)) {
    return {
      items,
      result: { ok: false, message: 'Jumlah minimal harus 1 item.' },
    };
  }

  if (product.stock <= 0) {
    return {
      items,
      result: { ok: false, message: `${product.name} sedang habis.` },
    };
  }

  const existingIndex = items.findIndex((item) => item.productId === product.id);
  const currentQty = existingIndex === -1 ? 0 : items[existingIndex].quantity;
  const nextQty = currentQty + quantity;

  if (nextQty > product.stock) {
    return {
      items,
      result: {
        ok: false,
        message: `Tidak bisa melebihi stok tersedia (sisa ${product.stock}).`,
      },
    };
  }

  if (existingIndex === -1) {
    return {
      items: [
        ...items,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          category: product.category,
          stock: product.stock,
          image_url: product.image_url,
          quantity,
        },
      ],
      result: { ok: true },
    };
  }

  const updated = [...items];
  updated[existingIndex] = {
    ...updated[existingIndex],
    name: product.name,
    price: product.price,
    category: product.category,
    stock: product.stock,
    image_url: product.image_url,
    quantity: nextQty,
  };

  return { items: updated, result: { ok: true } };
}

export function updateCartItemQty(
  items: CartItem[],
  productId: number,
  quantity: number
): { items: CartItem[]; result: CartActionResult } {
  if (quantity <= 0) {
    return {
      items: removeCartItem(items, productId),
      result: { ok: true },
    };
  }

  const target = items.find((item) => item.productId === productId);
  if (!target) {
    return {
      items,
      result: { ok: false, message: 'Produk tidak ditemukan di keranjang.' },
    };
  }

  if (quantity > target.stock) {
    return {
      items,
      result: {
        ok: false,
        message: `Maksimal stok tersedia adalah ${target.stock}.`,
      },
    };
  }

  return {
    items: items.map((item) =>
      item.productId === productId ? { ...item, quantity } : item
    ),
    result: { ok: true },
  };
}

export function removeCartItem(items: CartItem[], productId: number): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

export function calculateCartTotals(items: CartItem[]): {
  totalItems: number;
  subtotal: number;
} {
  let totalItems = 0;
  let subtotal = 0;
  for (const item of items) {
    totalItems += item.quantity;
    subtotal += item.price * item.quantity;
  }
  return { totalItems, subtotal };
}

export function reconcileCartWithProducts(
  items: CartItem[],
  products: Product[]
): CartItem[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let changed = false;
  const next: CartItem[] = [];

  for (const item of items) {
    const latest = productMap.get(item.productId);
    if (!latest) {
      next.push(item);
      continue;
    }

    if (latest.stock <= 0) {
      changed = true;
      continue;
    }

    const clampedQty = Math.min(item.quantity, latest.stock);
    if (
      clampedQty !== item.quantity ||
      latest.price !== item.price ||
      latest.stock !== item.stock ||
      latest.name !== item.name ||
      latest.image_url !== item.image_url
    ) {
      changed = true;
      next.push({
        ...item,
        name: latest.name,
        price: latest.price,
        category: latest.category,
        stock: latest.stock,
        image_url: latest.image_url,
        quantity: clampedQty,
      });
    } else {
      next.push(item);
    }
  }

  return changed ? next : items;
}
