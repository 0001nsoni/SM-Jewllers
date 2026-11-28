import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/lib/cart-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "SM JEWELLERS | Haute Joaillerie & Certified 92.5 Sterling Silver",
  description: "Explore exquisite 92.5 Sterling Silver jewellery with digital purity certificates and handcrafted bridal & fashion artificial jewellery. Luxury craftsmanship delivered pan-India.",
  keywords: "925 sterling silver, silver jewellery, certified silver, hallmark silver certificate, artificial jewellery, bridal jewellery, kundan choker, SM Jewellers",
  openGraph: {
    title: "SM JEWELLERS | Luxury 925 Silver & Fashion Jewellery",
    description: "Certified 92.5 Sterling Silver and royal handcrafted artificial jewellery.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased bg-[#FDFCFA] text-[#202020]">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
