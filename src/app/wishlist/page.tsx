"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2, ShoppingBag, ShieldCheck, ArrowRight } from "lucide-react";
import { useWishlist } from "@/lib/wishlist-context";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/utils";

export default function WishlistPage() {
  const { items, removeItem, totalItems } = useWishlist();
  const { addItem } = useCart();

  const handleMoveToCart = (item: any) => {
    addItem({
      id: item.productId,
      name: item.name,
      basePrice: item.price,
      mrp: item.mrp,
      images: [{ url: item.image }],
      sku: "SMJ-WSH",
      isSilverEligible: item.isSilverEligible,
    });
    removeItem(item.productId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#C6A46C]/30 pb-4">
        <h1 className="font-serif text-3xl font-bold text-[#102C29]">
          My Saved Creations
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {totalItems} {totalItems === 1 ? "item" : "items"} in your personal luxury wishlist
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center bg-white border border-[#C6A46C]/20 rounded p-8 space-y-4">
          <Heart className="w-12 h-12 text-[#C6A46C] mx-auto opacity-60" />
          <h3 className="font-serif text-xl font-bold text-[#102C29]">
            Your Wishlist is Currently Empty
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Save your favorite 92.5 Sterling Silver jewellery and handcrafted bridal pieces to view or purchase them at your convenience.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded"
          >
            <span>Explore Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white border border-[#C6A46C]/25 rounded overflow-hidden flex flex-col justify-between">
              <div className="relative aspect-square w-full bg-gray-50">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
                {item.isSilverEligible && (
                  <span className="absolute top-2 left-2 bg-[#102C29] text-[#C6A46C] text-[10px] font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> 925 Certified
                  </span>
                )}
                <button
                  onClick={() => removeItem(item.productId)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-gray-500 hover:text-red-600 flex items-center justify-center shadow"
                  aria-label="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <h4 className="font-serif text-xs font-semibold text-[#102C29] line-clamp-1">
                  {item.name}
                </h4>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-sm font-bold text-[#102C29]">
                    {formatPrice(item.price)}
                  </span>
                  {item.mrp > item.price && (
                    <span className="text-[11px] text-gray-400 line-through">
                      {formatPrice(item.mrp)}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleMoveToCart(item)}
                  className="w-full py-2 bg-[#102C29] text-[#F5F0E7] hover:bg-[#C6A46C] hover:text-[#102C29] transition-colors rounded text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Move To Bag
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
