import React from "react";

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 text-xs sm:text-sm text-gray-700 leading-relaxed">
      <h1 className="font-serif text-3xl font-bold text-[#102C29] border-b border-[#C6A46C]/30 pb-4">
        Shipping & Delivery Policy
      </h1>
      <p>
        At <strong>SM JEWELLERS</strong>, we are committed to delivering your jewellery safely, securely, and expeditiously. All shipments are insured and packaged in tamper-evident luxury containers.
      </p>
      <h3 className="font-serif font-bold text-base text-[#102C29] pt-2">Shipping Charges & Free Delivery</h3>
      <p>
        • Orders with a net subtotal of ₹1,999 or above receive <strong>Complimentary Express Shipping</strong> pan-India.
        <br />
        • For orders below ₹1,999, a nominal standard express shipping charge of ₹99 is applied at checkout.
      </p>
      <h3 className="font-serif font-bold text-base text-[#102C29] pt-2">Courier Partners & Tracking</h3>
      <p>
        We partner with premier logistics providers including Ecom Express, Delhivery, and Blue Dart. Once dispatched, an AWB tracking number and live tracking link are issued via SMS, email, and accessible in your customer account.
      </p>
      <h3 className="font-serif font-bold text-base text-[#102C29] pt-2">Delivery Timelines</h3>
      <p>
        • Metro Cities: 2 to 3 business days
        <br />
        • Rest of India: 3 to 5 business days
      </p>
    </div>
  );
}
