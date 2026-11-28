import React from "react";
import prisma from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { 
  TrendingUp, 
  ShoppingBag, 
  Package, 
  Award, 
  Users, 
  AlertTriangle,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

export default async function AdminDashboardOverview() {
  const [
    totalOrders,
    totalProducts,
    totalUsers,
    totalCertificates,
    recentOrders,
    lowStockProducts,
    silverOrdersCount,
    artificialOrdersCount,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count(),
    prisma.silverCertificate.count(),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { items: true, silverCertificates: true },
    }),
    prisma.inventory.findMany({
      where: { availableQty: { lte: 5 } },
      include: { product: true },
    }),
    prisma.orderItem.count({ where: { isSilverEligible: true } }),
    prisma.orderItem.count({ where: { isSilverEligible: false } }),
  ]);

  const allOrders = await prisma.order.findMany({
    select: { grandTotal: true, paymentStatus: true },
  });

  const totalRevenue = allOrders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.grandTotal, 0);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Enterprise Executive Dashboard
          </h1>
          <p className="text-xs text-gray-500">
            Real-time analytics for SM Jewellers transactions, inventory, and certificate registry.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products/new"
            className="px-4 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded hover:bg-[#18423e]"
          >
            + Add New Product
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded border border-gray-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-gray-500">
            <span className="text-xs font-semibold uppercase">Total Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#102C29]">
            {formatPrice(totalRevenue)}
          </p>
          <p className="text-[11px] text-gray-500">Verified received orders</p>
        </div>

        <div className="bg-white p-5 rounded border border-gray-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-gray-500">
            <span className="text-xs font-semibold uppercase">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{totalOrders}</p>
          <p className="text-[11px] text-gray-500">Processed through checkout</p>
        </div>

        <div className="bg-white p-5 rounded border border-gray-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-gray-500">
            <span className="text-xs font-semibold uppercase">925 Silver Certificates</span>
            <Award className="w-4 h-4 text-[#C6A46C]" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{totalCertificates}</p>
          <p className="text-[11px] text-emerald-700 font-semibold">100% Verified Hallmarks</p>
        </div>

        <div className="bg-white p-5 rounded border border-gray-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-gray-500">
            <span className="text-xs font-semibold uppercase">Active Patrons</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#102C29]">{totalUsers}</p>
          <p className="text-[11px] text-gray-500">Registered customer accounts</p>
        </div>
      </div>

      {/* Category Performance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded border border-gray-200 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-sm text-[#102C29]">
            Department Volume Ratio
          </h3>
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>92.5 Sterling Silver</span>
                <span>{silverOrdersCount} items sold</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-[#102C29] h-2 rounded-full"
                  style={{
                    width: `${
                      silverOrdersCount + artificialOrdersCount > 0
                        ? (silverOrdersCount / (silverOrdersCount + artificialOrdersCount)) * 100
                        : 50
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Artificial & Bridal Jewellery</span>
                <span>{artificialOrdersCount} items sold</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-[#C6A46C] h-2 rounded-full"
                  style={{
                    width: `${
                      silverOrdersCount + artificialOrdersCount > 0
                        ? (artificialOrdersCount / (silverOrdersCount + artificialOrdersCount)) * 100
                        : 50
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-2 bg-white p-6 rounded border border-gray-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-sm text-[#102C29] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Low Inventory Warnings ({lowStockProducts.length})
            </h3>
            <Link href="/admin/inventory" className="text-xs text-[#C6A46C] font-semibold hover:underline">
              Manage Warehouse Stock
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-gray-500 py-4">All inventory levels are adequately stocked.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-xs">
              {lowStockProducts.slice(0, 4).map((inv) => (
                <div key={inv.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900">{inv.product.name}</p>
                    <p className="text-[11px] text-gray-400 font-mono">SKU: {inv.product.sku}</p>
                  </div>
                  <span className="text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                    {inv.availableQty} units left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden space-y-4 p-6">
        <div className="flex justify-between items-center">
          <h3 className="font-serif font-bold text-sm text-[#102C29]">
            Recent Orders & Fulfilment
          </h3>
          <Link href="/admin/orders" className="text-xs text-[#C6A46C] font-semibold hover:underline flex items-center gap-1">
            View All Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-y border-gray-200">
              <tr>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((ord) => {
                const addr = JSON.parse(ord.shippingAddressJson || "{}");
                return (
                  <tr key={ord.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-bold text-[#102C29]">{ord.orderNumber}</td>
                    <td className="py-3 px-4">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 px-4 font-medium text-gray-900">{addr.fullName || "Patron"}</td>
                    <td className="py-3 px-4 font-serif font-bold text-gray-900">{formatPrice(ord.grandTotal)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ord.paymentStatus === "PAID" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                      }`}>
                        {ord.paymentStatus} ({ord.paymentMethod})
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-gray-100 text-gray-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="text-[#102C29] font-bold hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
