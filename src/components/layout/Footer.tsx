import React from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Award, 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  Facebook, 
  Sparkles 
} from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#102C29] text-[#F5F0E7] border-t-2 border-[#C6A46C]/50 mt-20">
      {/* 1. Value Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-[#C6A46C]/20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#18423e] flex items-center justify-center mb-3 text-[#C6A46C] border border-[#C6A46C]/30">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#F5F0E7]">92.5 Hallmark Silver</h4>
            <p className="text-xs text-[#BFC3C5] mt-1">Official purity certificate with each silver jewel</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#18423e] flex items-center justify-center mb-3 text-[#C6A46C] border border-[#C6A46C]/30">
              <Truck className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#F5F0E7]">Insured Express Delivery</h4>
            <p className="text-xs text-[#BFC3C5] mt-1">Free express shipping above ₹1,999 pan-India</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#18423e] flex items-center justify-center mb-3 text-[#C6A46C] border border-[#C6A46C]/30">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#F5F0E7]">7-Day Easy Returns</h4>
            <p className="text-xs text-[#BFC3C5] mt-1">Hassle-free reverse pick-up and exchange</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#18423e] flex items-center justify-center mb-3 text-[#C6A46C] border border-[#C6A46C]/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#F5F0E7]">100% Secure Payments</h4>
            <p className="text-xs text-[#BFC3C5] mt-1">Razorpay, UPI, NetBanking & Cash on Delivery</p>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-2xl tracking-[0.25em] font-bold text-[#F5F0E7]">
                SM JEWELLERS
              </span>
              <p className="text-[11px] tracking-[0.3em] text-[#C6A46C] uppercase font-semibold">
                Haute Joaillerie & Silver
              </p>
            </Link>
            <p className="text-xs text-[#BFC3C5] leading-relaxed max-w-sm">
              Crafting timeless luxury since inception. Specializing in authentic 92.5 Sterling Silver jewellery with digitally verifiable purity certificates and handcrafted bridal & party wear artificial jewellery.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#18423e] flex items-center justify-center text-[#C6A46C] hover:bg-[#C6A46C] hover:text-[#102C29] transition-all">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#18423e] flex items-center justify-center text-[#C6A46C] hover:bg-[#C6A46C] hover:text-[#102C29] transition-all">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-[#C6A46C] mb-4">
              Categories
            </h4>
            <ul className="space-y-2 text-xs text-[#BFC3C5]">
              <li>
                <Link href="/category/925-sterling-silver" className="hover:text-[#F5F0E7] transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#C6A46C]" /> 925 Sterling Silver
                </Link>
              </li>
              <li>
                <Link href="/category/925-silver-rings" className="hover:text-[#F5F0E7] transition-colors">
                  Silver Solitaire Rings
                </Link>
              </li>
              <li>
                <Link href="/category/925-silver-necklaces" className="hover:text-[#F5F0E7] transition-colors">
                  Silver Chains & Necklaces
                </Link>
              </li>
              <li>
                <Link href="/category/artificial-jewellery" className="hover:text-[#F5F0E7] transition-colors">
                  Artificial Jewellery
                </Link>
              </li>
              <li>
                <Link href="/category/bridal-sets" className="hover:text-[#F5F0E7] transition-colors">
                  Royal Kundan Bridal Sets
                </Link>
              </li>
              <li>
                <Link href="/category/artificial-earrings" className="hover:text-[#F5F0E7] transition-colors">
                  Temple Jhumkas & Earrings
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-[#C6A46C] mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs text-[#BFC3C5]">
              <li>
                <Link href="/verify-certificate" className="text-[#C6A46C] font-semibold hover:underline flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verify 925 Certificate
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#F5F0E7] transition-colors">
                  Track Your Shipment
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-[#F5F0E7] transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-[#F5F0E7] transition-colors">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[#F5F0E7] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F5F0E7] transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-[#C6A46C] mb-4">
              Headquarters
            </h4>
            <div className="space-y-3 text-xs text-[#BFC3C5]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-0.5" />
                <span>SM Jewellers Flagship Suite, Commercial Street, Bengaluru 560001, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A46C] shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C6A46C] shrink-0" />
                <span>support@smjewellers.com</span>
              </div>
              <div className="pt-2 text-[11px] text-[#C6A46C]">
                Mon – Sat: 10:00 AM – 8:00 PM IST
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Legal & Copyright */}
      <div className="border-t border-[#C6A46C]/20 bg-[#0b1d1b] py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-[#BFC3C5]/70 gap-4">
          <p>© {new Date().getFullYear()} SM JEWELLERS. All Rights Reserved. Pure Hallmark 92.5 Silver.</p>
          <div className="flex space-x-6 text-[11px]">
            <Link href="/privacy-policy" className="hover:text-[#C6A46C] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#C6A46C] transition-colors">Terms & Conditions</Link>
            <Link href="/shipping-policy" className="hover:text-[#C6A46C] transition-colors">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
