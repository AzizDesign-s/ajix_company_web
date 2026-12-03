import { expect, test } from '@playwright/test';
import { applyArabicPolicy } from '../../src/lib/content/arabicPolicy';

function documentWith(status: 'missing' | 'draft' | 'approved') {
  return {
    translation: { ar: status },
    title: { en: 'Title', ar: 'عنوان' },
    steps: [{ en: 'Step', ar: 'خطوة' }],
  };
}

test.describe('approved Arabic only (Sprint 38)', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'Logic checks run once.');
  });

  test('keeps approved Arabic', () => {
    expect(applyArabicPolicy(documentWith('approved'), false)).toEqual(documentWith('approved'));
  });

  test('removes draft Arabic everywhere in the document', () => {
    expect(applyArabicPolicy(documentWith('draft'), false)).toEqual({
      translation: { ar: 'missing' },
      title: { en: 'Title' },
      steps: [{ en: 'Step' }],
    });
  });

  test('the preview setting shows drafts but never missing translations', () => {
    expect(applyArabicPolicy(documentWith('draft'), true).title.ar).toBe('عنوان');
    expect(applyArabicPolicy(documentWith('missing'), true).title.ar).toBeUndefined();
  });
});
