"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product as PrismaProduct } from "@/src/generated/prisma/client";

export type Product = Omit<PrismaProduct, "createdAt">;

export interface CartItem {
  product: Product;
  variant?: string;
  giftWrap?: boolean;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (product: Product, variant?: string, giftWrap?: boolean) => void;
  removeFromCart: (
    productId: string,
    variant?: string,
    giftWrap?: boolean
  ) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    variant?: string,
    giftWrap?: boolean
  ) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "kila-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setItems(JSON.parse(stored));
        }
      } catch {
        // ignore malformed storage
      }
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, isLoaded]);

  const matchesItem = (
    item: CartItem,
    productId: string,
    variant?: string,
    giftWrap?: boolean
  ) =>
    item.product.id === productId &&
    (item.variant ?? "") === (variant ?? "") &&
    Boolean(item.giftWrap) === Boolean(giftWrap);

  const addToCart = (
    product: Product,
    variant?: string,
    giftWrap?: boolean
  ) => {
    setItems((current) => {
      const existing = current.find((item) =>
        matchesItem(item, product.id, variant, giftWrap)
      );
      if (existing) {
        return current.map((item) =>
          matchesItem(item, product.id, variant, giftWrap)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...current,
        {
          product,
          variant,
          ...(giftWrap ? { giftWrap: true } : {}),
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (
    productId: string,
    variant?: string,
    giftWrap?: boolean
  ) => {
    setItems((current) =>
      current.filter((item) => !matchesItem(item, productId, variant, giftWrap))
    );
  };

  const updateQuantity = (
    productId: string,
    quantity: number,
    variant?: string,
    giftWrap?: boolean
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant, giftWrap);
      return;
    }
    setItems((current) =>
      current.map((item) =>
        matchesItem(item, productId, variant, giftWrap)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);
  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
