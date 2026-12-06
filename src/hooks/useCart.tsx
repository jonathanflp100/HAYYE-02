import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '@/src/types';

const CART_STORAGE_KEY = 'hayye_cart_items';
const COUPON_STORAGE_KEY = 'hayye_cart_coupon';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  coupon: string;
  setCoupon: (code: string) => void;
  addItem: (productId: string, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Strictly sanitize to { product_id, qty }
    return parsed
      .filter(
        (item): item is CartItem =>
          Boolean(item) &&
          typeof item.product_id === 'string' &&
          typeof item.qty === 'number' &&
          Number.isInteger(item.qty) &&
          item.qty > 0
      )
      .map((item) => ({ product_id: item.product_id, qty: item.qty }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [coupon, setCouponState] = useState<string>(() => {
    try {
      return localStorage.getItem(COUPON_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const setCoupon = useCallback((code: string) => {
    const clean = code.trim();
    setCouponState(clean);
    try {
      if (clean) {
        localStorage.setItem(COUPON_STORAGE_KEY, clean);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addItem = useCallback((productId: string, qty = 1) => {
    const safeQty = Math.max(1, Math.floor(qty));
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product_id === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { product_id: productId, qty: next[idx].qty + safeQty };
        return next;
      }
      return [...prev, { product_id: productId, qty: safeQty }];
    });
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.product_id !== productId));
      return;
    }
    const safeQty = Math.floor(qty);
    setItems((prev) =>
      prev.map((i) => (i.product_id === productId ? { product_id: productId, qty: safeQty } : i))
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponState('');
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
      localStorage.removeItem(COUPON_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const totalCount = useMemo(
    () => items.reduce((acc, item) => acc + item.qty, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        coupon,
        setCoupon,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart deve ser usado dentro de CartProvider');
  }
  return ctx;
}
