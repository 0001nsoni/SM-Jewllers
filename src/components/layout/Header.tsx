"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  ShoppingBag, 
  Heart, 
  User, 
  Search, 
  Menu, 
  X, 
  ShieldCheck, 
  Sparkles,
  LogOut,
  Package,
  FileCheck,
  ChevronDown
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { totalItems: cartCount } = useCart();
  const { totalItems: wishlistCount } = useWishlist();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop All", href: "/shop" },
    { label: "92.5 Sterling Silver", href: "/category/925-sterling-silver", badge: "Certified" },
    { label: "Artificial Jewellery", href: "/category/artificial-jewellery" },
    { label: "New Arrivals", href: "/shop?filter=new" },
    { label: "About Us", href: "/about" },
    { label: "Verify Certificate", href: "/verify-certificate", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FDFCFA]/95 backdrop-blur-md border-b border-[#C6A46C]/25 transition-all">
      {/* 1. Announcement Bar */}
      <div className="bg-[#102C29] text-[#F5F0E7] text-xs py-2 px-4 font-medium tracking-wider text-center border-b border-[#C6A46C]/30 flex items-center justify-center space-x-2">
        <Sparkles className="w-3.5 h-3.5 text-[#C6A46C]" />
        <span>COMPLIMENTARY EXPRESS SHIPPING ON ORDERS ABOVE ₹1,999 • 92.5 HALLMARKED PURITY CERTIFICATE INCLUDED</span>
        <Sparkles className="w-3.5 h-3.5 text-[#C6A46C]" />
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#102C29] hover:text-[#C6A46C] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Luxury Brand Logo */}
          <div className="flex-1 lg:flex-initial flex items-center justify-center lg:justify-start">
            <Link href="/" className="flex flex-col items-center group">
              <span className="font-serif text-2xl sm:text-3xl tracking-[0.2em] font-bold text-[#102C29] group-hover:text-[#C6A46C] transition-colors">
                SM JEWELLERS
              </span>
              <span className="text-[10px] tracking-[0.35em] text-[#C6A46C] font-sans uppercase -mt-1 font-semibold">
                Haute Joaillerie & Silver
              </span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-sm tracking-wider uppercase font-medium transition-colors relative py-1 flex items-center gap-1.5 ${
                    isActive
                      ? "text-[#102C29] font-semibold border-b-2 border-[#C6A46C]"
                      : "text-[#202020]/80 hover:text-[#C6A46C]"
                  }`}
                >
                  {link.icon && <link.icon className="w-3.5 h-3.5 text-[#C6A46C]" />}
                  {link.label}
                  {link.badge && (
                    <span className="text-[9px] bg-[#102C29] text-[#C6A46C] px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-4 sm:space-x-6 text-[#102C29]">
            {/* Search Icon */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1.5 hover:text-[#C6A46C] transition-colors"
              aria-label="Search catalogue"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="p-1.5 hover:text-[#C6A46C] transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C6A46C] text-[#102C29] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Drawer Link */}
            <Link
              href="/cart"
              className="p-1.5 hover:text-[#C6A46C] transition-colors relative"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#102C29] text-[#F5F0E7] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#C6A46C]">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Account / Profile */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="p-1.5 hover:text-[#C6A46C] transition-colors flex items-center gap-1"
                aria-label="Account menu"
              >
                <User className="w-5 h-5" />
                {session?.user && (
                  <span className="hidden md:inline text-xs font-semibold max-w-[80px] truncate">
                    {session.user.name?.split(" ")[0]}
                  </span>
                )}
                <ChevronDown className="w-3 h-3 opacity-60 hidden md:inline" />
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white border border-[#C6A46C]/30 shadow-xl rounded-md py-2 z-50 animate-fade-in"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  {session?.user ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-500">Signed in as</p>
                        <p className="text-sm font-semibold text-[#102C29] truncate">{session.user.name}</p>
                        <span className="inline-block mt-1 text-[10px] bg-[#102C29] text-[#C6A46C] px-2 py-0.5 rounded font-mono font-bold">
                          {((session.user as any).role) || "CUSTOMER"}
                        </span>
                      </div>

                      {/* Admin Portal Shortcut if Admin / Super Admin */}
                      {["SUPER_ADMIN", "ADMIN", "INVENTORY_MANAGER", "ORDER_MANAGER"].includes(
                        ((session.user as any).role) || ""
                      ) && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center px-4 py-2 text-sm text-[#102C29] font-bold bg-[#F5F0E7]/60 hover:bg-[#F5F0E7] transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 mr-2 text-[#C6A46C]" />
                          Admin Console
                        </Link>
                      )}

                      <Link
                        href="/account"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-[#F5F0E7] hover:text-[#102C29]"
                      >
                        <User className="w-4 h-4 mr-2 text-gray-500" />
                        My Profile & Addresses
                      </Link>

                      <Link
                        href="/account/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-[#F5F0E7] hover:text-[#102C29]"
                      >
                        <Package className="w-4 h-4 mr-2 text-gray-500" />
                        My Orders & Invoices
                      </Link>

                      <Link
                        href="/account/certificates"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-[#F5F0E7] hover:text-[#102C29]"
                      >
                        <FileCheck className="w-4 h-4 mr-2 text-gray-500" />
                        My 925 Certificates
                      </Link>

                      <div className="border-t border-gray-100 my-1"></div>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          signOut({ callbackUrl: "/" });
                        }}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2">
                        <Link
                          href="/login"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full block text-center py-2 px-4 rounded bg-[#102C29] text-[#F5F0E7] font-medium text-xs tracking-wider uppercase hover:bg-[#18423e] transition-colors"
                        >
                          Sign In
                        </Link>
                        <p className="text-center text-xs text-gray-500 mt-2">
                          New customer?{" "}
                          <Link
                            href="/register"
                            onClick={() => setUserDropdownOpen(false)}
                            className="text-[#C6A46C] font-semibold underline"
                          >
                            Create Account
                          </Link>
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Search Bar Dropdown */}
        {searchOpen && (
          <div className="py-4 border-t border-[#C6A46C]/20 animate-fade-in">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Search 925 Silver Rings, Kundan Necklaces, Bridal Sets, SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-12 pr-4 py-3 bg-white border border-[#C6A46C]/50 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A46C] shadow-sm text-[#202020]"
                />
                <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
              </div>
              <button
                type="submit"
                className="ml-3 px-6 py-3 bg-[#102C29] text-[#F5F0E7] rounded-full text-xs font-semibold tracking-wider uppercase hover:bg-[#18423e] transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FDFCFA] border-b border-[#C6A46C]/30 px-6 py-6 space-y-4 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-serif tracking-wider text-[#102C29] hover:text-[#C6A46C] py-2 border-b border-gray-100 flex items-center justify-between"
            >
              <span>{link.label}</span>
              {link.badge && (
                <span className="text-[10px] bg-[#102C29] text-[#C6A46C] px-2 py-0.5 rounded font-sans font-bold">
                  {link.badge}
                </span>
              )}
            </Link>
          ))}
          <div className="pt-2">
            <Link
              href="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm text-[#202020] py-2 font-medium"
            >
              Track Order
            </Link>
            <Link
              href="/faqs"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm text-[#202020] py-2 font-medium"
            >
              FAQs & Help
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
