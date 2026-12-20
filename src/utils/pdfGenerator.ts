import { VocabWord } from '../types/vocab';
import { getTodayStamp, triggerFileDownload } from './vocabUtils';

interface CanvasPage {
  width: number;
  height: number;
  jpegBytes: Uint8Array;
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Builds a standards-compliant multi-page A4 PDF (595.28 x 841.89 pt) from JPEG pages.
 * Zero external dependencies, works inside sandboxed iframes and offline files.
 */
function buildPdfFromJpegPages(pages: CanvasPage[]): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let cursor = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    cursor += b.length;
  };

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    cursor += b.length;
  };

  const startObj = (objNum: number) => {
    offsets[objNum] = cursor;
    pushStr(`${objNum} 0 obj\n`);
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const pageObjNums = pages.map((_, i) => 3 + i * 3);

  // 1: Catalog
  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObj(2);
  pushStr(
    `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`
  );

  // Page objects
  pages.forEach((page, i) => {
    const pageObj = 3 + i * 3;
    const contentObj = pageObj + 1;
    const imgObj = pageObj + 2;

    startObj(pageObj);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`
    );

    const streamCmd = 'q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    startObj(contentObj);
    pushStr(`<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

    startObj(imgObj);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(page.jpegBytes);
    pushStr('\nendstream\nendobj\n');
  });

  const xrefOffset = cursor;
  const totalObjs = 3 + pages.length * 3;
  pushStr(`xref\n0 ${totalObjs}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < totalObjs; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const blobParts: BlobPart[] = chunks.map((u8) => {
    const copy = new Uint8Array(u8.byteLength);
    copy.set(u8);
    return copy.buffer;
  });
  return new Blob(blobParts, { type: 'application/pdf' });
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(trimmed + '…').width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed + '…';
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  if (!text) return [];
  const lines: string[] = [];
  let current = '';
  for (const ch of text) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) {
    const remainingStart = lines.join('').length;
    const rest = text.slice(remainingStart);
    lines.push(fitText(ctx, rest, maxWidth));
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const FONT_SANS = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
const FONT_EN = '"Outfit", "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
const FONT_MONO = '"IBM Plex Mono", ui-monospace, monospace';

/**
 * Generates and downloads a real multi-page A4 4-column Vocabulary Worksheet PDF.
 */
export function exportVocabularyWorksheetPdf(
  words: VocabWord[],
  startIndex: number,
  blankMode: boolean
): void {
  const W = 1654; // A4 @ 200 DPI
  const H = 2339;
  const padX = 88;
  const padTop = 94;
  const padBottom = 76;
  const pageSize = 60;
  const totalPages = Math.max(1, Math.ceil(words.length / pageSize));
  const pages: CanvasPage[] = [];

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    // Pure white A4 background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Header metadata line
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.textBaseline = 'alphabetic';
    const headerY = padTop;
    ctx.fillText('班級：______年______班', padX, headerY);
    ctx.fillText('座號：______', padX + 410, headerY);
    ctx.fillText('姓名：______________', padX + 670, headerY);
    ctx.fillText('得分：______', padX + 1040, headerY);

    ctx.textAlign = 'right';
    ctx.font = `600 24px ${FONT_MONO}`;
    ctx.fillText(`第 ${p + 1} / ${totalPages} 頁`, W - padX, headerY);
    ctx.textAlign = 'left';

    // Header bottom rule
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(padX, headerY + 20);
    ctx.lineTo(W - padX, headerY + 20);
    ctx.stroke();

    // 4 columns x 15 rows grid (60 cards per page)
    const slice = words.slice(p * pageSize, (p + 1) * pageSize);
    const cols = 4;
    const rows = 15;
    const gapX = 24;
    const gapY = 16;
    const gridTop = headerY + 46;
    const gridBottom = H - padBottom - 46;
    const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
    const cardH = Math.min(118, (gridBottom - gridTop - gapY * (rows - 1)) / rows);

    slice.forEach((w, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (cardW + gapX);
      const y = gridTop + row * (cardH + gapY);
      const halfH = cardH / 2;
      const globalNum = startIndex + p * pageSize + idx + 1;

      // Top cell tinted fill
      ctx.save();
      drawRoundedRect(ctx, x, y, cardW, cardH, 10);
      ctx.clip();
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x, y, cardW, halfH);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y + halfH, cardW, halfH);
      ctx.restore();

      // Divider & border
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, x, y, cardW, cardH, 10);
      ctx.stroke();

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y + halfH);
      ctx.lineTo(x + cardW, y + halfH);
      ctx.stroke();

      // Top cell text: #no + zh + pos
      ctx.textBaseline = 'middle';
      const topMidY = y + halfH / 2 + 1;

      ctx.font = `700 20px ${FONT_MONO}`;
      ctx.fillStyle = '#0369A1';
      const noLabel = `#${String(globalNum).padStart(2, '0')}`;
      ctx.fillText(noLabel, x + 12, topMidY);
      const noWidth = ctx.measureText(noLabel).width;

      let posWidth = 0;
      if (w.pos) {
        ctx.font = `600 18px ${FONT_MONO}`;
        ctx.fillStyle = '#64748B';
        ctx.textAlign = 'right';
        ctx.fillText(w.pos, x + cardW - 12, topMidY);
        posWidth = ctx.measureText(w.pos).width + 10;
        ctx.textAlign = 'left';
      }

      ctx.font = `600 23px ${FONT_SANS}`;
      ctx.fillStyle = '#1E293B';
      const maxZhW = cardW - noWidth - posWidth - 30;
      ctx.fillText(fitText(ctx, w.zh || '', maxZhW), x + 12 + noWidth + 8, topMidY);

      // Bottom cell: blank line or English answer
      if (blankMode) {
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 14, y + cardH - 16);
        ctx.lineTo(x + cardW - 14, y + cardH - 16);
        ctx.stroke();
      } else {
        ctx.font = `700 25px ${FONT_EN}`;
        ctx.fillStyle = '#0F172A';
        ctx.fillText(fitText(ctx, w.en || '', cardW - 26), x + 14, y + halfH + halfH / 2 + 1);
      }
    });

    // Footer
    const footY = H - padBottom;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footY - 26);
    ctx.lineTo(W - padX, footY - 26);
    ctx.stroke();

    ctx.font = `500 20px ${FONT_SANS}`;
    ctx.fillStyle = '#64748B';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('小學英文單字學習站 · 單字練習卷', padX, footY);
    ctx.textAlign = 'right';
    ctx.fillText(blankMode ? 'A4 填空測驗卷' : 'A4 中英對照解答卷', W - padX, footY);
    ctx.textAlign = 'left';

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    pages.push({ width: W, height: H, jpegBytes: dataUrlToBytes(dataUrl) });
  }

  const pdfBlob = buildPdfFromJpegPages(pages);
  const modeLabel = blankMode ? '填空卷' : '解答卷';
  triggerFileDownload(pdfBlob, `小學英文單字練習卷_${modeLabel}_${getTodayStamp()}.pdf`);
}

/**
 * Generates and downloads a real multi-page A4 Sentence Writing Worksheet PDF.
 */
export function exportSentenceWorksheetPdf(
  words: VocabWord[],
  startIndex: number,
  showAnswer: boolean
): void {
  const W = 1654;
  const H = 2339;
  const padX = 92;
  const padTop = 94;
  const padBottom = 76;
  const perPage = showAnswer ? 6 : 7;
  const totalPages = Math.max(1, Math.ceil(words.length / perPage));
  const pages: CanvasPage[] = [];

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Header
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 28px ${FONT_SANS}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('小學英文造句仿寫練習卷', padX, padTop);

    ctx.font = `600 23px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(
      `班級：____年____班 · 座號：____ · 姓名：__________   第 ${p + 1}/${totalPages} 頁`,
      W - padX,
      padTop
    );
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(padX, padTop + 20);
    ctx.lineTo(W - padX, padTop + 20);
    ctx.stroke();

    const slice = words.slice(p * perPage, (p + 1) * perPage);
    const listTop = padTop + 48;
    const listBottom = H - padBottom - 44;
    const gapY = 22;
    const cardW = W - padX * 2;
    const cardH = Math.min(showAnswer ? 318 : 272, (listBottom - listTop - gapY * (perPage - 1)) / perPage);

    slice.forEach((w, idx) => {
      const y = listTop + idx * (cardH + gapY);
      const globalNum = startIndex + p * perPage + idx + 1;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, padX, y, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      // Title row
      ctx.textBaseline = 'alphabetic';
      ctx.font = `700 26px ${FONT_SANS}`;
      ctx.fillStyle = '#0369A1';
      const qLabel = `第 ${globalNum} 題`;
      ctx.fillText(qLabel, padX + 28, y + 46);
      const qW = ctx.measureText(qLabel).width;

      ctx.fillStyle = '#0F172A';
      ctx.fillText(
        ` · ${w.zh || ''} (${w.pos || 'n.'}) · 關鍵字：${w.en || ''}`,
        padX + 28 + qW,
        y + 46
      );

      // Chinese hint box
      const hintY = y + 66;
      const hintH = 62;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, padX + 28, hintY, cardW - 56, hintH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = `500 24px ${FONT_SANS}`;
      ctx.fillStyle = '#334155';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        fitText(ctx, `中文提示：${w.sentenceZh || '（無中文提示）'}`, cardW - 92),
        padX + 46,
        hintY + hintH / 2 + 1
      );

      // Optional answer box
      if (showAnswer && w.sentence) {
        const ansY = hintY + hintH + 14;
        const ansH = 66;
        ctx.fillStyle = '#ECFDF5';
        ctx.strokeStyle = '#A7F3D0';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, padX + 28, ansY, cardW - 56, ansH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.font = `600 24px ${FONT_EN}`;
        ctx.fillStyle = '#065F46';
        const lines = wrapText(ctx, `英文解答：${w.sentence}`, cardW - 92, 2);
        if (lines.length === 1) {
          ctx.fillText(lines[0], padX + 46, ansY + ansH / 2 + 1);
        } else {
          ctx.fillText(lines[0], padX + 46, ansY + 23);
          ctx.fillText(lines[1], padX + 46, ansY + 49);
        }
      }

      // Dashed writing line
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(padX + 28, y + cardH - 32);
      ctx.lineTo(padX + cardW - 28, y + cardH - 32);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Footer
    const footY = H - padBottom;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footY - 26);
    ctx.lineTo(W - padX, footY - 26);
    ctx.stroke();

    ctx.font = `500 20px ${FONT_SANS}`;
    ctx.fillStyle = '#64748B';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('小學英文單字學習站 · 造句仿寫練習卷', padX, footY);
    ctx.textAlign = 'right';
    ctx.fillText(showAnswer ? '含參考解答版' : '學生練習版', W - padX, footY);
    ctx.textAlign = 'left';

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    pages.push({ width: W, height: H, jpegBytes: dataUrlToBytes(dataUrl) });
  }

  const pdfBlob = buildPdfFromJpegPages(pages);
  const modeLabel = showAnswer ? '解答版' : '練習版';
  triggerFileDownload(pdfBlob, `小學英文造句練習卷_${modeLabel}_${getTodayStamp()}.pdf`);
}

/**
 * Triggers window.print() safely and returns whether the environment is an embedded iframe
 * where the browser may block native print dialogs.
 */
export function tryBrowserPrint(): { inIframe: boolean } {
  let inIframe = false;
  try {
    inIframe = window.self !== window.top;
  } catch {
    inIframe = true;
  }
  try {
    window.print();
  } catch {
    // Ignore print errors in restricted sandboxes
  }
  return { inIframe };
}
