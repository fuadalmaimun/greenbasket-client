import type { Metadata } from "next";
import { ReactNode } from "react";
import AiAssistant from "@/components/AiAssistant";
import Footer from "@/components/Footer";
import MobileNav from "@/components/MobileNav";
import Navbar from "@/components/Navbar";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenBasket - Smart Grocery Marketplace",
  description:
    "Fresh groceries from trusted local stores, delivered to your door. Shop, pay securely and track your order with GreenBasket.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-[70vh] pb-20 md:pb-0">{children}</main>
          <Footer />
          <MobileNav />
          <AiAssistant />
        </Providers>
      </body>
    </html>
  );
}
