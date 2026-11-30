import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getWhatsAppNumber, whatsAppLink } from '@/config/whatsapp';

// Floating WhatsApp button (Sprint 36): bottom corner on the end side (left
// in Arabic). Hidden until a number is configured. WhatsApp's darker green
// keeps the white icon above 3:1 contrast.
export function WhatsAppButton() {
  const t = useTranslations('WhatsApp');
  const number = getWhatsAppNumber();
  if (!number) return null;

  return (
    <a
      href={whatsAppLink(number, t('prefill'))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('label')}
      title={t('label')}
      data-testid="whatsapp-button"
      className="focus-visible:ring-ring focus-visible:ring-offset-background fixed end-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#128C7E] text-white shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100 print:hidden"
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}
