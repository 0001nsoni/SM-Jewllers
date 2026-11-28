"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface WishlistItemType {
  id: string;
  productId: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  isSilverEligible: boolean;
}

interface WishlistContextType {
  items: WishlistItemType[];
  toggleWishlist: (product: {
    id: string;
    name: string;
    basePrice: number;
    mrp: number;
    images?: Array<{ url: string }>;
    isSilverEligible?: boolean;
  }) => void;
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  totalItems: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItemType[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sm_jewellers_wishlist");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("sm_jewellers_wishlist", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const toggleWishlist = (product: {
    id: string;
    name: string;
    basePrice: number;
    mrp: number;
    images?: Array<{ url: string }>;
    isSilverEligible?: boolean;
  }) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.productId === product.id);
      if (exists) {
        return prev.filter((i) => i.productId !== product.id);
      } else {
        const imgUrl = product.images?.[0]?.url || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800";
        return [
          ...prev,
          {
            id: product.id,
            productId: product.id,
            name: product.name,
            price: product.basePrice,
            mrp: product.mrp,
            image: imgUrl,
            isSilverEligible: !!product.isSilverEligible,
          },
        ];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return items.some((i) => i.productId === productId);
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        toggleWishlist,
        isInWishlist,
        removeItem,
        totalItems: items.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
}
