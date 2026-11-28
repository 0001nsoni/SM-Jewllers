import React from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  Award, 
  Truck, 
  Lock, 
  RefreshCw, 
  Star, 
  CheckCircle2,
  Instagram
} from "lucide-react";
import prisma from "@/lib/prisma";
import { ProductCard } from "@/components/ui/ProductCard";

export const revalidate = 60; // ISR cache 60s

export default async function HomePage() {
  // Fetch featured silver products and best-selling artificial products
  const bestSellers = await prisma.product.findMany({
    where: { isActive: true, isBestSeller: true },
    include: { images: true, category: true },
    take: 4,
  });

  const silverProducts = await prisma.product.findMany({
    where: { isActive: true, isSilverEligible: true },
    include: { images: true, category: true },
    take: 4,
  });

  const newArrivals = await prisma.product.findMany({
    where: { isActive: true, isNewArrival: true },
    include: { images: true, category: true },
    take: 4,
  });

  const categories = await prisma.category.findMany({
    where: { parentId: null, isActive: true },
  });

  return (
    <div className="space-y-24">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-[#102C29] overflow-hidden text-center px-4 sm:px-6">
        {/* Subtle background luxury image overlay */}
        <div className="absolute inset-0 opacity-25 mix-blend-overlay">
          <Image
            src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1920&auto=format&fit=crop"
            alt="SM Jewellers Hero Banner"
            fill
            priority
            className="object-cover object-center"
          />
        </div>
        
        {/* Gold radiant glow */}
        <div className="absolute w-[600px] h-[600px] rounded-full bg-[#C6A46C]/10 blur-3xl pointer-events-none -top-40 -right-40" />
        <div className="absolute w-[500px] h-[500px] rounded-full bg-[#18423e]/50 blur-2xl pointer-events-none -bottom-20 -left-20" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6 pt-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C6A46C]/40 bg-[#18423e]/80 text-[#C6A46C] text-xs font-semibold tracking-[0.2em] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Festive & Bridal Collection 2026</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold text-[#F5F0E7] tracking-tight leading-[1.15]">
            Elegance That <br className="hidden sm:inline" />
            <span className="gold-gradient-text">Stays Forever.</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-[#BFC3C5] font-light max-w-2xl mx-auto leading-relaxed">
            Discover timeless 92.5 Sterling Silver with digital purity certificates, alongside handcrafted royal bridal and statement fashion jewellery.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/category/925-sterling-silver"
              className="w-full sm:w-auto px-8 py-4 bg-[#C6A46C] text-[#102C29] font-serif font-bold text-sm tracking-wider uppercase rounded-sm hover:bg-[#d4b884] shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
            >
              <span>Explore 925 Silver</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/category/artificial-jewellery"
              className="w-full sm:w-auto px-8 py-4 border border-[#F5F0E7]/60 text-[#F5F0E7] font-serif font-medium text-sm tracking-wider uppercase rounded-sm hover:bg-[#F5F0E7] hover:text-[#102C29] transition-all flex items-center justify-center"
            >
              Shop Artificial Jewellery
            </Link>
          </div>

          {/* Quick Trust Highlights */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-3 gap-6 text-[#F5F0E7]/80 text-xs border-t border-[#C6A46C]/20 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C6A46C]" />
              <span>Certified 92.5 Hallmark Silver</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C6A46C]" />
              <span>QR Purity Verification</span>
            </div>
            <div className="flex items-center justify-center gap-2 col-span-2 md:col-span-1">
              <CheckCircle2 className="w-4 h-4 text-[#C6A46C]" />
              <span>Pan-India Insured Dispatch</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRIMARY CATEGORY SHOWCASE (ARTIFICIAL vs 925 SILVER) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#C6A46C] uppercase">
            Signature Departments
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
            Curated For Every Celebration
          </h2>
          <div className="w-20 h-0.5 bg-[#C6A46C] mx-auto mt-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card A: 92.5 Sterling Silver */}
          <div className="group relative h-[480px] rounded-sm overflow-hidden border border-[#C6A46C]/40 shadow-md">
            <Image
              src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1000&auto=format&fit=crop"
              alt="925 Sterling Silver Jewellery"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102C29] via-[#102C29]/40 to-transparent" />
            
            <div className="absolute top-4 right-4 bg-[#102C29]/90 border border-[#C6A46C] text-[#C6A46C] text-xs font-bold px-3 py-1 rounded tracking-wider flex items-center gap-1.5 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Purity Certificate Included</span>
            </div>

            <div className="absolute bottom-8 left-8 right-8 space-y-3 text-white">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                Category B • Hallmarked
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#F5F0E7]">
                92.5 Sterling Silver
              </h3>
              <p className="text-xs sm:text-sm text-[#BFC3C5] line-clamp-2">
                Rings, solitaire chains, bracelets, anklets and gifting jewellery with verifiable SM Jewellers hallmark purity certification.
              </p>
              <div className="pt-2">
                <Link
                  href="/category/925-sterling-silver"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A46C] hover:text-[#d4b884] group-hover:translate-x-1 transition-transform"
                >
                  <span>Explore Silver Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card B: Artificial & Bridal Jewellery */}
          <div className="group relative h-[480px] rounded-sm overflow-hidden border border-[#C6A46C]/40 shadow-md">
            <Image
              src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1000&auto=format&fit=crop"
              alt="Royal Artificial & Bridal Jewellery"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102C29] via-[#102C29]/40 to-transparent" />

            <div className="absolute bottom-8 left-8 right-8 space-y-3 text-white">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C6A46C] font-semibold">
                Category A • Handcrafted
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#F5F0E7]">
                Artificial & Bridal Jewellery
              </h3>
              <p className="text-xs sm:text-sm text-[#BFC3C5] line-clamp-2">
                Royal Kundan chokers, temple jhumkas, bridal necklaces, bangles and party wear accessories sculpted for grandeur.
              </p>
              <div className="pt-2">
                <Link
                  href="/category/artificial-jewellery"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C6A46C] hover:text-[#d4b884] group-hover:translate-x-1 transition-transform"
                >
                  <span>Explore Fashion Jewellery</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BEST-SELLING MASTERPIECES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 pb-4 border-b border-[#C6A46C]/30">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A46C] uppercase">
              Customer Favorites
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102C29]">
              Best-Selling Masterpieces
            </h2>
          </div>
          <Link
            href="/shop?filter=bestseller"
            className="mt-3 sm:mt-0 text-xs font-bold uppercase tracking-wider text-[#102C29] hover:text-[#C6A46C] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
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
      </section>

      {/* 4. SPECIAL FEATURED 92.5 SILVER PURITY SPOTLIGHT */}
      <section className="bg-[#102C29] text-[#F5F0E7] py-20 relative overflow-hidden border-y-2 border-[#C6A46C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#18423e] border border-[#C6A46C] text-[#C6A46C] text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="w-4 h-4" />
                <span>The SM Jewellers Guarantee</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                Authentic <span className="gold-gradient-text">92.5% Sterling Silver</span> with Digital Certificate
              </h2>

              <p className="text-sm sm:text-base text-[#BFC3C5] leading-relaxed">
                Every genuine silver product crafted at SM Jewellers is tested to meet the rigorous international standard of 92.5% elemental silver purity. Upon order completion, our system generates an official verifiable Certificate of Authenticity.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#18423e] text-[#C6A46C] flex items-center justify-center shrink-0 mt-0.5 border border-[#C6A46C]/50">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#F5F0E7]">Unique Tamper-Evident Certificate Number</h4>
                    <p className="text-xs text-[#BFC3C5]">Permanently registered on our database alongside order details and product SKU.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#18423e] text-[#C6A46C] flex items-center justify-center shrink-0 mt-0.5 border border-[#C6A46C]/50">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#F5F0E7]">Instant QR Code Verification</h4>
                    <p className="text-xs text-[#BFC3C5]">Anyone can scan the QR code to verify validity on our public verification portal.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#18423e] text-[#C6A46C] flex items-center justify-center shrink-0 mt-0.5 border border-[#C6A46C]/50">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#F5F0E7]">High-Resolution Downloadable PDF</h4>
                    <p className="text-xs text-[#BFC3C5]">Available immediately in customer account orders for gifting or insurance records.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Link
                  href="/verify-certificate/SMJ-CERT-2026-88192"
                  className="px-6 py-3 bg-[#C6A46C] text-[#102C29] font-serif font-bold text-xs tracking-wider uppercase rounded-sm hover:bg-[#d4b884] transition-all"
                >
                  View Sample Certificate
                </Link>

                <Link
                  href="/category/925-sterling-silver"
                  className="px-6 py-3 border border-[#F5F0E7]/60 text-[#F5F0E7] text-xs font-serif font-medium tracking-wider uppercase rounded-sm hover:bg-[#F5F0E7] hover:text-[#102C29] transition-all"
                >
                  Browse Silver Range
                </Link>
              </div>
            </div>

            {/* Right Showcase Card */}
            <div className="relative aspect-[4/3] rounded-sm overflow-hidden border-2 border-[#C6A46C]/60 shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1611591475870-1369c0d38e78?q=80&w=900&auto=format&fit=crop"
                alt="Silver Certificate Showcase"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102C29] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-[#102C29]/95 backdrop-blur-md rounded border border-[#C6A46C]/50">
                <p className="text-xs uppercase text-[#C6A46C] font-mono font-bold">CERTIFICATE SPECIMEN</p>
                <p className="font-serif text-lg font-bold text-white">SMJ-CERT-2026-88192</p>
                <p className="text-xs text-[#BFC3C5]">Purity: 92.5% Sterling Silver • Hallmarked by SM Jewellers Quality Bureau</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 pb-4 border-b border-[#C6A46C]/30">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A46C] uppercase">
              Fresh Off The Atelier
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102C29]">
              Latest Creations
            </h2>
          </div>
          <Link
            href="/shop?filter=new"
            className="mt-3 sm:mt-0 text-xs font-bold uppercase tracking-wider text-[#102C29] hover:text-[#C6A46C] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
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
      </section>

      {/* 6. WHY SM JEWELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A46C] uppercase">
            The Brand Ethos
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
            Why Discerning Patrons Choose Us
          </h2>
          <div className="w-20 h-0.5 bg-[#C6A46C] mx-auto mt-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded border border-[#C6A46C]/25 text-center space-y-3 shadow-sm hover:border-[#C6A46C] transition-colors">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
              <Award className="w-7 h-7 text-[#C6A46C]" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#102C29]">Artisanal Quality</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every curve, prong and polish is overseen by skilled Indian master artisans using nickel-free, skin-safe hypoallergenic precious alloys.
            </p>
          </div>

          <div className="bg-white p-8 rounded border border-[#C6A46C]/25 text-center space-y-3 shadow-sm hover:border-[#C6A46C] transition-colors">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
              <ShieldCheck className="w-7 h-7 text-[#C6A46C]" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#102C29]">Certified Authenticity</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Never buy uncertified silver again. Every 925 sterling piece carries an individual certificate verified online via encrypted QR technology.
            </p>
          </div>

          <div className="bg-white p-8 rounded border border-[#C6A46C]/25 text-center space-y-3 shadow-sm hover:border-[#C6A46C] transition-colors">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
              <Truck className="w-7 h-7 text-[#C6A46C]" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#102C29]">Insured Pan-India Express</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Dispatched with tamper-proof seal packaging via leading courier partners with step-by-step SMS and tracking notifications.
            </p>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS & TESTIMONIALS */}
      <section className="bg-[#F5F0E7]/60 py-16 border-y border-[#C6A46C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-12">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C6A46C] uppercase">
              Stories of Delight
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#102C29]">
              Loved by Customers Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded shadow-sm border border-[#C6A46C]/30 space-y-3">
              <div className="flex text-[#C6A46C]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#202020] italic leading-relaxed">
                &ldquo;The Royal Solitaire 925 Silver ring arrived in stunning velvet packaging. The certificate QR code verified immediately on the website. Unmatched quality for the price.&rdquo;
              </p>
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="font-bold text-[#102C29]">Priya S., Bengaluru</span>
                <span className="text-[10px] text-[#102C29] font-medium bg-[#F5F0E7] px-2 py-0.5 rounded">Verified Purchase</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded shadow-sm border border-[#C6A46C]/30 space-y-3">
              <div className="flex text-[#C6A46C]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#202020] italic leading-relaxed">
                &ldquo;Ordered the Maharani Kundan Choker set for my sister&apos;s sangeet. Everyone assumed it was real gold and polki! The finish and weight are exceptional.&rdquo;
              </p>
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="font-bold text-[#102C29]">Meera Kapoor, New Delhi</span>
                <span className="text-[10px] text-[#102C29] font-medium bg-[#F5F0E7] px-2 py-0.5 rounded">Verified Purchase</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded shadow-sm border border-[#C6A46C]/30 space-y-3">
              <div className="flex text-[#C6A46C]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#202020] italic leading-relaxed">
                &ldquo;The Ecom Express delivery arrived in 48 hours to Hyderabad. Seamless payment on Razorpay. SM Jewellers is now my go-to silver brand.&rdquo;
              </p>
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="font-bold text-[#102C29]">Aditya Rao, Hyderabad</span>
                <span className="text-[10px] text-[#102C29] font-medium bg-[#F5F0E7] px-2 py-0.5 rounded">Verified Purchase</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <Sparkles className="w-6 h-6 text-[#C6A46C] mx-auto" />
        <h2 className="font-serif text-3xl font-bold text-[#102C29]">
          Join The SM Jewellers Privé Club
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
          Subscribe for early access to private silver launches, festival discount codes, and curated jewellery styling advice.
        </p>
        <form className="max-w-md mx-auto flex gap-2 pt-2">
          <input
            type="email"
            placeholder="Enter your email address"
            required
            className="flex-1 px-4 py-3 bg-white border border-[#C6A46C]/50 rounded-sm text-xs focus:outline-none focus:ring-1 focus:ring-[#C6A46C]"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase tracking-wider rounded-sm hover:bg-[#C6A46C] hover:text-[#102C29] transition-colors"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
