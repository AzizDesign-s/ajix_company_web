import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

export const buttonVariants = cva(
  'focus-visible:ring-ring focus-visible:ring-offset-background inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        // Gradient, glowing — main call to action.
        gradient:
          'bg-gradient-secondary text-on-accent shadow-[0_0_30px_-8px_var(--color-primary)] hover:shadow-[0_0_40px_-6px_var(--color-primary)] hover:brightness-110',
        // Bordered surface — secondary action.
        surface: 'border-border bg-gradient-surface text-foreground hover:bg-card border',
        // Solid brand blue.
        primary: 'bg-primary text-on-accent hover:bg-blue-light',
      },
      size: {
        sm: 'h-9 rounded-md px-4 text-sm',
        md: 'h-11 rounded-lg px-6 text-sm',
        lg: 'h-13 rounded-lg px-8 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'lg',
    },
  },
);

const ICON_ONLY_WIDTH = {
  sm: 'w-9 px-0',
  md: 'w-11 px-0',
  lg: 'w-13 px-0',
} as const;

interface ButtonBaseProps extends VariantProps<typeof buttonVariants> {
  children?: ReactNode;
  /** Icon rendered after the label. Icon-only buttons must pass aria-label. */
  icon?: ReactNode;
  className?: string;
  /** When set, renders a link styled as a button. */
  href?: string;
  download?: boolean | string;
  target?: string;
  rel?: string;
}

type ButtonProps = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

const PLAIN_ANCHOR_HREF = /^(https?:|mailto:|tel:|#)/i;
const FILE_PATH = /\.[a-z0-9]{2,5}$/i;

// External URLs, hash links, downloads and file paths must not get a locale
// prefix, so they render as a plain <a>. Everything else is an internal page
// and goes through the locale-aware Link.
function usesPlainAnchor(href: string, download?: boolean | string): boolean {
  const path = href.split(/[?#]/)[0] ?? '';
  return Boolean(download) || PLAIN_ANCHOR_HREF.test(href) || FILE_PATH.test(path);
}

export function Button({
  children,
  download,
  icon,
  variant,
  size,
  className,
  href,
  target,
  rel,
  type,
  ...props
}: ButtonProps) {
  const isIconOnly = !children && Boolean(icon);

  const classes = cn(
    buttonVariants({ variant, size }),
    isIconOnly && ICON_ONLY_WIDTH[size ?? 'lg'],
    className,
  );

  const content = (
    <>
      {children}
      {icon}
    </>
  );

  if (href) {
    // Shared HTML surface (aria-*, data-*, id, title, onClick) is forwarded so
    // icon-only links keep their accessible name.
    const anchorProps = props as unknown as AnchorHTMLAttributes<HTMLAnchorElement>;
    const safeRel = target === '_blank' ? (rel ?? 'noopener noreferrer') : rel;

    if (usesPlainAnchor(href, download)) {
      return (
        <a
          href={href}
          download={download}
          target={target}
          rel={safeRel}
          className={classes}
          {...anchorProps}
        >
          {content}
        </a>
      );
    }

    return (
      <Link href={href} target={target} rel={safeRel} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  // type="button" by default so a Button inside a form never submits by accident.
  return (
    <button type={type ?? 'button'} className={classes} {...props}>
      {content}
    </button>
  );
}
