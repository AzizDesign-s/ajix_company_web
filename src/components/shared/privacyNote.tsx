import { useTranslations } from 'next-intl';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

// Link to the privacy policy under the consent box of both forms (Sprint 40).
// Opens in a new tab so that a half-filled form is not lost.
export function PrivacyNote({ className }: { className?: string }) {
  const t = useTranslations('Legal');
  return (
    <p className={cn('text-muted text-sm', className)}>
      {t.rich('privacyNote', {
        link: (chunks) => (
          <Link
            href={staticRoutes.privacyPolicy}
            target="_blank"
            rel="noopener"
            className="text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
          >
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}
