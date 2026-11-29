import type { RichTextBlock } from '@/types/content';
import { cn } from '@/lib/utils/cn';

interface RichTextProps {
  blocks: readonly RichTextBlock[];
  className?: string;
}

interface TextSpan {
  text?: string;
}

// Minimal Portable Text renderer for local content (paragraphs and h3
// subheadings). Replaced by @portabletext/react with the CMS in Sprint 37.
export function RichText({ blocks, className }: RichTextProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {blocks.map((block) => {
        if (block._type !== 'block') return null;
        const children = (block.children as TextSpan[] | undefined) ?? [];
        const content = children.map((child) => child.text ?? '').join('');
        if (block.style === 'h3') {
          return (
            <h3 key={block._key} className="font-heading text-foreground text-xl font-semibold">
              {content}
            </h3>
          );
        }
        return (
          <p key={block._key} className="text-foreground/80 leading-relaxed">
            {content}
          </p>
        );
      })}
    </div>
  );
}
