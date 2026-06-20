"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/hooks/useCart";

export default function Header() {
  const { getCartCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const cartCount = getCartCount();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop Catalogue", href: "/products" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Announcement Bar */}
      <div className="bg-luxury-gold text-luxury-black text-center text-xs py-2 tracking-widest font-semibold uppercase px-4">
        Free Shipping in India • Order via WhatsApp
      </div>

      {/* Main Header */}
      <div className="w-full glassmorphism border-b luxury-border py-4 px-6 md:px-12 flex justify-between items-center">
        {/* Mobile menu trigger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-luxury-text hover:text-luxury-gold transition-colors focus:outline-none"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Brand Logo */}
        <Link
          href="/"
          className="font-serif text-xl md:text-2xl tracking-widest font-light text-luxury-gold hover:text-luxury-gold-hover transition-colors absolute left-1/2 md:static transform -translate-x-1/2 md:translate-x-0"
        >
          Maison Farella
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm tracking-wider uppercase transition-colors relative py-1 hover:text-luxury-gold ${
                  isActive ? "text-luxury-gold font-medium" : "text-luxury-text/80"
                }`}
              >
                {link.name}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[1px] bg-luxury-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions (Admin & Cart) */}
        <div className="flex items-center gap-5">
          <Link
            href="/admin/login"
            className="hidden sm:inline-block text-[11px] uppercase tracking-wider text-luxury-muted hover:text-luxury-gold transition-all border border-luxury-grey hover:border-luxury-gold/50 px-3.5 py-1.5 rounded font-semibold"
          >
            Admin Login
          </Link>

          {/* Cart Icon */}
          <Link
            href="/cart"
            className="relative text-luxury-text hover:text-luxury-gold transition-colors p-1"
            aria-label="Shopping Cart"
          >
            <ShoppingBag size={22} className="stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-luxury-gold text-luxury-black text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 top-[77px] z-40 bg-luxury-black/95 backdrop-blur-md transition-all duration-300">
          <nav className="flex flex-col space-y-6 p-8 border-t luxury-border">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`text-lg tracking-wider uppercase transition-colors py-2 border-b border-luxury-grey/40 ${
                    isActive ? "text-luxury-gold" : "text-luxury-text/80"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <Link
              href="/admin/login"
              onClick={() => setIsOpen(false)}
              className="text-lg tracking-wider uppercase transition-colors py-2 border-b border-luxury-grey/40 text-luxury-gold"
            >
              Admin Login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
