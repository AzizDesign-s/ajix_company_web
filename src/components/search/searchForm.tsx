'use client';

import { useState, type FormEvent, type Ref } from 'react';
import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { controlClasses } from '@/components/ui/field';
import { useRouter } from '@/i18n/navigation';
import { SEARCH_QUERY_MAX } from '@/lib/search/query';
import { cn } from '@/lib/utils/cn';

interface SearchFormProps {
  id: string;
  defaultValue?: string;
  inputRef?: Ref<HTMLInputElement>;
  /** Called after a non-empty query is submitted (e.g. to close a dialog). */
  onSubmitted?: () => void;
  className?: string;
}

// Site search form. With JavaScript it navigates client-side to
// /{locale}/search?q=…; without it, the native GET submission does the same.
export function SearchForm({
  id,
  defaultValue = '',
  inputRef,
  onSubmitted,
  className,
}: SearchFormProps) {
  const t = useTranslations('Search');
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim().slice(0, SEARCH_QUERY_MAX);
    if (!q) return;
    router.push({ pathname: '/search', query: { q } });
    onSubmitted?.();
  }

  return (
    <form
      role="search"
      action={`/${locale}/search`}
      method="get"
      onSubmit={handleSubmit}
      className={cn('flex gap-2', className)}
    >
      <label htmlFor={id} className="sr-only">
        {t('label')}
      </label>
      <input
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        maxLength={SEARCH_QUERY_MAX}
        placeholder={t('placeholder')}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(controlClasses, 'min-w-0 flex-1')}
      />
      <button
        type="submit"
        aria-label={t('submit')}
        className="bg-primary text-on-accent hover:bg-blue-light focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <Search size={18} aria-hidden="true" />
      </button>
    </form>
  );
}
