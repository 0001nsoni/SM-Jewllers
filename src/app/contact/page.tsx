import React from "react";
import { Mail, Phone, MapPin, Clock, MessageSquare } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#102C29]">
          Connect with SM Jewellers Concierge
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
          Our jewellery specialists are here to assist you with bespoke sizing, 925 silver certificate verification, order tracking, and custom bridal styling.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded border border-[#C6A46C]/30 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
            <Phone className="w-5 h-5 text-[#C6A46C]" />
          </div>
          <h3 className="font-serif font-bold text-sm text-[#102C29]">Phone & WhatsApp</h3>
          <p className="text-xs text-gray-600">+91 98765 43210</p>
          <p className="text-[11px] text-gray-400">Mon - Sat: 10:00 AM - 8:00 PM IST</p>
        </div>

        <div className="bg-white p-6 rounded border border-[#C6A46C]/30 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
            <Mail className="w-5 h-5 text-[#C6A46C]" />
          </div>
          <h3 className="font-serif font-bold text-sm text-[#102C29]">Email Care</h3>
          <p className="text-xs text-gray-600">support@smjewellers.com</p>
          <p className="text-[11px] text-gray-400">Response within 12 business hours</p>
        </div>

        <div className="bg-white p-6 rounded border border-[#C6A46C]/30 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F5F0E7] flex items-center justify-center text-[#102C29]">
            <MapPin className="w-5 h-5 text-[#C6A46C]" />
          </div>
          <h3 className="font-serif font-bold text-sm text-[#102C29]">Flagship Atelier</h3>
          <p className="text-xs text-gray-600">Commercial Street, Bengaluru, Karnataka 560001</p>
          <p className="text-[11px] text-gray-400">Visits by prior appointment</p>
        </div>
      </div>
    </div>
  );
}
