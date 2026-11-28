import React from "react";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Package, ShieldCheck, MapPin, ArrowRight } from "lucide-react";

export default async function AccountOverviewPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/account");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      addresses: true,
      orders: {
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { items: true, silverCertificates: true },
      },
      silverCertificates: {
        orderBy: { issueDate: "desc" },
        take: 3,
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const defaultShippingAddress = user.addresses.find((a) => a.type === "SHIPPING" && a.isDefault) || user.addresses[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-[#C6A46C]/30 pb-4 flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Patron Overview
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Welcome back, {user.name}.
          </p>
        </div>
        <span className="text-xs bg-[#102C29] text-[#C6A46C] px-3 py-1 rounded font-bold font-mono">
          {user.role}
        </span>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-[#F5F0E7]/60 rounded border border-[#C6A46C]/30 space-y-1">
          <p className="text-xs text-gray-500 font-semibold uppercase">Total Orders</p>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{user.orders.length}</p>
        </div>

        <div className="p-4 bg-[#F5F0E7]/60 rounded border border-[#C6A46C]/30 space-y-1">
          <p className="text-xs text-gray-500 font-semibold uppercase">925 Silver Certificates</p>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{user.silverCertificates.length}</p>
        </div>

        <div className="p-4 bg-[#F5F0E7]/60 rounded border border-[#C6A46C]/30 space-y-1">
          <p className="text-xs text-gray-500 font-semibold uppercase">Saved Addresses</p>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{user.addresses.length}</p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-lg font-bold text-[#102C29]">
            Recent Orders
          </h3>
          <Link href="/account/orders" className="text-xs text-[#C6A46C] font-semibold hover:underline flex items-center gap-1">
            View All Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {user.orders.length === 0 ? (
          <p className="text-xs text-gray-500 py-4">You have not placed any orders yet.</p>
        ) : (
          <div className="border border-gray-200 rounded divide-y divide-gray-100">
            {user.orders.map((o) => (
              <div key={o.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs">
                <div className="space-y-1">
                  <span className="font-mono font-bold text-[#102C29]">{o.orderNumber}</span>
                  <p className="text-gray-500">{formatDate(o.createdAt)} • {o.items.length} items</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-gray-900">{formatPrice(o.grandTotal)}</span>
                  <span className="bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                    {o.status}
                  </span>
                  <Link
                    href={`/account/orders/${o.id}`}
                    className="px-3 py-1 bg-[#102C29] text-[#F5F0E7] text-[11px] font-semibold rounded hover:bg-[#18423e]"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Delivery Address */}
      <div className="space-y-3 pt-4 border-t border-gray-100">
        <h3 className="font-serif text-lg font-bold text-[#102C29]">
          Default Shipping Address
        </h3>
        {defaultShippingAddress ? (
          <div className="p-4 bg-gray-50 rounded border border-gray-200 text-xs text-gray-700 space-y-1 max-w-md">
            <p className="font-bold text-gray-900">{defaultShippingAddress.fullName}</p>
            <p>{defaultShippingAddress.addressLine1}</p>
            {defaultShippingAddress.addressLine2 && <p>{defaultShippingAddress.addressLine2}</p>}
            <p>{defaultShippingAddress.city}, {defaultShippingAddress.state} - {defaultShippingAddress.postalCode}</p>
            <p className="text-gray-500">Phone: {defaultShippingAddress.phone}</p>
          </div>
        ) : (
          <p className="text-xs text-gray-500">No default shipping address on file.</p>
        )}
      </div>
    </div>
  );
}
