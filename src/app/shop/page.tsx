import React from "react";
import prisma from "@/lib/prisma";
import { ProductCard } from "@/components/ui/ProductCard";
import Link from "next/link";
import { Filter, SlidersHorizontal, Sparkles } from "lucide-react";

interface ShopPageProps {
  searchParams: {
    q?: string;
    category?: string;
    silver?: string;
    filter?: string;
    sort?: string;
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const query = searchParams.q || "";
  const categorySlug = searchParams.category;
  const isSilverOnly = searchParams.silver === "true";
  const filterType = searchParams.filter;
  const sort = searchParams.sort || "recommended";

  // Build Prisma where filter
  const where: any = { isActive: true };

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
      { material: { contains: query } },
      { sku: { contains: query } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (isSilverOnly) {
    where.isSilverEligible = true;
  }

  if (filterType === "new") {
    where.isNewArrival = true;
  } else if (filterType === "bestseller") {
    where.isBestSeller = true;
  }

  // Sorting
  let orderBy: any = { createdAt: "desc" };
  if (sort === "price-low") orderBy = { basePrice: "asc" };
  if (sort === "price-high") orderBy = { basePrice: "desc" };
  if (sort === "newest") orderBy = { createdAt: "desc" };

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      include: { images: true, category: true },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title & Breadcrumb */}
      <div className="space-y-2 border-b border-[#C6A46C]/30 pb-6">
        <div className="text-xs text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#102C29]">Home</Link>
          <span>/</span>
          <span className="text-[#102C29] font-semibold">Catalogue</span>
          {categorySlug && (
            <>
              <span>/</span>
              <span className="text-[#C6A46C] font-semibold">{categorySlug.replace(/-/g, " ")}</span>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
              {categorySlug
                ? categorySlug.replace(/-/g, " ").toUpperCase()
                : isSilverOnly
                ? "92.5 STERLING SILVER COLLECTION"
                : "ALL JEWELLERY CREATIONS"}
            </h1>
            <p className="text-xs text-gray-600 mt-1">
              Showing {products.length} certified & artisanal creations
              {query && ` for search "${query}"`}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Filter Sidebar */}
        <aside className="space-y-6 lg:block bg-white p-6 border border-[#C6A46C]/25 rounded-sm h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-serif font-bold text-sm text-[#102C29] flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#C6A46C]" />
              Filters
            </h3>
            <Link href="/shop" className="text-[11px] text-[#C6A46C] hover:underline font-semibold">
              Reset All
            </Link>
          </div>

          {/* Quick Departments */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#102C29]">
              Departments
            </h4>
            <div className="flex flex-col space-y-1.5 text-xs">
              <Link
                href="/shop"
                className={`py-1 hover:text-[#C6A46C] ${
                  !categorySlug && !isSilverOnly ? "font-bold text-[#102C29]" : "text-gray-600"
                }`}
              >
                All Pieces
              </Link>
              <Link
                href="/shop?silver=true"
                className={`py-1 hover:text-[#C6A46C] flex items-center gap-1.5 ${
                  isSilverOnly ? "font-bold text-[#102C29]" : "text-gray-600"
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#C6A46C]" />
                92.5 Sterling Silver (Certified)
              </Link>
              <Link
                href="/shop?category=artificial-jewellery"
                className={`py-1 hover:text-[#C6A46C] ${
                  categorySlug === "artificial-jewellery" ? "font-bold text-[#102C29]" : "text-gray-600"
                }`}
              >
                Artificial Jewellery
              </Link>
            </div>
          </div>

          {/* Subcategories */}
          <div className="space-y-2.5 pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#102C29]">
              Collections & Types
            </h4>
            <div className="flex flex-col space-y-1.5 text-xs text-gray-600">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className={`hover:text-[#102C29] py-0.5 ${
                    categorySlug === cat.slug ? "font-bold text-[#102C29] underline" : ""
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Sort selection */}
          <div className="space-y-2.5 pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#102C29]">
              Sort By
            </h4>
            <div className="flex flex-col space-y-1.5 text-xs text-gray-600">
              <Link href="/shop?sort=recommended" className="hover:text-[#102C29]">
                Recommended
              </Link>
              <Link href="/shop?sort=newest" className="hover:text-[#102C29]">
                Newest Arrivals
              </Link>
              <Link href="/shop?sort=price-low" className="hover:text-[#102C29]">
                Price: Low to High
              </Link>
              <Link href="/shop?sort=price-high" className="hover:text-[#102C29]">
                Price: High to Low
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Products Grid */}
        <div className="lg:col-span-3">
          {products.length === 0 ? (
            <div className="text-center py-24 bg-white border border-[#C6A46C]/25 rounded p-8 space-y-4">
              <Sparkles className="w-10 h-10 text-[#C6A46C] mx-auto opacity-70" />
              <h3 className="font-serif text-xl font-bold text-[#102C29]">No items matched your selection</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Try loosening your filters or browsing all our 92.5 Sterling Silver and Artificial Jewellery collections.
              </p>
              <Link
                href="/shop"
                className="inline-block px-6 py-2.5 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded"
              >
                Clear Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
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
                  categoryName={product.category.name}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
