"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  User, 
  Package, 
  FileCheck, 
  MapPin, 
  Heart, 
  LifeBuoy, 
  ShieldCheck, 
  LogOut,
  ChevronRight
} from "lucide-react";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const links = [
    { label: "Overview & Profile", href: "/account", icon: User },
    { label: "My Orders & Invoices", href: "/account/orders", icon: Package },
    { label: "925 Silver Certificates", href: "/account/certificates", icon: FileCheck, badge: "Purity" },
    { label: "My Addresses", href: "/account/addresses", icon: MapPin },
    { label: "Wishlist", href: "/wishlist", icon: Heart },
    { label: "Support & Cases", href: "/account/support", icon: LifeBuoy },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        
        {/* Left Sidebar Menu */}
        <aside className="w-full md:w-64 bg-white border border-[#C6A46C]/30 rounded-sm p-6 space-y-6 shadow-sm shrink-0">
          <div className="border-b border-gray-100 pb-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Account Portal</p>
            <h3 className="font-serif text-lg font-bold text-[#102C29] truncate">
              {session?.user?.name || "Patron"}
            </h3>
            <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
            {((session?.user as any)?.role === "SUPER_ADMIN" || (session?.user as any)?.role === "ADMIN") && (
              <Link
                href="/admin"
                className="mt-2 inline-flex items-center gap-1.5 text-[10px] bg-[#102C29] text-[#C6A46C] font-bold px-2.5 py-1 rounded tracking-wider uppercase"
              >
                <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> Admin Console
              </Link>
            )}
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded transition-colors ${
                    isActive
                      ? "bg-[#102C29] text-[#F5F0E7] font-semibold"
                      : "text-gray-700 hover:bg-[#F5F0E7] hover:text-[#102C29]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <link.icon className={`w-4 h-4 ${isActive ? "text-[#C6A46C]" : "text-gray-400"}`} />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[9px] bg-[#C6A46C] text-[#102C29] font-bold px-1.5 py-0.2 rounded uppercase">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-600 hover:bg-red-50 rounded transition-colors text-left font-medium mt-4 pt-3 border-t border-gray-100"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* Right Content Area */}
        <div className="flex-1 w-full bg-white border border-[#C6A46C]/25 rounded-sm p-6 sm:p-8 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
