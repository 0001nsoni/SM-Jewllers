import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ui/ProductCard";
import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { JaipurSilverRateBanner } from "@/components/silver/JaipurSilverRateBanner";

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      subcategories: true,
      products: {
        where: { isActive: true },
        include: { images: true, category: true },
        orderBy: { isBestSeller: "desc" },
      },
    },
  });

  if (!category) {
    notFound();
  }

  // Also include products belonging to direct subcategories if this is a parent category
  let allProducts = [...category.products];
  if (category.subcategories.length > 0) {
    const subcatIds = category.subcategories.map((s) => s.id);
    const subProducts = await prisma.product.findMany({
      where: { categoryId: { in: subcatIds }, isActive: true },
      include: { images: true, category: true },
    });
    // merge unique
    const existingIds = new Set(allProducts.map((p) => p.id));
    for (const sp of subProducts) {
      if (!existingIds.has(sp.id)) {
        allProducts.push(sp);
      }
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Category Banner Header */}
      <div className="bg-[#102C29] text-[#F5F0E7] p-8 sm:p-12 rounded-sm border border-[#C6A46C]/40 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#C6A46C] uppercase font-semibold tracking-wider">
            <Link href="/" className="hover:underline">Home</Link>
            <span>/</span>
            <span>Category</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight">
            {category.name}
          </h1>

          {category.description && (
            <p className="text-xs sm:text-sm text-[#BFC3C5] leading-relaxed">
              {category.description}
            </p>
          )}

          {category.isSilverCategory && (
            <div className="pt-2 flex items-center gap-2 text-xs text-[#C6A46C] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>All 925 items include official SM Jewellers purity hallmark certificates.</span>
            </div>
          )}
        </div>

        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 rounded-full bg-[#C6A46C]/10 blur-2xl pointer-events-none" />
      </div>

      {/* Live Jaipur Silver Bullion Banner for 925 Silver Categories */}
      {category.isSilverCategory && (
        <JaipurSilverRateBanner />
      )}

      {/* Subcategory Pills */}
      {category.subcategories.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/category/${sub.slug}`}
              className="px-4 py-2 bg-white border border-[#C6A46C]/30 text-xs font-serif font-semibold text-[#102C29] hover:border-[#C6A46C] hover:bg-[#F5F0E7] rounded-full transition-colors"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {/* Product List */}
      <div>
        <div className="mb-6 flex justify-between items-center text-xs text-gray-500 pb-3 border-b border-gray-200">
          <span>Showing {allProducts.length} jewellery pieces</span>
        </div>

        {allProducts.length === 0 ? (
          <div className="text-center py-20 bg-white border border-[#C6A46C]/30 rounded p-6">
            <Sparkles className="w-8 h-8 text-[#C6A46C] mx-auto mb-2" />
            <p className="font-serif text-base font-bold text-[#102C29]">No items currently listed in this category.</p>
            <Link href="/shop" className="text-xs text-[#C6A46C] font-semibold underline mt-2 inline-block">
              Browse all jewellery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {allProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                basePrice={product.basePrice}
                mrp={product.mrp}
                discountPercent={product.discountPercent}
                isSilverEligible={product.isSilverEligible}
                silverPurity={product.silverPurity}
                metalWeightGrams={product.metalWeightGrams}
                images={product.images}
                sku={product.sku}
                categoryName={category.name}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
