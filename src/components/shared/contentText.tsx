import { useLocale } from 'next-intl';
import { isEnglishText } from '@/lib/utils/language';

// Text that may still be English on an Arabic page (Sprint 38). It is marked
// as English and left-to-right, so screen readers pronounce it correctly and
// punctuation stays in place. On English pages it is plain text.
export function ContentText({ children }: { children: string }) {
  const locale = useLocale();
  if (locale === 'en' || !isEnglishText(children)) return children;
  return (
    <span lang="en" dir="ltr">
      {children}
    </span>
  );
}
