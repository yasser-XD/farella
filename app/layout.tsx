import type { Metadata } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Maison Farella | Premium Fashion Jewelry",
  description: "Explore our collection of premium artificial rings, necklaces, earrings, and bracelets from Maison Farella. Crafted with french elegance and secured via WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-luxury-black text-luxury-text selection:bg-luxury-gold selection:text-luxury-black">
        {children}
      </body>
    </html>
  );
}
