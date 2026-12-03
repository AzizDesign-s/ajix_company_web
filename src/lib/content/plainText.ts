import type { RichTextBlock } from '@/types/content';

/** Text of rich-text blocks without formatting. */
export function plainText(blocks: readonly RichTextBlock[]): string {
  return blocks
    .map((block) =>
      ((block.children as { text?: string }[] | undefined) ?? [])
        .map((child) => child.text ?? '')
        .join(''),
    )
    .filter(Boolean)
    .join(' ');
}
