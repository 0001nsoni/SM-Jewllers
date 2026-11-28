import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 text-xs sm:text-sm text-gray-700 leading-relaxed">
      <h1 className="font-serif text-3xl font-bold text-[#102C29] border-b border-[#C6A46C]/30 pb-4">
        Privacy Policy
      </h1>
      <p>
        SM JEWELLERS values the trust you place in us. We adhere to stringent confidentiality and security standards to safeguard your personal data, transaction records, and certificate credentials.
      </p>
      <h3 className="font-serif font-bold text-base text-[#102C29] pt-2">Data We Collect</h3>
      <p>
        When you make a purchase or register an account, we collect your name, shipping address, contact phone number, and email address necessary for order fulfilment, invoice generation, and silver certificate registration.
      </p>
      <h3 className="font-serif font-bold text-base text-[#102C29] pt-2">Payment Security</h3>
      <p>
        All digital payment transactions are processed through RBI-authorized payment gateways (Razorpay) using end-to-end 256-bit SSL encryption. SM Jewellers does not store full credit/debit card numbers or CVV on its servers.
      </p>
    </div>
  );
}
