import React from "react";
import Link from "next/link";
import { HelpCircle } from "lucide-react";

export default function FaqsPage() {
  const faqs = [
    {
      q: "What does 92.5 Sterling Silver mean?",
      a: "925 Sterling Silver contains 92.5% elemental silver alloyed with 7.5% other strengthening metals (such as copper) to ensure longevity and tarnish resistance. It is the global standard for genuine fine silver jewellery.",
    },
    {
      q: "How do I verify my SM Jewellers 925 Silver Purity Certificate?",
      a: "Every eligible silver item comes with a certificate bearing a unique Certificate Number and an encrypted QR code. You can scan the QR code with your smartphone camera or navigate to our online verification page at /verify-certificate to view purity metrics and issue details.",
    },
    {
      q: "Is artificial jewellery skin-friendly and hypoallergenic?",
      a: "Yes. All our artificial jewellery pieces are crafted with lead-free, nickel-free brass and copper alloys coated with skin-friendly micron gold or rhodium plating designed for comfortable, all-day festive wear.",
    },
    {
      q: "What is your shipping policy and delivery timeline?",
      a: "We offer complimentary express shipping on orders above ₹1,999. Deliveries are dispatched through Ecom Express and leading courier partners within 2-4 business days across India.",
    },
    {
      q: "What is your return and exchange policy?",
      a: "We provide a 7-day hassle-free return and exchange window from the date of delivery. You can raise a return request directly from your My Account dashboard.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Everything you need to know about our jewellery, silver certificates, and orders.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="bg-white p-6 rounded border border-[#C6A46C]/30 shadow-sm space-y-2">
            <h3 className="font-serif font-bold text-sm text-[#102C29]">{f.q}</h3>
            <p className="text-xs text-gray-600 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
