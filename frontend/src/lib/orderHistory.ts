'use client';

import { useSyncExternalStore } from 'react';
import type { Order } from '../types/index.ts';

const ORDER_HISTORY_KEY = 'dapurmama_customer_orders_v1';
const EMPTY_ORDERS: Order[] = [];
const MAX_LOCAL_ORDERS = 50;

let cachedOrders: Order[] | null = null;
const listeners = new Set<() => void>();

export function appendCustomerOrder(orders: Order[], order: Order): Order[] {
  const filtered = orders.filter((existing) => existing.id !== order.id);
  return [order, ...filtered].slice(0, MAX_LOCAL_ORDERS);
}

function readOrderHistory(): Order[] {
  if (typeof window === 'undefined') return EMPTY_ORDERS;
  if (cachedOrders !== null) return cachedOrders;

  try {
    const raw = window.localStorage.getItem(ORDER_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedOrders = parsed.filter(
          (entry): entry is Order =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof entry.id === 'number' &&
            typeof entry.order_number === 'string' &&
            Array.isArray(entry.items)
        );
        return cachedOrders;
      }
    }
  } catch {
    // Ignore malformed localStorage payload
  }

  cachedOrders = EMPTY_ORDERS;
  return cachedOrders;
}

function writeOrderHistory(next: Order[]): void {
  cachedOrders = next;
  try {
    window.localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

export function saveCustomerOrder(order: Order): void {
  const current = readOrderHistory();
  writeOrderHistory(appendCustomerOrder(current, order));
}

export function clearCustomerOrders(): void {
  writeOrderHistory(EMPTY_ORDERS);
}

function subscribeOrders(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ORDER_HISTORY_KEY) {
      cachedOrders = null;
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

export function useCustomerOrders(): Order[] {
  return useSyncExternalStore(
    subscribeOrders,
    readOrderHistory,
    () => EMPTY_ORDERS
  );
}
