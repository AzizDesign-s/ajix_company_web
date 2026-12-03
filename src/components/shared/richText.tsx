import { Fragment, type ReactNode } from 'react';
import type { RichTextBlock } from '@/types/content';
import { cn } from '@/lib/utils/cn';
import { useLocale } from 'next-intl';
import { isEnglishText } from '@/lib/utils/language';

interface RichTextProps {
  blocks: readonly RichTextBlock[];
  className?: string;
  /** Level of subheadings; h2 when the text is the main page content. */
  headingAs?: 'h2' | 'h3';
}

interface Span {
  _key?: string;
  text?: string;
  marks?: string[];
}

interface MarkDef {
  _key: string;
  _type: string;
  href?: string;
}

type Group =
  { kind: 'list'; key: string; items: RichTextBlock[] } | { kind: 'block'; block: RichTextBlock };

const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

const SAFE_HREF = /^(https:\/\/|mailto:|\/(?!\/))/;

// Renders a block's text spans with bold, italic and safe links.
function renderSpans(block: RichTextBlock): ReactNode[] {
  const children = (block.children as Span[] | undefined) ?? [];
  const markDefs = (block.markDefs as MarkDef[] | undefined) ?? [];

  return children.map((span, index) => {
    let node: ReactNode = span.text ?? '';
    for (const mark of span.marks ?? []) {
      if (mark === 'strong') {
        node = <strong className="text-foreground font-semibold">{node}</strong>;
      } else if (mark === 'em') {
        node = <em>{node}</em>;
      } else {
        const definition = markDefs.find((item) => item._key === mark);
        const href = definition?._type === 'link' ? definition.href : undefined;
        if (href && SAFE_HREF.test(href)) {
          const external = href.startsWith('https://');
          node = (
            <a
              href={href}
              className={linkClasses}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {node}
            </a>
          );
        }
      }
    }
    return <Fragment key={span._key ?? index}>{node}</Fragment>;
  });
}

// Consecutive bullet blocks (listItem: 'bullet') become one list.
function group(blocks: readonly RichTextBlock[]): Group[] {
  const groups: Group[] = [];
  for (const block of blocks) {
    if (block._type !== 'block') continue;
    if (block.listItem === 'bullet') {
      const last = groups[groups.length - 1];
      if (last?.kind === 'list') {
        last.items.push(block);
      } else {
        groups.push({ kind: 'list', key: block._key, items: [block] });
      }
    } else {
      groups.push({ kind: 'block', block });
    }
  }
  return groups;
}

// Portable Text renderer for local and Sanity content (Sprint 37): paragraphs,
// H3 subheadings, bullet lists, bold, italic and links (https, mailto or
// site-relative only). Unknown block types are skipped.
export function RichText({ blocks, className, headingAs: Heading = 'h3' }: RichTextProps) {
  const locale = useLocale();
  const plainText = blocks
    .flatMap((block) => (block.children as Span[] | undefined) ?? [])
    .map((span) => span.text ?? '')
    .join(' ');
  const english = locale === 'ar' && isEnglishText(plainText);
  return (
    <div
      className={cn('flex flex-col gap-4', className)}
      {...(english ? { lang: 'en', dir: 'ltr' } : {})}
    >
      {group(blocks).map((entry) => {
        if (entry.kind === 'list') {
          return (
            <ul
              key={entry.key}
              className="text-foreground/80 flex list-disc flex-col gap-2 ps-5 leading-relaxed"
            >
              {entry.items.map((item) => (
                <li key={item._key}>{renderSpans(item)}</li>
              ))}
            </ul>
          );
        }
        const { block } = entry;
        if (block.style === 'h3') {
          return (
            <Heading
              key={block._key}
              className="font-heading text-foreground text-xl font-semibold"
            >
              {renderSpans(block)}
            </Heading>
          );
        }
        return (
          <p key={block._key} className="text-foreground/80 leading-relaxed">
            {renderSpans(block)}
          </p>
        );
      })}
    </div>
  );
}
