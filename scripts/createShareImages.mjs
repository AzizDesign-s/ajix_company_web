// Creates the default social sharing images (1200×630) in English and Arabic
// with the brand logo, colours and fonts. Needs internet access for the
// fonts. Usage (project root): npm run share:images
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'share');
const FONTS =
  'https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@500&family=Public+Sans:wght@500&display=block';

const IMAGES = [
  {
    locale: 'en',
    dir: 'ltr',
    headline: 'Software and digital solutions for businesses in the UAE',
    bodyFont: 'Public Sans',
  },
  {
    locale: 'ar',
    dir: 'rtl',
    headline: 'برمجيات وحلول رقمية للشركات في الإمارات',
    bodyFont: 'IBM Plex Sans Arabic',
  },
];

const logo = await readFile(path.join(process.cwd(), 'public', 'logo', 'ajix-full-dark.svg'));
const logoUrl = `data:image/svg+xml;base64,${logo.toString('base64')}`;

function html({ locale, dir, headline, bodyFont }) {
  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${FONTS}">
<style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px; padding: 72px 80px; overflow: hidden; color: #fff;
    display: flex; flex-direction: column; justify-content: space-between;
    font-family: 'Public Sans', '${bodyFont}', sans-serif;
    background:
      radial-gradient(620px 460px at 88% 8%, rgba(34, 211, 238, 0.28), transparent 70%),
      radial-gradient(760px 560px at 78% 96%, rgba(79, 70, 229, 0.42), transparent 70%),
      linear-gradient(rgba(50, 57, 103, 0.3) 1px, transparent 1px) 0 0 / 60px 60px,
      linear-gradient(90deg, rgba(50, 57, 103, 0.3) 1px, transparent 1px) 0 0 / 60px 60px,
      #01040e;
  }
  img { width: 400px; height: auto; align-self: flex-start; }
  h1 { max-width: 900px; font: 700 70px/1.25 'Amiri', serif; }
  footer { display: flex; align-items: center; gap: 24px; font-size: 28px; font-weight: 500; color: #94a3b8; }
  i { width: 72px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, #22d3ee, #2563eb, #4f46e5); }
</style>
</head>
<body>
  <img src="${logoUrl}" alt="">
  <h1>${headline}</h1>
  <footer><i></i><span dir="ltr">A Journey Into Experience</span><span>·</span><span dir="ltr">ajixtech.com</span></footer>
</body>
</html>`;
}

await mkdir(OUT_DIR, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const image of IMAGES) {
    await page.setContent(html(image), { waitUntil: 'networkidle' });
    const amiriLoaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some(
        (font) => font.family.includes('Amiri') && font.status === 'loaded',
      );
    });
    if (!amiriLoaded) throw new Error('The brand fonts did not load. Check your internet access.');
    const file = path.join(OUT_DIR, `ajix-share-${image.locale}.png`);
    await page.screenshot({ path: file });
    console.log(`Created ${path.relative(process.cwd(), file)}`);
  }
} finally {
  await browser.close();
}
