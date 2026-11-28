"use client";

import React, { useState } from "react";
import Image from "next/image";
import { 
  ShoppingBag, 
  Heart, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Sparkles, 
  Check, 
  MapPin, 
  Clock, 
  ChevronRight,
  Share2
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { CertificateBadge } from "@/components/ui/CertificateBadge";
import { useRouter } from "next/navigation";

export interface ProductDetailsClientProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    shortDescription?: string | null;
    basePrice: number;
    mrp: number;
    discountPercent: number;
    isSilverEligible: boolean;
    silverPurity?: string | null;
    metalWeightGrams?: number | null;
    material: string;
    dimensions?: string | null;
    sku: string;
    barcode?: string | null;
    category: {
      id: string;
      name: string;
      slug: string;
      isSilverCategory: boolean;
    };
    images: Array<{
      id: string;
      url: string;
      altText?: string | null;
      isPrimary: boolean;
    }>;
    inventory?: {
      availableQty: number;
      lowStockThreshold: number;
    } | null;
  };
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "certificate" | "shipping">("desc");
  const [addedAnimation, setAddedAnimation] = useState(false);

  const isFavorited = isInWishlist(product.id);
  const images = product.images.length > 0
    ? product.images
    : [{ id: "def", url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800", altText: product.name, isPrimary: true }];

  const availableStock = product.inventory?.availableQty ?? 10;
  const isOutOfStock = availableStock <= 0;
  const isLowStock = availableStock > 0 && availableStock <= (product.inventory?.lowStockThreshold ?? 5);

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        basePrice: product.basePrice,
        mrp: product.mrp,
        images: product.images,
        sku: product.sku,
        isSilverEligible: product.isSilverEligible,
        silverPurity: product.silverPurity || undefined,
        metalWeightGrams: product.metalWeightGrams || undefined,
      },
      quantity
    );
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    // Ecom Express / pan-India check simulated
    setDeliveryStatus("Delivery available! Estimated delivery within 2-4 business days.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
      
      {/* 1. IMAGE GALLERY */}
      <div className="space-y-4">
        {/* Main Display Image */}
        <div className="relative aspect-square w-full rounded-sm overflow-hidden bg-[#F5F0E7]/30 border border-[#C6A46C]/30 shadow-sm">
          <Image
            src={images[activeImageIndex].url}
            alt={images[activeImageIndex].altText || product.name}
            fill
            priority
            className="object-cover transition-all duration-300"
          />

          {/* Badges on main image */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.isSilverEligible ? (
              <span className="bg-[#102C29] text-[#C6A46C] text-xs uppercase font-bold tracking-wider px-3 py-1 rounded shadow border border-[#C6A46C]/40 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A46C]" />
                92.5 Sterling Silver Certified
              </span>
            ) : (
              <span className="bg-[#102C29]/80 text-[#F5F0E7] text-xs uppercase font-medium tracking-wider px-3 py-1 rounded backdrop-blur-xs">
                Handcrafted Artificial Jewellery
              </span>
            )}
          </div>
        </div>

        {/* Thumbnail Selector */}
        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-20 h-20 rounded overflow-hidden shrink-0 border-2 transition-all ${
                  activeImageIndex === idx ? "border-[#102C29] ring-2 ring-[#C6A46C]" : "border-gray-200 opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img.url} alt="thumbnail" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. PRODUCT ACTIONS & DETAILS */}
      <div className="space-y-6">
        
        {/* Category & SKU */}
        <div className="flex items-center justify-between text-xs text-gray-500 uppercase tracking-wider">
          <span>{product.category.name}</span>
          <span className="font-mono">SKU: {product.sku}</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#102C29] leading-tight">
          {product.name}
        </h1>

        {/* Price & Savings */}
        <div className="flex items-baseline gap-4 py-2 border-y border-gray-100">
          <span className="font-serif text-3xl font-bold text-[#102C29]">
            {formatPrice(product.basePrice)}
          </span>
          {product.mrp > product.basePrice && (
            <>
              <span className="text-base text-gray-400 line-through">
                {formatPrice(product.mrp)}
              </span>
              <span className="text-xs font-bold bg-[#C6A46C] text-[#102C29] px-2.5 py-0.5 rounded uppercase">
                Save {formatPrice(product.mrp - product.basePrice)} ({product.discountPercent}%)
              </span>
            </>
          )}
        </div>

        <p className="text-xs text-gray-500">
          Inclusive of all applicable taxes • Complimentary gift-ready luxury packaging
        </p>

        {/* 925 SILVER PURITY CERTIFICATE CALLOUT */}
        {product.isSilverEligible ? (
          <CertificateBadge
            purity={product.silverPurity || "92.5% Sterling Silver"}
            weightGrams={product.metalWeightGrams}
          />
        ) : (
          <div className="bg-[#F5F0E7]/60 p-4 rounded border border-[#C6A46C]/30 text-xs text-[#202020] space-y-1">
            <p className="font-serif font-bold text-[#102C29] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C6A46C]" />
              Artisanal Handcrafted Jewellery
            </p>
            <p className="text-gray-600">
              Crafted with high-micron plating, Austrian crystals, and hypoallergenic brass alloy designed for sensitive skin.
            </p>
          </div>
        )}

        {/* STOCK STATUS */}
        <div className="text-xs">
          {isOutOfStock ? (
            <span className="text-red-600 font-bold">Currently Out of Stock</span>
          ) : isLowStock ? (
            <span className="text-amber-700 font-bold">Only {availableStock} left in stock - order soon!</span>
          ) : (
            <span className="text-emerald-800 font-medium flex items-center gap-1">
              <Check className="w-4 h-4 text-emerald-600" /> In Stock & Ready for Immediate Insured Dispatch
            </span>
          )}
        </div>

        {/* QUANTITY & ACTION BUTTONS */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-700">Quantity:</span>
            <div className="flex items-center border border-gray-300 rounded">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-1 text-base text-gray-600 hover:bg-gray-100"
                disabled={quantity <= 1 || isOutOfStock}
              >
                -
              </button>
              <span className="px-4 py-1 text-xs font-bold text-[#102C29]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                className="px-3 py-1 text-base text-gray-600 hover:bg-gray-100"
                disabled={quantity >= availableStock || isOutOfStock}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex-1 py-4 px-6 rounded text-xs font-serif font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                addedAnimation
                  ? "bg-emerald-800 text-white"
                  : "bg-[#102C29] text-[#F5F0E7] hover:bg-[#18423e] shadow-md"
              } disabled:opacity-50`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{addedAnimation ? "Added To Bag!" : "Add To Bag"}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="flex-1 py-4 px-6 rounded bg-[#C6A46C] text-[#102C29] font-serif font-bold text-xs tracking-wider uppercase hover:bg-[#d4b884] shadow-md transition-all disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              onClick={() =>
                toggleWishlist({
                  id: product.id,
                  name: product.name,
                  basePrice: product.basePrice,
                  mrp: product.mrp,
                  images: product.images,
                  isSilverEligible: product.isSilverEligible,
                })
              }
              className={`p-4 rounded border border-gray-300 hover:border-[#102C29] transition-colors flex items-center justify-center ${
                isFavorited ? "text-red-500 border-red-300" : "text-[#102C29]"
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        {/* PINCODE DELIVERY CHECKER */}
        <div className="p-4 bg-gray-50 rounded border border-gray-200 space-y-2">
          <p className="text-xs font-bold text-[#102C29] flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-[#C6A46C]" /> Check Delivery Estimate
          </p>
          <form onSubmit={checkPincode} className="flex gap-2">
            <input
              type="text"
              placeholder="Enter 6-digit Pincode"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs flex-1 focus:outline-none focus:ring-1 focus:ring-[#C6A46C]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#102C29] text-[#F5F0E7] text-xs font-medium rounded hover:bg-[#18423e]"
            >
              Check
            </button>
          </form>
          {deliveryStatus && (
            <p className="text-[11px] font-medium text-emerald-800">{deliveryStatus}</p>
          )}
        </div>

        {/* DETAIL TABS */}
        <div className="pt-6 border-t border-gray-200">
          <div className="flex border-b border-gray-200 text-xs font-serif font-bold tracking-wider">
            <button
              onClick={() => setActiveTab("desc")}
              className={`py-2 px-4 border-b-2 uppercase ${
                activeTab === "desc" ? "border-[#C6A46C] text-[#102C29]" : "border-transparent text-gray-400"
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab("specs")}
              className={`py-2 px-4 border-b-2 uppercase ${
                activeTab === "specs" ? "border-[#C6A46C] text-[#102C29]" : "border-transparent text-gray-400"
              }`}
            >
              Specifications
            </button>
            {product.isSilverEligible && (
              <button
                onClick={() => setActiveTab("certificate")}
                className={`py-2 px-4 border-b-2 uppercase ${
                  activeTab === "certificate" ? "border-[#C6A46C] text-[#102C29]" : "border-transparent text-gray-400"
                }`}
              >
                Purity Certificate
              </button>
            )}
            <button
              onClick={() => setActiveTab("shipping")}
              className={`py-2 px-4 border-b-2 uppercase ${
                activeTab === "shipping" ? "border-[#C6A46C] text-[#102C29]" : "border-transparent text-gray-400"
              }`}
            >
              Shipping & Care
            </button>
          </div>

          <div className="py-4 text-xs text-gray-700 leading-relaxed">
            {activeTab === "desc" && (
              <div className="space-y-3">
                <p>{product.description}</p>
                {product.shortDescription && <p className="italic text-gray-500">{product.shortDescription}</p>}
              </div>
            )}

            {activeTab === "specs" && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                <div>
                  <dt className="text-gray-400">Material Composition:</dt>
                  <dd className="font-semibold text-gray-900">{product.material}</dd>
                </div>
                {product.silverPurity && (
                  <div>
                    <dt className="text-gray-400">Silver Purity:</dt>
                    <dd className="font-semibold text-emerald-800">{product.silverPurity}</dd>
                  </div>
                )}
                {product.metalWeightGrams && (
                  <div>
                    <dt className="text-gray-400">Net Metal Weight:</dt>
                    <dd className="font-semibold text-gray-900">{product.metalWeightGrams} grams</dd>
                  </div>
                )}
                {product.dimensions && (
                  <div>
                    <dt className="text-gray-400">Dimensions:</dt>
                    <dd className="font-semibold text-gray-900">{product.dimensions}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-400">Item SKU:</dt>
                  <dd className="font-mono text-gray-900">{product.sku}</dd>
                </div>
              </dl>
            )}

            {activeTab === "certificate" && (
              <div className="space-y-3 bg-[#F5F0E7]/60 p-4 rounded border border-[#C6A46C]/30">
                <h4 className="font-serif font-bold text-sm text-[#102C29]">
                  Official SM Jewellers Certificate of Authenticity
                </h4>
                <p>
                  Every purchase of this 925 sterling silver piece generates an official tamper-evident digital certificate bearing an encrypted QR code.
                </p>
                <ul className="list-disc pl-4 space-y-1 text-gray-600">
                  <li>Guaranteed 92.5% elemental silver content.</li>
                  <li>Tamper-proof verifiable online registry.</li>
                  <li>Downloadable PDF directly from your customer account.</li>
                </ul>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="space-y-2">
                <p><strong>Shipping:</strong> Free insured express shipping on all orders above ₹1,999 pan-India.</p>
                <p><strong>Returns:</strong> 7-day hassle-free return and exchange policy from date of delivery.</p>
                <p><strong>Care Instructions:</strong> Keep away from direct perfumes, moisture, and chlorine. Store in the complimentary airtight velvet pouch provided with each piece.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
