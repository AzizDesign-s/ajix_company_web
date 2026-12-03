'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { MegaMenuPanel } from '@/components/layout/megaMenuPanel';
import { MobileDrawer } from '@/components/layout/mobileDrawer';
import { SearchLauncher } from '@/components/search/searchLauncher';
import { LanguageSwitcher } from '@/components/shared/languageSwitcher';
import { Logo } from '@/components/shared/logo';
import { ThemeSwitch } from '@/components/theme/themeSwitch';
import { Button } from '@/components/ui/button';
import { headerCta, primaryNavigation, type MegaMenuKey } from '@/config/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { rtlMirror } from '@/lib/utils/direction';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const navItemClasses =
  'focus-visible:ring-ring inline-flex min-h-10 items-center rounded-md text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none';

// Floating glassmorphism navbar (reference design, widened to max-w-6xl).
// Desktop: links, click/keyboard mega menus, search, language, theme, CTA.
// Below lg: a menu button opens the mobile drawer (which contains search).
export function Navbar() {
  const t = useTranslations('Navigation');
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MegaMenuKey | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Partial<Record<MegaMenuKey, HTMLButtonElement | null>>>({});
  const baseId = useId();
  const drawerId = `${baseId}-drawer`;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const closeMenu = useCallback(() => setOpenMenu(null), []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // While a mega menu is open: Escape closes it and returns focus to its
  // trigger; a pointer press outside the header closes it.
  useEffect(() => {
    if (!openMenu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpenMenu(null);
      triggerRefs.current[openMenu]?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [openMenu]);

  return (
    <>
      <header
        ref={headerRef}
        data-testid="site-header"
        className={cn(
          'border-border bg-gradient-nav fixed inset-x-0 top-4 z-50 mx-auto flex w-[calc(100%-32px)] max-w-6xl items-center justify-between gap-4 rounded-full border px-4 py-2 backdrop-blur-lg transition-shadow duration-300 md:top-6 md:px-6 xl:px-8',
          isScrolled && 'shadow-card',
        )}
      >
        <Logo variant="full" preload className="shrink-0 max-[380px]:[&_img]:w-20" />

        <nav aria-label={t('primary')} className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-8">
            {primaryNavigation.map((item) => {
              const active = isActive(pathname, item.href);

              if (item.menu) {
                const menuKey = item.menu;
                const open = openMenu === menuKey;
                const panelId = `${baseId}-${menuKey}`;
                return (
                  <li
                    key={item.key}
                    onBlur={(event) => {
                      if (
                        open &&
                        !event.currentTarget.contains(event.relatedTarget as Node | null)
                      ) {
                        setOpenMenu(null);
                      }
                    }}
                  >
                    <button
                      ref={(element) => {
                        triggerRefs.current[menuKey] = element;
                      }}
                      type="button"
                      aria-expanded={open}
                      aria-controls={open ? panelId : undefined}
                      onClick={() => setOpenMenu(open ? null : menuKey)}
                      className={cn(
                        navItemClasses,
                        'cursor-pointer gap-1',
                        active || open
                          ? 'text-foreground'
                          : 'text-foreground/60 hover:text-foreground',
                      )}
                    >
                      {t(item.key)}
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={cn('transition-transform duration-200', open && 'rotate-180')}
                      />
                    </button>
                    {open && (
                      <MegaMenuPanel id={panelId} menuKey={menuKey} onNavigate={closeMenu} />
                    )}
                  </li>
                );
              }

              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      navItemClasses,
                      active ? 'text-foreground' : 'text-foreground/60 hover:text-foreground',
                    )}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <LanguageSwitcher />
          <SearchLauncher className="hidden lg:inline-flex" />
          <ThemeSwitch />
          <Button
            href={headerCta.href}
            variant="gradient"
            size="sm"
            icon={
              <ArrowUpRight
                size={16}
                aria-hidden="true"
                className={cn('hidden xl:block', rtlMirror)}
              />
            }
            className="hidden whitespace-nowrap sm:inline-flex"
          >
            {t('getQuote')}
          </Button>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            aria-label={t('openMenu')}
            onClick={() => setDrawerOpen(true)}
            className="border-border bg-card text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <MobileDrawer id={drawerId} open={drawerOpen} onClose={closeDrawer} />
    </>
  );
}
