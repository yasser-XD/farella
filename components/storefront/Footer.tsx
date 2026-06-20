import Link from "next/link";
import { Send, PhoneCall } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-luxury-black border-t luxury-border mt-auto pt-16 pb-8 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* Brand Info */}
        <div className="space-y-4">
          <Link href="/" className="font-serif text-2xl tracking-widest text-luxury-gold">
            Maison Farella
          </Link>
          <p className="text-sm text-luxury-muted leading-relaxed">
            Exquisite hand-finished jewelry, curated for the modern connoisseur. Every piece is crafted with meticulous attention to detail and premium materials.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-serif text-sm tracking-wider uppercase text-luxury-gold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-luxury-muted">
            <li>
              <Link href="/products" className="hover:text-luxury-gold transition-colors">
                Browse All Catalogue
              </Link>
            </li>
            <li>
              <Link href="/products?category=rings" className="hover:text-luxury-gold transition-colors">
                Rings Collection
              </Link>
            </li>
            <li>
              <Link href="/products?category=necklaces" className="hover:text-luxury-gold transition-colors">
                Necklaces & Pendants
              </Link>
            </li>
            <li>
              <Link href="/products?category=earrings" className="hover:text-luxury-gold transition-colors">
                Fine Earrings
              </Link>
            </li>
          </ul>
        </div>

        {/* Our Process */}
        <div>
          <h4 className="font-serif text-sm tracking-wider uppercase text-luxury-gold mb-4">How It Works</h4>
          <ul className="space-y-2 text-sm text-luxury-muted">
            <li className="flex items-start gap-2">
              <span className="text-luxury-gold font-bold">1.</span>
              <span>Browse and add pieces to your cart.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-luxury-gold font-bold">2.</span>
              <span>Fill in your basic enquiry details.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-luxury-gold font-bold">3.</span>
              <span>Click to send the order to WhatsApp.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-luxury-gold font-bold">4.</span>
              <span>We confirm availability & coordinate delivery.</span>
            </li>
          </ul>
        </div>

        {/* Contact/WhatsApp Info */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm tracking-wider uppercase text-luxury-gold mb-4">Direct Contact</h4>
          <div className="flex items-center gap-3 text-sm text-luxury-muted">
            <PhoneCall size={18} className="text-luxury-gold shrink-0" />
            <span>+91 92463 52887</span>
          </div>
          <div className="p-4 bg-luxury-grey rounded-md border border-luxury-grey/60 space-y-2">
            <p className="text-xs text-luxury-gold font-semibold tracking-wider uppercase">Order Confirmation</p>
            <p className="text-xs text-luxury-muted leading-relaxed">
              We process payments via UPI, bank transfer, or cash on delivery after WhatsApp verification.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-luxury-grey/60 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-luxury-muted">
        <p>© {new Date().getFullYear()} Maison Farella. All Rights Reserved.</p>
        <p className="text-luxury-gold/50">Designed with passion for timeless elegance.</p>
      </div>
    </footer>
  );
}
