import { EnquiryDetails } from "./types";

export function buildWhatsAppURL(details: EnquiryDetails): string {
  const { cart, customerName, customerPhone, city, note } = details;
  const ownerWhatsapp = process.env.NEXT_PUBLIC_OWNER_WHATSAPP || "919246352887"; // Fallback to user number

  const itemLines = cart
    .map((item, i) => {
      const variant = item.variantName ? ` (${item.variantName})` : "";
      return `${i + 1}. *${item.productName}${variant}* — ₹${item.price.toLocaleString("en-IN")} × ${item.quantity}`;
    })
    .join("\n");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const message = [
    `Hello! I'd like to enquire about the following items:`,
    ``,
    `🛍️ *Order Enquiry*`,
    ``,
    itemLines,
    ``,
    `💰 *Estimated Total:* ₹${total.toLocaleString("en-IN")}`,
    ``,
    `👤 *Name:* ${customerName}`,
    `📞 *Phone:* ${customerPhone}`,
    city ? `📍 *City/Area:* ${city}` : null,
    note ? `📝 *Note:* ${note}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${ownerWhatsapp}?text=${encodeURIComponent(message)}`;
}
