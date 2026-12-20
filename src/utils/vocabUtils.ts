import { VocabWord } from '../types/vocab';
import { buildFullStandaloneHtml } from './standaloneHtmlGenerator';

export function speakEnglish(text: string, rate = 0.8): void {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate || 0.8;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted platforms
  }
}

export function parseCSVToWords(csv: string): VocabWord[] {
  const lines = csv.split(/\r?\n/);
  const result: VocabWord[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = line
      .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
      .map((s) => s.replace(/^"|"$/g, '').trim());
    if (cols.length >= 5) {
      if (i === 0 && (cols[0].toLowerCase() === 'id' || cols[0].toLowerCase() === 'en')) continue;
      result.push({
        id: cols[0] || `item_${i}`,
        grade: cols[1] || 'G4',
        term: cols[2] || 'S1',
        category: cols[3] || '四上',
        en: cols[4] || cols[0],
        pos: cols[5] || 'n.',
        zh: cols[6] || '',
        sentence: cols[7] || '',
        sentenceZh: cols[8] || '',
      });
    }
  }
  return result;
}

export function parseTSVToWords(tsv: string, baseCount = 0): VocabWord[] {
  const rows = tsv.trim().split(/\r?\n/);
  const result: VocabWord[] = [];
  rows.forEach((rowStr, idx) => {
    const cols = rowStr.split('\t').map((s) => s.trim());
    if (cols.length >= 2) {
      if (idx === 0 && (cols[0].toLowerCase().includes('id') || cols[0].includes('編號'))) return;
      result.push({
        id: cols[0] || `W_${baseCount + result.length + 1}`,
        grade: cols[1] || 'G1',
        term: cols[2] || 'S1',
        category: cols[3] || '一上',
        en: cols[4] || cols[0],
        pos: cols[5] || 'n.',
        zh: cols[6] || '',
        sentence: cols[7] || '',
        sentenceZh: cols[8] || '',
      });
    }
  });
  return result;
}

export function formatWordsAsTSV(words: VocabWord[]): string {
  const headers = [
    'A (id)',
    'B (grade)',
    'C (term)',
    'D (category)',
    'E (en)',
    'F (pos)',
    'G (zh)',
    'H (sentence)',
    'I (sentenceZh)',
  ];
  const rows = words.map((w) =>
    [
      w.id || '',
      w.grade || 'G1',
      w.term || 'S1',
      w.category || '',
      w.en || '',
      w.pos || 'n.',
      w.zh || '',
      w.sentence || '',
      w.sentenceZh || '',
    ]
      .map((val) => String(val).replace(/[\t\r\n]/g, ' '))
      .join('\t')
  );
  return [headers.join('\t'), ...rows].join('\r\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    helper.remove();
    return ok;
  } catch {
    return false;
  }
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getTodayStamp(): string {
  const now = new Date();
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function generateOfflineHtmlContent(words: VocabWord[], gasApiUrl?: string): string {
  return buildFullStandaloneHtml(words, gasApiUrl);
}
