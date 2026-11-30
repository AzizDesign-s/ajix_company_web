// WhatsApp Business (Sprint 36). The number is public, built into the page
// from NEXT_PUBLIC_WHATSAPP_NUMBER (international format, digits only).

export function getWhatsAppNumber(): string | null {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  return /^\d{8,15}$/.test(digits) ? digits : null;
}

export function whatsAppLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
