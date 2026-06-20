"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Minus, Plus, MessageSquare, ArrowLeft, CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { buildWhatsAppURL } from "@/lib/whatsapp";
import { dbService } from "@/lib/services/db";

export default function CartPage() {
  const { items, updateQuantity, removeItem, getCartTotal, clearCart, isMounted } = useCart();

  // State
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const cartTotal = getCartTotal();

  const handleSendWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone) return;

    // Log enquiry in DB (switches dynamically between local and Supabase)
    try {
      await dbService.createEnquiry({
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_city: city || undefined,
        customer_note: note || undefined,
        items: items,
        estimated_total: cartTotal,
      });
    } catch (err) {
      console.error("Failed to log enquiry to DB:", err);
    }

    // Build URL
    const url = buildWhatsAppURL({
      cart: items,
      customerName,
      customerPhone,
      city,
      note,
    });

    // Open WhatsApp
    window.open(url, "_blank");

    // Show on-screen confirmation
    setIsSubmitted(true);

    // Clear cart state
    clearCart();
  };

  // Prevent server-side rendering mismatch issues
  if (!isMounted) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center text-luxury-gold">
        Loading shopping bag...
      </div>
    );
  }

  // Submitted / Success State
  if (isSubmitted) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-8 animate-fade-in">
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-500">
          <CheckCircle2 size={48} className="stroke-[1.5]" />
        </div>
        <div className="space-y-3">
          <h1 className="font-serif text-3xl text-luxury-text">Enquiry Sent!</h1>
          <p className="text-sm text-luxury-muted leading-relaxed font-light">
            Thank you, <span className="text-luxury-gold font-semibold">{customerName}</span>. Your enquiry details have been compiled and sent to WhatsApp. 
          </p>
          <p className="text-xs text-luxury-muted/70 leading-relaxed font-light">
            We will chat with you shortly on <span className="text-luxury-gold">{customerPhone}</span> to confirm availability, pricing, shipping costs, and payment details.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover px-6 py-3 rounded text-xs tracking-widest uppercase font-semibold transition-all duration-300"
          >
            <ArrowLeft size={14} />
            <span>Continue Browsing</span>
          </Link>
        </div>
      </div>
    );
  }

  // Empty Cart State
  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 bg-luxury-grey rounded-full flex items-center justify-center mx-auto text-luxury-gold/50 border border-luxury-grey/80">
          <ShoppingBag size={28} className="stroke-[1.5]" />
        </div>
        <h1 className="font-serif text-2xl text-luxury-text font-light">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-luxury-muted max-w-sm mx-auto font-light">
          Browse our collections and discover unique hand-made pieces to add to your collection.
        </p>
        <div className="pt-4">
          <Link
            href="/products"
            className="bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover px-8 py-3 rounded text-xs tracking-widest uppercase font-semibold transition-all duration-300"
          >
            Explore Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 animate-fade-in space-y-10">
      <h1 className="font-serif text-3xl md:text-4xl text-luxury-text font-light">Your Shopping Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Left: Items list (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="border border-luxury-grey/60 rounded-lg overflow-hidden bg-luxury-dark/30 divide-y divide-luxury-grey/60">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                {/* Image & Name */}
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-20 rounded bg-luxury-black border border-luxury-grey/80 overflow-hidden shrink-0">
                    <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base text-luxury-text">{item.productName}</h3>
                    {item.variantName && (
                      <p className="text-xs text-luxury-gold mt-0.5">{item.variantName}</p>
                    )}
                    <p className="text-xs text-luxury-muted mt-1 sm:hidden">
                      ₹{item.price.toLocaleString("en-IN")} each
                    </p>
                  </div>
                </div>

                {/* Actions & Price */}
                <div className="flex items-center justify-between w-full sm:w-auto gap-8 pt-4 sm:pt-0 border-t sm:border-t-0 border-luxury-grey/40">
                  {/* Quantity adjustment */}
                  <div className="flex items-center bg-luxury-grey border border-luxury-grey/80 rounded overflow-hidden scale-90">
                    <button
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                      className="p-2 text-luxury-muted hover:text-luxury-gold"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold text-luxury-text">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                      className="p-2 text-luxury-muted hover:text-luxury-gold"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-luxury-gold">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-luxury-muted hidden sm:block">
                        (₹{item.price.toLocaleString("en-IN")} each)
                      </p>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-luxury-muted hover:text-red-400 p-2 transition-colors"
                    aria-label="Remove Item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-luxury-gold hover:underline font-semibold"
            >
              <ArrowLeft size={12} />
              <span>Continue Shopping</span>
            </Link>
            <button
              onClick={clearCart}
              className="text-xs uppercase tracking-wider text-red-400/80 hover:text-red-400 hover:underline font-semibold"
            >
              Clear Bag
            </button>
          </div>
        </div>

        {/* Right: Summary or Enquiry Form (1/3 width) */}
        <div className="lg:col-span-1 bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6">
          <h2 className="font-serif text-xl text-luxury-gold">Order Summary</h2>

          <div className="space-y-4">
            <div className="flex justify-between text-sm text-luxury-muted pb-4 border-b border-luxury-grey/80">
              <span>Items Total ({items.reduce((acc, item) => acc + item.quantity, 0)})</span>
              <span>₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-luxury-text pb-2">
              <span>Estimated Total</span>
              <span className="text-luxury-gold">₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>
            <p className="text-[10px] text-luxury-muted leading-relaxed">
              * Shipping, custom sizing, and taxes will be computed and confirmed with you directly over WhatsApp.
            </p>
          </div>

          {!showEnquiryForm ? (
            <button
              onClick={() => setShowEnquiryForm(true)}
              className="w-full py-3 bg-luxury-gold text-luxury-black font-bold uppercase tracking-widest text-xs rounded hover:bg-luxury-gold-hover transition-colors flex items-center justify-center gap-2"
            >
              <MessageSquare size={16} />
              <span>Confirm via WhatsApp</span>
            </button>
          ) : (
            <form onSubmit={handleSendWhatsApp} className="space-y-4 border-t border-luxury-grey/80 pt-6 animate-fade-in">
              <p className="text-xs font-semibold text-luxury-gold uppercase tracking-wider">Customer Details</p>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-luxury-muted block">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-luxury-muted block">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
                />
              </div>

              {/* City */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-luxury-muted block">City / Area (Optional)</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
                />
              </div>

              {/* Note */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-luxury-muted block">Special Requests (Optional)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Can you confirm custom size 7 for the ring?"
                  rows={3}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-luxury-gold text-luxury-black font-bold uppercase tracking-widest text-xs rounded hover:bg-luxury-gold-hover transition-colors flex items-center justify-center gap-2 pt-3"
              >
                <MessageSquare size={16} />
                <span>Send to WhatsApp</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
