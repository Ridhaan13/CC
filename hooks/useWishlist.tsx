'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

export interface WishlistItem {
  variantId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    images: Array<{ url: string; alt: string | null }>;
  };
  variant: {
    id: string;
    sku: string;
    size: string;
    color: string;
    pattern: string | null;
    price: number;
    compareAtPrice: number | null;
    stock: number;
  };
  addedAt: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  wishlistCount: number;
  addItem: (item: Omit<WishlistItem, 'addedAt'>) => void;
  removeItem: (variantId: string) => void;
  clearWishlist: () => void;
  isLoaded: boolean;
  isInWishlist: (variantId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = 'canvas-clothing-wishlist';

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load wishlist from localStorage:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addItem = useCallback((newItem: Omit<WishlistItem, 'addedAt'>) => {
    setItems(prev => {
      const existingIndex = prev.findIndex(item => item.variantId === newItem.variantId);
      if (existingIndex >= 0) {
        return prev;
      }
      return [...prev, { ...newItem, addedAt: new Date().toISOString() }];
    });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems(prev => prev.filter(item => item.variantId !== variantId));
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const isInWishlist = useCallback((variantId: string) => {
    return items.some(item => item.variantId === variantId);
  }, [items]);

  const wishlistCount = items.length;

  return (
    <WishlistContext.Provider value={{
      items,
      wishlistCount,
      addItem,
      removeItem,
      clearWishlist,
      isLoaded,
      isInWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}

export function useWishlistCount() {
  const { wishlistCount, isLoaded } = useWishlist();
  return { wishlistCount, isLoaded };
}