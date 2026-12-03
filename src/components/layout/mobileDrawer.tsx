'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SearchForm } from '@/components/search/searchForm';
import { Logo } from '@/components/shared/logo';
import { ThemeSegmented } from '@/components/theme/themeSegmented';
import { Button } from '@/components/ui/button';
import { headerCta, megaMenus, primaryNavigation, secondaryNavigation } from '@/config/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

interface MobileDrawerProps {
  id: string;
  open: boolean;
  onClose: () => void;
}

const DESKTOP_QUERY = '(min-width: 1024px)';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Mobile navigation drawer on the native <dialog> element: showModal() gives
// focus trapping, inert background and Escape. Content renders only while
// open, so closed drawers add nothing to the page.
export function MobileDrawer({ id, open, onClose }: MobileDrawerProps) {
  const t = useTranslations('Navigation');
  const m = useTranslations('MegaMenu');
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) return;
    document.body.style.overflow = '';
    openerRef.current?.focus?.();
    openerRef.current = null;
  }, [open]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Close if the viewport grows to desktop while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const media = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [open, onClose]);

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    const target = event.target as HTMLElement;
    // Backdrop click (the dialog element itself) or any link closes it.
    if (target === dialogRef.current || target.closest('a')) onClose();
  }

  const linkClasses = (active: boolean) =>
    cn(
      'border-border focus-visible:ring-ring flex min-h-12 items-center rounded-md border-b text-lg font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
      active ? 'text-eyebrow' : 'text-foreground hover:text-eyebrow',
    );

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-label={t('menuTitle')}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={handleClick}
      className="drawer-panel border-border bg-background text-foreground backdrop:bg-background/80 my-0 ms-auto me-0 h-dvh max-h-none w-[85%] max-w-sm border-s p-0 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="flex h-full flex-col gap-8 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <Logo variant="full" />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('closeMenu')}
              className="border-border focus-visible:ring-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <SearchForm id={`${id}-search`} onSubmitted={onClose} />

          <nav aria-label={t('mobile')}>
            <ul className="flex flex-col">
              {primaryNavigation.map((item) => {
                if (item.menu) {
                  const menu = megaMenus[item.menu];
                  const menuKey = item.menu;
                  return (
                    <li key={item.key}>
                      <details className="group border-border border-b">
                        <summary className="focus-visible:ring-ring flex min-h-12 cursor-pointer list-none items-center justify-between rounded-md text-lg font-medium focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                          {t(item.key)}
                          <ChevronDown
                            size={18}
                            aria-hidden="true"
                            className="transition-transform duration-200 group-open:rotate-180"
                          />
                        </summary>
                        <ul className="flex flex-col gap-1 pb-4">
                          {menu.items.map((link) => (
                            <li key={link.key}>
                              <Link
                                href={link.href}
                                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                                className="text-muted hover:text-foreground focus-visible:ring-ring flex min-h-11 items-center rounded-md ps-3 text-base focus-visible:ring-2 focus-visible:outline-none"
                              >
                                {m(`items.${link.key}.title`)}
                              </Link>
                            </li>
                          ))}
                          <li>
                            <Link
                              href={menu.viewAllHref}
                              className="text-eyebrow focus-visible:ring-ring flex min-h-11 items-center rounded-md ps-3 text-base font-medium focus-visible:ring-2 focus-visible:outline-none"
                            >
                              {m(`${menuKey}.viewAll`)}
                            </Link>
                          </li>
                        </ul>
                      </details>
                    </li>
                  );
                }

                const active = isActive(pathname, item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={linkClasses(active)}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
              {secondaryNavigation.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={linkClasses(active)}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ThemeSegmented />

          <Button href={headerCta.href} variant="gradient" size="md" className="mt-auto w-full">
            {t('getQuote')}
          </Button>
        </div>
      )}
    </dialog>
  );
}
