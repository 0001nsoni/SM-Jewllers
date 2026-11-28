import React from "react";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Layers, AlertTriangle, ArrowUpDown, History } from "lucide-react";

export default async function AdminInventoryPage() {
  const [inventories, transactions] = await Promise.all([
    prisma.inventory.findMany({
      include: { product: true },
      orderBy: { availableQty: "asc" },
    }),
    prisma.inventoryTransaction.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { inventory: { include: { product: true } } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-[#102C29]">
          Inventory & Warehouse Movement Logs
        </h1>
        <p className="text-xs text-gray-500">
          Real-time stock reservation, low stock alarms, and transaction audit trails
        </p>
      </div>

      {/* Current Stock Levels Table */}
      <div className="bg-white rounded border border-gray-200 shadow-xs p-6 space-y-4">
        <h3 className="font-serif font-bold text-sm text-[#102C29] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#C6A46C]" /> Warehouse Stock Overview
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-y border-gray-200">
              <tr>
                <th className="py-3 px-4">Jewellery Item</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Available</th>
                <th className="py-3 px-4">Reserved</th>
                <th className="py-3 px-4">Sold</th>
                <th className="py-3 px-4">Threshold</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {inventories.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 font-bold text-gray-900">{inv.product.name}</td>
                  <td className="py-3 px-4 font-mono">{inv.product.sku}</td>
                  <td className="py-3 px-4 font-serif font-bold text-base text-[#102C29]">{inv.availableQty}</td>
                  <td className="py-3 px-4 text-amber-700 font-semibold">{inv.reservedQty}</td>
                  <td className="py-3 px-4 text-emerald-800 font-semibold">{inv.soldQty}</td>
                  <td className="py-3 px-4">{inv.lowStockThreshold}</td>
                  <td className="py-3 px-4">
                    {inv.availableQty <= inv.lowStockThreshold ? (
                      <span className="text-[10px] bg-red-50 text-red-700 font-bold px-2 py-0.5 rounded border border-red-200 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded w-fit">
                        Healthy
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Audit History Log */}
      <div className="bg-white rounded border border-gray-200 shadow-xs p-6 space-y-4">
        <h3 className="font-serif font-bold text-sm text-[#102C29] flex items-center gap-2">
          <History className="w-4 h-4 text-[#C6A46C]" /> Recent Stock Movement Audit Trail
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-y border-gray-200">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Movement Type</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Prev → New</th>
                <th className="py-3 px-4">Reason / Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50">
                  <td className="py-2.5 px-4 text-gray-400 font-mono text-[11px]">{formatDate(tx.createdAt)}</td>
                  <td className="py-2.5 px-4 font-semibold text-gray-900">{tx.inventory.product.name}</td>
                  <td className="py-2.5 px-4">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-800">
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-bold">{tx.quantity}</td>
                  <td className="py-2.5 px-4 font-mono">{tx.previousQty} → {tx.newQty}</td>
                  <td className="py-2.5 px-4 text-gray-500">{tx.reason || tx.referenceId || "Direct Update"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
