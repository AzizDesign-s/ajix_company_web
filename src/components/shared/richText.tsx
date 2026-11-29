import type { RichTextBlock } from '@/types/content';
import { cn } from '@/lib/utils/cn';

interface RichTextProps {
  blocks: readonly RichTextBlock[];
  className?: string;
}

interface TextSpan {
  text?: string;
}

type Group =
  { kind: 'list'; key: string; items: RichTextBlock[] } | { kind: 'block'; block: RichTextBlock };

function textOf(block: RichTextBlock): string {
  const children = (block.children as TextSpan[] | undefined) ?? [];
  return children.map((child) => child.text ?? '').join('');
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

// Minimal Portable Text renderer for local content (paragraphs, h3
// subheadings and bullet lists). Replaced by @portabletext/react with the CMS
// in Sprint 37.
export function RichText({ blocks, className }: RichTextProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {group(blocks).map((entry) => {
        if (entry.kind === 'list') {
          return (
            <ul
              key={entry.key}
              className="text-foreground/80 flex list-disc flex-col gap-2 ps-5 leading-relaxed"
            >
              {entry.items.map((item) => (
                <li key={item._key}>{textOf(item)}</li>
              ))}
            </ul>
          );
        }
        const { block } = entry;
        if (block.style === 'h3') {
          return (
            <h3 key={block._key} className="font-heading text-foreground text-xl font-semibold">
              {textOf(block)}
            </h3>
          );
        }
        return (
          <p key={block._key} className="text-foreground/80 leading-relaxed">
            {textOf(block)}
          </p>
        );
      })}
    </div>
  );
}
