"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine } from "@/types";

const STORAGE_KEY = "keystore.cart.v1";
const MAX_QUANTITY = 10;

interface CartContextValue {
  lines: CartLine[];
  /** True once the persisted cart has been read on the client. */
  hydrated: boolean;
  itemCount: number;
  addItem: (productId: string, colorwayId: string, quantity?: number) => void;
  setQuantity: (productId: string, colorwayId: string, quantity: number) => void;
  removeItem: (productId: string, colorwayId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const sameLine = (a: CartLine, productId: string, colorwayId: string) =>
  a.productId === productId && a.colorwayId === colorwayId;

const clamp = (quantity: number) =>
  Math.max(1, Math.min(MAX_QUANTITY, Math.floor(quantity)));

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        typeof line?.productId === "string" &&
        typeof line?.colorwayId === "string" &&
        typeof line?.quantity === "number",
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage may be unavailable (private mode); the cart still works in memory.
    }
  }, [lines, hydrated]);

  const addItem = useCallback(
    (productId: string, colorwayId: string, quantity = 1) => {
      setLines((current) => {
        const existing = current.find((line) =>
          sameLine(line, productId, colorwayId),
        );
        if (existing) {
          return current.map((line) =>
            line === existing
              ? { ...line, quantity: clamp(line.quantity + quantity) }
              : line,
          );
        }
        return [...current, { productId, colorwayId, quantity: clamp(quantity) }];
      });
    },
    [],
  );

  const setQuantity = useCallback(
    (productId: string, colorwayId: string, quantity: number) => {
      setLines((current) =>
        current.map((line) =>
          sameLine(line, productId, colorwayId)
            ? { ...line, quantity: clamp(quantity) }
            : line,
        ),
      );
    },
    [],
  );

  const removeItem = useCallback((productId: string, colorwayId: string) => {
    setLines((current) =>
      current.filter((line) => !sameLine(line, productId, colorwayId)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      hydrated,
      itemCount: lines.reduce((total, line) => total + line.quantity, 0),
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [lines, hydrated, addItem, setQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return context;
}

export const CART_MAX_QUANTITY = MAX_QUANTITY;
