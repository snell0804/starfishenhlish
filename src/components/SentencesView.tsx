import React, { useState } from 'react';
import { Download, Eye, EyeOff, Printer, Volume2 } from 'lucide-react';
import { VocabWord } from '../types/vocab';
import { speakEnglish } from '../utils/vocabUtils';
import { exportSentenceWorksheetPdf, tryBrowserPrint } from '../utils/pdfGenerator';

interface SentencesViewProps {
  words: VocabWord[];
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const SPEECH_RATES = [1.0, 0.8, 0.5];

export const SentencesView: React.FC<SentencesViewProps> = ({
  words,
  speechRate,
  onSpeechRateChange,
  onNotify,
}) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [startInput, setStartInput] = useState('1');
  const [endInput, setEndInput] = useState('30');
  const [appliedStart, setAppliedStart] = useState(1);
  const [appliedEnd, setAppliedEnd] = useState(30);
  const [exporting, setExporting] = useState(false);

  const handleApplyRange = (e: React.FormEvent) => {
    e.preventDefault();
    const s = parseInt(startInput, 10);
    const en = parseInt(endInput, 10);
    if (!isNaN(s) && !isNaN(en) && s > 0 && en >= s) {
      setAppliedStart(s);
      setAppliedEnd(en);
    }
  };

  const sIdx = Math.max(0, appliedStart - 1);
  const eIdx = Math.min(words.length, appliedEnd || words.length);
  const targetWords = words.slice(sIdx, eIdx);

  const handleDownloadPdf = () => {
    if (targetWords.length === 0) {
      onNotify('目前範圍內沒有可匯出的造句題目', 'error');
      return;
    }
    setExporting(true);
    try {
      exportSentenceWorksheetPdf(targetWords, sIdx, showAnswer);
      onNotify(`已匯出 A4 造句練習卷 PDF（共 ${targetWords.length} 題）`, 'success');
    } catch {
      onNotify('匯出 PDF 時發生錯誤，請稍後再試', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    const { inIframe } = tryBrowserPrint();
    if (inIframe) {
      onNotify('預覽視窗受瀏覽器安全限制無法直接呼叫列印，請點擊「下載 PDF」後開啟列印', 'info');
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            造句仿寫練習卷
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            看中文提示與關鍵單字仿寫英文例句，可下載 A4 PDF 或調整朗讀語速。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Speech Speed Segmented Control */}
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            <span className="px-2 text-xs font-semibold text-slate-600 whitespace-nowrap">
              語速
            </span>
            {SPEECH_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onSpeechRateChange(rate)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-all cursor-pointer ${
                  speechRate === rate
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {rate.toFixed(1)}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            {showAnswer ? (
              <Eye className="w-4 h-4 text-emerald-600" />
            ) : (
              <EyeOff className="w-4 h-4 text-sky-600" />
            )}
            <span>{showAnswer ? '中英對照（顯示解答）' : '中文填空（隱藏解答）'}</span>
          </button>

          <form
            onSubmit={handleApplyRange}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5"
          >
            <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">範圍</span>
            <input
              type="number"
              min={1}
              value={startInput}
              onChange={(e) => setStartInput(e.target.value)}
              className="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none tabular-nums"
              aria-label="起始題號"
            />
            <span className="text-slate-400 text-xs">–</span>
            <input
              type="number"
              min={1}
              value={endInput}
              onChange={(e) => setEndInput(e.target.value)}
              className="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none tabular-nums"
              aria-label="結束題號"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              套用
            </button>
          </form>

          <button
            type="button"
            disabled={exporting || targetWords.length === 0}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? '產生 PDF 中...' : '下載 PDF'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>直接列印</span>
          </button>
        </div>
      </div>

      {/* Print Header Only */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-slate-800 pb-2 mb-4 text-xs font-bold text-slate-900">
        <span>小學英文造句仿寫練習卷</span>
        <span>班級：_____年_____班 · 座號：_____ · 姓名：_____________</span>
      </div>

      {/* Sentence Items */}
      {targetWords.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          目前範圍內沒有造句練習題目。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
          {targetWords.map((w, localIdx) => {
            const globalIndex = sIdx + localIdx + 1;
            return (
              <div
                key={`${w.id}_${globalIndex}`}
                className="sentence-print-card rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-mono font-bold text-sky-700 tabular-nums">
                      第 {globalIndex} 題
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-semibold text-slate-900">{w.zh}</span>
                    {w.pos && (
                      <span className="font-mono text-xs italic text-slate-500">({w.pos})</span>
                    )}
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">
                      關鍵字：<strong className="font-display text-slate-900">{w.en}</strong>
                    </span>
                  </div>

                  {w.sentence && (
                    <button
                      type="button"
                      onClick={() => speakEnglish(w.sentence, speechRate)}
                      className="no-print inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>播放參考例句</span>
                    </button>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                  <span className="text-slate-500 font-normal mr-1.5">中文提示</span>
                  {w.sentenceZh || '（無中文例句提示）'}
                </div>

                {showAnswer && w.sentence && (
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 text-sm font-display font-semibold text-emerald-900">
                    <span className="text-emerald-700 font-sans text-xs font-semibold mr-2">
                      英文解答
                    </span>
                    {w.sentence}
                  </div>
                )}

                {/* Writing Line */}
                <div className="pt-4 pb-1">
                  <div className="h-7 border-b border-dashed border-slate-400" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
