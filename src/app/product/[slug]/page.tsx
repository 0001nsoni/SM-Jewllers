import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProductDetailsClient } from "@/components/product/ProductDetailsClient";
import { ProductCard } from "@/components/ui/ProductCard";
import { Star, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { JaipurSilverRateBanner } from "@/components/silver/JaipurSilverRateBanner";

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: { displayOrder: "asc" } },
      inventory: true,
      reviews: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Related products from the same category
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    include: { images: true, category: true },
    take: 4,
  });

  const averageRating =
    product.reviews.length > 0
      ? (
          product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        ).toFixed(1)
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Live Jaipur Silver Bullion Banner for 925 Silver Products */}
      {(product.isSilverEligible || product.category?.isSilverCategory) && (
        <JaipurSilverRateBanner />
      )}

      {/* Product Interactive Gallery & Purchase Module */}
      <ProductDetailsClient product={product as any} />

      {/* REVIEWS & RATINGS SECTION */}
      <section className="pt-12 border-t border-[#C6A46C]/30 space-y-8">
        <div className="flex flex-col sm:flex-row items-baseline justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#102C29]">
              Patron Reviews & Hallmarks
            </h2>
            <div className="flex items-center gap-3 mt-1">
              {averageRating ? (
                <>
                  <div className="flex text-[#C6A46C]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.round(Number(averageRating)) ? "fill-current" : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-[#102C29]">{averageRating} out of 5</span>
                  <span className="text-xs text-gray-500">({product.reviews.length} reviews)</span>
                </>
              ) : (
                <span className="text-xs text-gray-500">Be the first to review this piece</span>
              )}
            </div>
          </div>
        </div>

        {product.reviews.length === 0 ? (
          <div className="p-8 bg-gray-50 rounded border border-gray-200 text-center text-xs text-gray-500">
            No reviews yet for this creation. Verified customers can leave reviews directly from their Order History in My Account.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="p-5 bg-white border border-[#C6A46C]/20 rounded space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex text-[#C6A46C]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-current" : "text-gray-200"}`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-gray-400">{formatDate(rev.createdAt)}</span>
                </div>
                <h4 className="font-serif font-bold text-sm text-[#102C29]">{rev.title}</h4>
                <p className="text-xs text-gray-600 leading-relaxed">{rev.comment}</p>
                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-800">{rev.user.name}</span>
                  {rev.isVerifiedPurchase && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Purchase
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* RELATED CREATIONS */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#C6A46C]/30 space-y-8">
          <div className="text-center space-y-1">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A46C] uppercase">
              You May Also Admire
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#102C29]">
              Complementary Creations
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                basePrice={p.basePrice}
                mrp={p.mrp}
                discountPercent={p.discountPercent}
                isSilverEligible={p.isSilverEligible}
                silverPurity={p.silverPurity}
                metalWeightGrams={p.metalWeightGrams}
                images={p.images}
                sku={p.sku}
                categoryName={p.category.name}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
