"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  mrp: number;
  discountPercent?: number;
  isSilverEligible: boolean;
  silverPurity?: string | null;
  metalWeightGrams?: number | null;
  images: Array<{ url: string; altText?: string | null }>;
  sku: string;
  categoryName?: string;
}

export function ProductCard({
  id,
  name,
  slug,
  basePrice,
  mrp,
  discountPercent,
  isSilverEligible,
  silverPurity,
  metalWeightGrams,
  images,
  sku,
  categoryName,
}: ProductCardProps) {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isFavorited = isInWishlist(id);
  const primaryImg = images[0]?.url || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800";
  const hoverImg = images[1]?.url || primaryImg;

  const calculatedDiscount =
    discountPercent || (mrp > basePrice ? Math.round(((mrp - basePrice) / mrp) * 100) : 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id,
      name,
      basePrice,
      mrp,
      images,
      sku,
      isSilverEligible,
      silverPurity: silverPurity || undefined,
      metalWeightGrams: metalWeightGrams || undefined,
    });
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist({
      id,
      name,
      basePrice,
      mrp,
      images,
      isSilverEligible,
    });
  };

  return (
    <div className="group relative bg-white border border-[#C6A46C]/20 hover:border-[#C6A46C] rounded-sm overflow-hidden transition-all duration-300 hover:shadow-lg flex flex-col justify-between">
      
      {/* Image Container */}
      <Link href={`/product/${slug}`} className="relative aspect-square w-full overflow-hidden bg-[#F5F0E7]/40 block">
        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 items-start">
          {isSilverEligible ? (
            <span className="inline-flex items-center gap-1 bg-[#102C29] text-[#C6A46C] text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded shadow-sm border border-[#C6A46C]/40">
              <ShieldCheck className="w-3 h-3 text-[#C6A46C]" />
              925 Silver Certified
            </span>
          ) : (
            <span className="bg-[#102C29]/80 text-[#F5F0E7] text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded backdrop-blur-xs">
              Artificial
            </span>
          )}

          {calculatedDiscount > 0 && (
            <span className="bg-[#C6A46C] text-[#102C29] text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
              {calculatedDiscount}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#102C29] hover:text-red-500 hover:bg-white shadow transition-transform duration-200 active:scale-90"
          aria-label="Add to wishlist"
        >
          <Heart className={`w-4 h-4 ${isFavorited ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        {/* Primary and secondary hover image */}
        <div className="relative w-full h-full">
          <Image
            src={primaryImg}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-1 justify-between bg-white">
        <div>
          {categoryName && (
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1">
              {categoryName}
            </p>
          )}

          <Link href={`/product/${slug}`}>
            <h3 className="font-serif text-sm font-semibold text-[#102C29] group-hover:text-[#C6A46C] transition-colors line-clamp-2 min-h-[40px]">
              {name}
            </h3>
          </Link>

          {isSilverEligible && metalWeightGrams && (
            <p className="text-[11px] text-gray-500 mt-1 font-mono">
              Weight: {metalWeightGrams}g • Purity: 92.5%
            </p>
          )}
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-base font-bold text-[#102C29]">
                {formatPrice(basePrice)}
              </span>
              {mrp > basePrice && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(mrp)}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="px-3 py-1.5 bg-[#102C29] text-[#F5F0E7] rounded text-xs font-medium tracking-wider hover:bg-[#C6A46C] hover:text-[#102C29] transition-all flex items-center gap-1.5"
            aria-label="Add to cart"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
