"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItemType {
  id: string;
  productId: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  sku: string;
  quantity: number;
  isSilverEligible: boolean;
  silverPurity?: string;
  metalWeightGrams?: number;
}

interface CartContextType {
  items: CartItemType[];
  addItem: (product: {
    id: string;
    name: string;
    basePrice: number;
    mrp: number;
    images?: Array<{ url: string }>;
    sku: string;
    isSilverEligible?: boolean;
    silverPurity?: string;
    metalWeightGrams?: number;
  }, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  shippingCharge: number;
  grandTotal: number;
  couponCode: string | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string; discountAmount?: number }>;
  removeCoupon: () => void;
  couponDiscount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemType[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState<number>(0);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sm_jewellers_cart");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save cart changes
  useEffect(() => {
    try {
      localStorage.setItem("sm_jewellers_cart", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addItem = (product: {
    id: string;
    name: string;
    basePrice: number;
    mrp: number;
    images?: Array<{ url: string }>;
    sku: string;
    isSilverEligible?: boolean;
    silverPurity?: string;
    metalWeightGrams?: number;
  }, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      const imgUrl = product.images?.[0]?.url || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800";
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: `${product.id}-${Date.now()}`,
          productId: product.id,
          name: product.name,
          price: product.basePrice,
          mrp: product.mrp,
          image: imgUrl,
          sku: product.sku,
          quantity,
          isSilverEligible: !!product.isSilverEligible,
          silverPurity: product.silverPurity,
          metalWeightGrams: product.metalWeightGrams,
        },
      ];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode(null);
    setCouponDiscount(0);
    localStorage.removeItem("sm_jewellers_cart");
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Free shipping over ₹1999
  const shippingCharge = subtotal >= 1999 || subtotal === 0 ? 0 : 99;
  const grandTotal = Math.max(0, subtotal - couponDiscount + shippingCharge);

  const applyCoupon = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return { success: false, message: "Please enter a valid coupon code" };

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCouponCode(cleanCode);
        setCouponDiscount(data.discountAmount);
        return { success: true, message: data.message, discountAmount: data.discountAmount };
      } else {
        return { success: false, message: data.error || "Invalid coupon" };
      }
    } catch {
      // Local fallback for seeded coupons if network/offline
      if (cleanCode === "WELCOME" && subtotal >= 999) {
        setCouponCode("WELCOME");
        setCouponDiscount(200);
        return { success: true, message: "WELCOME applied! ₹200 saved.", discountAmount: 200 };
      } else if (cleanCode === "SILVER500" && subtotal >= 2999) {
        setCouponCode("SILVER500");
        setCouponDiscount(500);
        return { success: true, message: "SILVER500 applied! ₹500 saved.", discountAmount: 500 };
      }
      return { success: false, message: "Unable to apply coupon" };
    }
  };

  const removeCoupon = () => {
    setCouponCode(null);
    setCouponDiscount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discount: couponDiscount,
        shippingCharge,
        grandTotal,
        couponCode,
        applyCoupon,
        removeCoupon,
        couponDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
