import React from "react";
import { Award, ShieldCheck, Heart, Sparkles } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="text-center space-y-4">
        <span className="text-xs font-semibold tracking-[0.25em] text-[#C6A46C] uppercase">
          Heritage & Craftsmanship
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#102C29]">
          The Story of SM JEWELLERS
        </h1>
        <div className="w-24 h-0.5 bg-[#C6A46C] mx-auto" />
      </div>

      <div className="prose max-w-none text-xs sm:text-sm text-gray-700 leading-relaxed space-y-6">
        <p className="text-base sm:text-lg text-[#102C29] font-serif text-center max-w-3xl mx-auto leading-relaxed">
          &ldquo;Born out of a deep reverence for classical Indian jewellery artistry and contemporary silver design, SM Jewellers was established to bring verifiable purity and majestic luxury to modern patrons.&rdquo;
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          <div className="relative aspect-[4/3] rounded overflow-hidden border border-[#C6A46C]/30 shadow">
            <Image
              src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop"
              alt="Artisanal Jewellery Crafting"
              fill
              className="object-cover"
            />
          </div>
          <div className="space-y-4 flex flex-col justify-center">
            <h3 className="font-serif text-xl font-bold text-[#102C29]">
              The 92.5 Sterling Silver Promise
            </h3>
            <p>
              In an industry where silver purity is often uncertain, SM Jewellers introduced an absolute guarantee: each eligible sterling silver piece is hallmarked with 92.5% elemental purity and backed by a digitally verifiable SM Jewellers Purity Certificate with an encrypted QR code.
            </p>
            <p>
              Patrons, insurers, or giftees can instantly verify item weights, purity metrics, and order authenticity with zero ambiguity.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          <div className="space-y-4 flex flex-col justify-center order-2 md:order-1">
            <h3 className="font-serif text-xl font-bold text-[#102C29]">
              Royal Bridal & Fashion Jewellery
            </h3>
            <p>
              Our Artificial Jewellery collections capture the opulence of royal Indian dynasties. From heritage Kundan chokers handcrafted in Jaipur to South Indian temple jhumkas and Austrian crystal cocktail necklaces, every adornment is fashioned with skin-safe, anti-tarnish hypoallergenic alloys.
            </p>
          </div>
          <div className="relative aspect-[4/3] rounded overflow-hidden border border-[#C6A46C]/30 shadow order-1 md:order-2">
            <Image
              src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop"
              alt="Royal Kundan Choker Set"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
