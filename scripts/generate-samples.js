'use strict';

const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'samples');
const sampleNames = [
  'Petition',
  'Affidavit',
  'Evidence_Report',
  'Court_Order',
  'Legal_Notice',
  'Contract_Agreement',
  'Case_Summary',
  'Identity_Proof'
];

function esc(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function makePdf(title) {
  const stream = [
    'BT',
    '/F1 18 Tf',
    '72 760 Td',
    '(' + esc(title) + ') Tj',
    'ET',
    'BT',
    '/F1 11 Tf',
    '72 728 Td',
    '(LexDesk demonstration document. Fictional data only - not for legal use.) Tj',
    'ET'
  ].join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + Buffer.byteLength(stream, 'ascii') + ' >>\nstream\n' + stream + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += (index + 1) + ' 0 obj\n' + body + '\nendobj\n';
  });

  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
  offsets.forEach(offset => {
    pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  });
  pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF\n';
  return Buffer.from(pdf, 'ascii');
}

fs.mkdirSync(outDir, { recursive: true });
sampleNames.forEach(name => {
  fs.writeFileSync(path.join(outDir, name + '.pdf'), makePdf(name.replace(/_/g, ' ')));
  console.log('Wrote ' + name + '.pdf');
});
