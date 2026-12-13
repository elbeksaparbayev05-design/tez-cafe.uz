import type { OrderItem, ReportDoc } from '../data/mockData';

function toPdfAscii(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(text: string): string {
  return toPdfAscii(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generates a valid binary PDF 1.4 document with Helvetica typography and cross-reference table.
 */
export function buildReportPdfBlob(report: ReportDoc, orders: OrderItem[]): Blob {
  const lines: { text: string; size: number; bold?: boolean; gapAfter?: number }[] = [
    { text: 'OSON QAFE - MOLIYAVIY HISOBOT', size: 16, bold: true, gapAfter: 8 },
    { text: `Hisobot nomi: ${report.title} (${report.year})`, size: 11, bold: true, gapAfter: 4 },
    { text: `Yaratilgan sana: ${report.createdAt}`, size: 10, gapAfter: 4 },
    { text: `Umumiy daromad: ${report.totalRevenue}`, size: 10, gapAfter: 4 },
    { text: `Jami buyurtmalar: ${report.ordersCount.toLocaleString()}`, size: 10, gapAfter: 12 },
    { text: '--------------------------------------------------------------------------', size: 9, gapAfter: 8 },
    { text: "Buyurtmalar ro'yxati:", size: 11, bold: true, gapAfter: 6 },
  ];

  if (orders.length === 0) {
    lines.push({ text: 'Hozircha buyurtmalar mavjud emas.', size: 10, gapAfter: 4 });
  } else {
    orders.slice(0, 28).forEach((o, idx) => {
      lines.push({
        text: `${idx + 1}. ${o.id} | ${o.dish} | $${o.price.toFixed(2)} | ${o.channel} | ${o.status}`,
        size: 9.5,
        gapAfter: 5,
      });
    });
  }

  const streamCommands: string[] = ['BT'];
  let y = 780;
  for (const line of lines) {
    if (y < 52) break;
    const fontKey = line.bold ? '/F2' : '/F1';
    streamCommands.push(`${fontKey} ${line.size} Tf`);
    streamCommands.push(`1 0 0 1 46 ${y} Tm`);
    streamCommands.push(`(${escapePdfString(line.text)}) Tj`);
    y -= line.size + (line.gapAfter ?? 4);
  }
  streamCommands.push('ET');
  const contentStream = streamCommands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}
