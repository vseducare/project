'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { NoteItem } from '@/types';

interface CartContextType {
  items: NoteItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (note: NoteItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

const fallbackCart: CartContextType = {
  items: [],
  isCartOpen: false,
  openCart: () => {},
  closeCart: () => {},
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = 'vseducare_notes_cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<NoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const persist = (next: NoteItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const addToCart = (note: NoteItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === note.id)) return prev;
      const next = [...prev, note];
      persist(next);
      return next;
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      persist(next);
      return next;
    });
  };

  const clearCart = () => {
    setItems([]);
    persist([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext) || fallbackCart;
}
