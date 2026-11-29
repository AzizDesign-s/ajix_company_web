// Creates clearly labelled PLACEHOLDER PDFs in public/. Replace each file
// with the real document (same path and file name) before launch.
// Usage (project root): node scripts/createPlaceholderBrochures.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const FILES = [
  { dir: 'brochures', file: 'crm-brochure.pdf', title: 'CRM Software - sample brochure' },
  { dir: 'brochures', file: 'hrms-brochure.pdf', title: 'HRMS Software - sample brochure' },
  {
    dir: 'downloads',
    file: 'company-profile.pdf',
    title: 'AjiX Technologies - sample company profile',
  },
];

function escapePdfText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

// Builds a minimal, valid single-page A4 PDF with Helvetica text lines.
function buildPdf(lines) {
  const textOps = lines
    .map((line, index) => `${index === 0 ? '' : '0 -28 Td\n'}(${escapePdfText(line)}) Tj`)
    .join('\n');
  const content = `BT\n/F1 16 Tf\n72 760 Td\n${textOps}\nET`;

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefStart = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}

for (const { dir, file, title } of FILES) {
  const outDir = path.join(process.cwd(), 'public', dir);
  mkdirSync(outDir, { recursive: true });
  const pdf = buildPdf([
    title,
    'AjiX Technologies',
    'PLACEHOLDER FILE - this is not the final document.',
    'The final document will replace this file before launch.',
  ]);
  writeFileSync(path.join(outDir, file), pdf);
  console.log(`Created public/${dir}/${file} (${pdf.length} bytes)`);
}
