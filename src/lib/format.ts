/**
 * Format an integer INR price for display (e.g., 1499 -> "₹1,499").
 */
export function formatInr(priceInr: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(priceInr);
}

/**
 * Build a WhatsApp chat URL using NEXT_PUBLIC_WHATSAPP_NUMBER.
 */
export function getWhatsAppUrl(message?: string): string {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const digits = rawNumber.replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Build the pre-filled WhatsApp order message for a product and optional size.
 */
export function buildProductOrderMessage(name: string, size?: string): string {
  if (size) {
    return `Hi RR Revera, I'd like to order ${name} (size ${size})`;
  }
  return `Hi RR Revera, I'd like to order ${name}`;
}
