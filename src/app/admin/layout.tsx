import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Award,
  Tag,
  Star,
  LifeBuoy,
  Settings,
  ShieldCheck,
  Truck,
  ArrowLeft,
  TrendingUp
} from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  // Strict Server-side RBAC verification
  const role = (session?.user as any)?.role;
  const isAuthorized = ["SUPER_ADMIN", "ADMIN", "INVENTORY_MANAGER", "ORDER_MANAGER"].includes(role);

  if (!session?.user || !isAuthorized) {
    redirect("/login?callbackUrl=/admin");
  }

  const adminNav = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Jaipur Silver Pricing", href: "/admin/silver-pricing", icon: TrendingUp, badge: "Live" },
    { label: "Inventory & Logs", href: "/admin/inventory", icon: Layers },
    { label: "Orders & Invoices", href: "/admin/orders", icon: ShoppingBag },
    { label: "925 Silver Certificates", href: "/admin/certificates", icon: Award, badge: "Crucial" },
    { label: "Shipping & Courier", href: "/admin/shipping", icon: Truck },
    { label: "Coupons", href: "/admin/coupons", icon: Tag },
    { label: "Reviews Moderation", href: "/admin/reviews", icon: Star },
    { label: "Support Tickets", href: "/admin/support", icon: LifeBuoy },
    { label: "Auth & Security", href: "/admin/settings/auth", icon: ShieldCheck, badge: "OTP" },
    { label: "Store Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Admin Bar */}
      <header className="bg-[#102C29] text-[#F5F0E7] border-b-2 border-[#C6A46C] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-[#C6A46C] hover:text-white flex items-center gap-1 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
          <span className="text-gray-500">|</span>
          <span className="font-serif font-bold text-base tracking-wider text-[#F5F0E7] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C6A46C]" />
            SM JEWELLERS ADMINISTRATION
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-300 hidden sm:inline">{session.user.name}</span>
          <span className="text-[10px] bg-[#C6A46C] text-[#102C29] font-bold px-2 py-0.5 rounded font-mono">
            {role}
          </span>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Admin Navigation */}
        <aside className="w-full md:w-64 bg-white border-r border-gray-200 p-4 space-y-1 shrink-0">
          <div className="pb-3 mb-2 border-b border-gray-100">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Management Console</p>
          </div>
          {adminNav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-[#F5F0E7] hover:text-[#102C29] rounded transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4 text-gray-500" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] bg-[#102C29] text-[#C6A46C] font-bold px-1.5 py-0.2 rounded">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </aside>

        {/* Main Admin Workspace */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
