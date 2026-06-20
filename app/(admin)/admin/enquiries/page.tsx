"use client";

import { useEffect, useState } from "react";
import { Mail, Search, MessageSquare, Calendar, ChevronDown, ChevronUp, MapPin, Phone } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Enquiry } from "@/lib/types";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadEnquiries() {
      try {
        const data = await dbService.getEnquiries();
        setEnquiries(data);
      } catch (err) {
        console.error("Failed to load enquiries:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadEnquiries();
  }, []);

  const handleToggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleWhatsAppChat = (phone: string, name: string) => {
    // Clean phone number (keep digits only)
    let cleanPhone = phone.replace(/\D/g, "");
    // Default country code to India if not specified (10 digits)
    if (cleanPhone.length === 10) {
      cleanPhone = `91${cleanPhone}`;
    }
    const message = `Hello ${name}! This is Maison Farella. We received your order enquiry and would love to follow up with you.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const filteredEnquiries = enquiries.filter(
    (enq) =>
      enq.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enq.customer_phone.includes(searchQuery) ||
      (enq.customer_city && enq.customer_city.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl text-luxury-text font-light">Order Enquiries</h1>
        <p className="text-xs text-luxury-muted">Review, inspect and follow up on customer enquiries submitted via WhatsApp.</p>
      </div>

      {/* Control bar */}
      <div className="flex bg-luxury-dark/40 p-4 border luxury-border rounded-md justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
          <input
            type="text"
            placeholder="Search by customer name, phone, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-luxury-grey text-xs text-luxury-text pl-10 pr-4 py-2 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
          />
        </div>
        <div className="text-[10px] text-luxury-muted uppercase tracking-wider font-semibold">
          {filteredEnquiries.length} Recorded
        </div>
      </div>

      {/* Enquiries List */}
      {isLoading ? (
        <div className="text-center py-20 text-luxury-gold">Loading enquiries...</div>
      ) : filteredEnquiries.length > 0 ? (
        <div className="space-y-4">
          {filteredEnquiries.map((enq) => {
            const isExpanded = expandedId === enq.id;
            return (
              <div
                key={enq.id}
                className={`bg-luxury-grey rounded-lg border transition-all duration-300 ${
                  isExpanded ? "border-luxury-gold/30" : "border-luxury-grey/60"
                }`}
              >
                {/* Header view */}
                <div
                  onClick={() => handleToggleExpand(enq.id)}
                  className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-luxury-black/10 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-luxury-text">{enq.customer_name}</span>
                      <span className="text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-luxury-gold/25 bg-luxury-gold/5 text-luxury-gold">
                        Ref: {enq.id.substring(4, 10).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-luxury-muted">
                      <span className="flex items-center gap-1.5">
                        <Phone size={12} />
                        <span>{enq.customer_phone}</span>
                      </span>
                      {enq.customer_city && (
                        <span className="flex items-center gap-1.5">
                          <MapPin size={12} />
                          <span>{enq.customer_city}</span>
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        <span>
                          {new Date(enq.created_at).toLocaleString("en-US", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 self-stretch sm:self-auto justify-between border-t border-luxury-black/15 pt-3 sm:border-0 sm:pt-0">
                    <div className="text-right">
                      <p className="text-[10px] text-luxury-muted uppercase tracking-wider font-bold">Estimated Total</p>
                      <p className="text-sm font-bold text-luxury-gold">
                        ₹{Number(enq.estimated_total).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="text-luxury-muted">
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </div>

                {/* Expanded Itemized Detail Panel */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-luxury-black/25 pt-4 space-y-6 animate-fade-in bg-luxury-black/10">
                    {/* Item list */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] uppercase tracking-widest text-luxury-muted font-bold">Items Requested</h4>
                      <div className="border border-luxury-grey rounded overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-luxury-black/35 bg-luxury-dark/30 text-[10px] uppercase font-bold text-luxury-muted">
                              <th className="p-3">Item</th>
                              <th className="p-3">Options</th>
                              <th className="p-3 text-right">Price</th>
                              <th className="p-3 text-center">Qty</th>
                              <th className="p-3 text-right">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {enq.items.map((item, idx) => (
                              <tr key={idx} className="border-b border-luxury-black/15 text-luxury-text hover:bg-luxury-black/10">
                                <td className="p-3 font-semibold">{item.productName}</td>
                                <td className="p-3 text-luxury-muted">{item.variantName || "—"}</td>
                                <td className="p-3 text-right">₹{item.price.toLocaleString("en-IN")}</td>
                                <td className="p-3 text-center font-medium">{item.quantity}</td>
                                <td className="p-3 text-right font-semibold text-luxury-gold">
                                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Customer Notes */}
                    {enq.customer_note && (
                      <div className="space-y-1.5 p-3.5 bg-luxury-black/30 border border-luxury-grey rounded text-xs">
                        <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-bold block">
                          Customer Note
                        </span>
                        <p className="text-luxury-text italic leading-relaxed font-light">
                          &ldquo;{enq.customer_note}&rdquo;
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        onClick={() => handleWhatsAppChat(enq.customer_phone, enq.customer_name)}
                        className="flex items-center gap-2 py-2.5 px-6 bg-emerald-500 hover:bg-emerald-600 text-luxury-black text-xs font-bold uppercase tracking-wider rounded transition-colors"
                      >
                        <MessageSquare size={14} />
                        <span>Chat via WhatsApp</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-luxury-grey border border-dashed border-luxury-grey/80 rounded-lg space-y-4">
          <Mail size={32} className="mx-auto text-luxury-muted" />
          <p className="text-xs text-luxury-muted">No enquiries found.</p>
        </div>
      )}
    </div>
  );
}
