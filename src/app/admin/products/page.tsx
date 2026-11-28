import React from "react";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { Plus, ShieldCheck, Edit, Trash2, Sparkles } from "lucide-react";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: true,
      inventory: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#102C29]">
            Product Catalogue Management
          </h1>
          <p className="text-xs text-gray-500">
            Manage Artificial Jewellery and certified 92.5 Sterling Silver creations
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="px-4 py-2 bg-[#102C29] text-[#F5F0E7] text-xs font-serif font-bold uppercase rounded flex items-center gap-1.5 hover:bg-[#18423e]"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase font-bold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Name & SKU</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Base Price</th>
                <th className="py-3 px-4">MRP</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">925 Certified?</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const img = p.images[0]?.url || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800";
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="py-2.5 px-4">
                      <div className="relative w-12 h-12 rounded overflow-hidden bg-gray-100 border border-gray-200">
                        <Image src={img} alt={p.name} fill className="object-cover" />
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <p className="font-bold text-gray-900">{p.name}</p>
                      <p className="text-[11px] font-mono text-gray-400">{p.sku}</p>
                    </td>
                    <td className="py-2.5 px-4 font-medium text-gray-700">{p.category.name}</td>
                    <td className="py-2.5 px-4 font-serif font-bold text-[#102C29]">{formatPrice(p.basePrice)}</td>
                    <td className="py-2.5 px-4 text-gray-400 line-through">{formatPrice(p.mrp)}</td>
                    <td className="py-2.5 px-4 font-bold">
                      <span className={p.inventory?.availableQty && p.inventory.availableQty <= 5 ? "text-amber-700" : "text-emerald-800"}>
                        {p.inventory?.availableQty ?? 0}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      {p.isSilverEligible ? (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-[#102C29] text-[#C6A46C] font-bold px-2 py-0.5 rounded">
                          <ShieldCheck className="w-3 h-3 text-[#C6A46C]" /> Yes (92.5%)
                        </span>
                      ) : (
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          Artificial
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-2">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="text-gray-600 hover:text-[#102C29] inline-block p-1"
                        title="Edit Product"
                      >
                        <Edit className="w-4 h-4" />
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
