'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { megaMenus, type MegaMenuKey } from '@/config/navigation';
import { Link } from '@/i18n/navigation';
import { rtlMirror } from '@/lib/utils/direction';

interface MegaMenuPanelProps {
  id: string;
  menuKey: MegaMenuKey;
  /** Called when any link in the panel is chosen. */
  onNavigate: () => void;
}

// Desktop mega menu panel. Positioned against the fixed header (its nearest
// positioned ancestor), so it spans the full navbar width. tabIndex={-1}
// keeps focus inside the menu wrapper when the panel background is clicked.
export function MegaMenuPanel({ id, menuKey, onNavigate }: MegaMenuPanelProps) {
  const t = useTranslations('Navigation');
  const m = useTranslations('MegaMenu');
  const menu = megaMenus[menuKey];

  return (
    <div
      id={id}
      tabIndex={-1}
      className="border-border bg-card/95 shadow-card absolute inset-x-0 top-full mt-3 grid gap-6 rounded-2xl border p-6 backdrop-blur-xl focus:outline-none lg:grid-cols-[2fr_1fr]"
    >
      <div className="flex flex-col gap-4">
        <p className="text-muted text-sm">{m(`${menuKey}.intro`)}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {menu.items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="hover:bg-border/60 focus-visible:ring-ring flex gap-3 rounded-lg p-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <span className="border-border bg-background text-eyebrow flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-foreground text-sm font-semibold">
                      {m(`items.${item.key}.title`)}
                    </span>
                    <span className="text-muted text-xs leading-relaxed">
                      {m(`items.${item.key}.description`)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href={menu.viewAllHref}
          onClick={onNavigate}
          className="text-eyebrow focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 self-start rounded-md text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          {m(`${menuKey}.viewAll`)}
          <ArrowRight size={14} aria-hidden="true" className={rtlMirror} />
        </Link>
      </div>

      <div className="border-border bg-gradient-surface flex flex-col gap-3 rounded-xl border p-5">
        <p className="font-heading text-foreground text-lg font-semibold">
          {m(`${menuKey}.ctaTitle`)}
        </p>
        <p className="text-muted text-sm leading-relaxed">{m(`${menuKey}.ctaText`)}</p>
        <Button
          href={menu.cta.href}
          variant="gradient"
          size="sm"
          onClick={onNavigate}
          className="mt-auto self-start"
        >
          {t(menu.cta.labelKey)}
        </Button>
      </div>
    </div>
  );
}
