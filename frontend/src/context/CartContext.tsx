'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import type { CartItem, Order, Product } from '@/types';
import {
  addItemToCart,
  calculateCartTotals,
  reconcileCartWithProducts,
  removeCartItem,
  updateCartItemQty,
  type CartActionResult,
} from '@/lib/cartLogic';

const STORAGE_KEY = 'dapurmama_cart_v1';
const EMPTY_CART: CartItem[] = [];

export type { CartActionResult };

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  isDrawerOpen: boolean;
  lastOrder: Order | null;
  totalItems: number;
  subtotal: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  setLastOrder: (order: Order | null) => void;
  getItemQuantity: (productId: number) => number;
  addItem: (product: Product, quantity?: number) => CartActionResult;
  updateQuantity: (productId: number, quantity: number) => CartActionResult;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  syncProducts: (products: Product[]) => void;
}

let cachedItems: CartItem[] | null = null;
const listeners = new Set<() => void>();

function readStorage(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_CART;
  if (cachedItems !== null) return cachedItems;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedItems = parsed.filter(
          (item): item is CartItem =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.productId === 'number' &&
            typeof item.quantity === 'number' &&
            item.quantity > 0 &&
            typeof item.price === 'number' &&
            typeof item.stock === 'number'
        );
        return cachedItems;
      }
    }
  } catch {
    // Abaikan payload localStorage yang rusak
  }
  cachedItems = EMPTY_CART;
  return cachedItems;
}

function updateCartStore(updater: (prev: CartItem[]) => CartItem[]): void {
  const prev = readStorage();
  const next = updater(prev);
  if (next === prev) return;
  cachedItems = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Abaikan error kuota storage
  }
  listeners.forEach((listener) => listener());
}

function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedItems = null;
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

const emptySubscribe = () => () => {};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    readStorage,
    () => EMPTY_CART
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const getItemQuantity = useCallback(
    (productId: number) => {
      return items.find((item) => item.productId === productId)?.quantity ?? 0;
    },
    [items]
  );

  const addItem = useCallback(
    (product: Product, quantity = 1): CartActionResult => {
      let actionResult: CartActionResult = { ok: true };
      updateCartStore((prev) => {
        const outcome = addItemToCart(prev, product, quantity);
        actionResult = outcome.result;
        return outcome.items;
      });
      return actionResult;
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: number, quantity: number): CartActionResult => {
      let actionResult: CartActionResult = { ok: true };
      updateCartStore((prev) => {
        const outcome = updateCartItemQty(prev, productId, quantity);
        actionResult = outcome.result;
        return outcome.items;
      });
      return actionResult;
    },
    []
  );

  const removeItem = useCallback((productId: number) => {
    updateCartStore((prev) => removeCartItem(prev, productId));
  }, []);

  const clearCart = useCallback(() => {
    updateCartStore(() => EMPTY_CART);
  }, []);

  const syncProducts = useCallback((products: Product[]) => {
    updateCartStore((prev) => reconcileCartWithProducts(prev, products));
  }, []);

  const { totalItems, subtotal } = useMemo(
    () => calculateCartTotals(items),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      isDrawerOpen,
      lastOrder,
      totalItems,
      subtotal,
      openDrawer,
      closeDrawer,
      setLastOrder,
      getItemQuantity,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncProducts,
    }),
    [
      items,
      isHydrated,
      isDrawerOpen,
      lastOrder,
      totalItems,
      subtotal,
      openDrawer,
      closeDrawer,
      getItemQuantity,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncProducts,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
