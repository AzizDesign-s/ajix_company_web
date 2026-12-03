import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

type MessageTree = { [key: string]: string | MessageTree };

function load(locale: 'en' | 'ar'): MessageTree {
  const file = path.join(process.cwd(), 'messages', `${locale}.json`);
  return JSON.parse(readFileSync(file, 'utf8')) as MessageTree;
}

function flatten(tree: MessageTree, prefix = ''): Map<string, string> {
  const result = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result.set(fullKey, value);
    } else {
      for (const [childKey, childValue] of flatten(value, fullKey)) {
        result.set(childKey, childValue);
      }
    }
  }
  return result;
}

// Unique ICU arguments ({mode}) and rich-text tags (<highlight>). Compared as
// sets: Arabic plurals legitimately repeat an argument in more categories
// (zero/one/two/few/many/other) than English.
function tokens(message: string): string[] {
  const found = [...message.matchAll(/\{(\w+)|<(\w+)>/g)].map(
    (match) => match[1] ?? match[2] ?? '',
  );
  return [...new Set(found)].sort();
}

const en = flatten(load('en'));
const ar = flatten(load('ar'));

test.describe('message catalogues', () => {
  test('Arabic has exactly the same keys as English', async () => {
    test.skip(test.info().project.name !== 'desktop', 'File check runs once.');
    expect([...ar.keys()].sort()).toEqual([...en.keys()].sort());
  });

  test('placeholders and rich-text tags match', async () => {
    test.skip(test.info().project.name !== 'desktop', 'File check runs once.');
    for (const [key, english] of en) {
      expect(tokens(ar.get(key) ?? ''), key).toEqual(tokens(english));
    }
  });

  test('no Arabic message is empty', async () => {
    test.skip(test.info().project.name !== 'desktop', 'File check runs once.');
    for (const [key, arabic] of ar) {
      expect(arabic.trim().length, key).toBeGreaterThan(0);
    }
  });

  test('every Arabic message is translated', async () => {
    test.skip(test.info().project.name !== 'desktop', 'File check runs once.');
    // Brand names and language codes that stay in Latin letters.
    const latinOnly = new Set([
      'AjiX Technologies',
      'AjiX <highlight>Technologies</highlight>',
      'CRM & HRMS',
      'EN | AR',
    ]);
    for (const [key, arabic] of ar) {
      if (latinOnly.has(arabic) || !/\p{L}/u.test(arabic)) continue;
      expect(arabic, key).toMatch(/\p{Script=Arabic}/u);
    }
  });
});
