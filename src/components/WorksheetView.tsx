import React, { useState } from 'react';
import { Download, Eye, EyeOff, Printer } from 'lucide-react';
import { VocabWord } from '../types/vocab';
import { exportVocabularyWorksheetPdf, tryBrowserPrint } from '../utils/pdfGenerator';

interface WorksheetViewProps {
  words: VocabWord[];
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const WorksheetView: React.FC<WorksheetViewProps> = ({ words, onNotify }) => {
  const [blankMode, setBlankMode] = useState(true);
  const [startInput, setStartInput] = useState('1');
  const [endInput, setEndInput] = useState('60');
  const [appliedStart, setAppliedStart] = useState(1);
  const [appliedEnd, setAppliedEnd] = useState(60);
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
  const pageSize = 60;
  const totalPages = Math.max(1, Math.ceil(targetWords.length / pageSize));

  const handleDownloadPdf = () => {
    if (targetWords.length === 0) {
      onNotify('所選範圍內沒有可匯出的單字', 'error');
      return;
    }
    setExporting(true);
    try {
      exportVocabularyWorksheetPdf(targetWords, sIdx, blankMode);
      onNotify(`已匯出 A4 單字練習卷 PDF（共 ${totalPages} 頁、${targetWords.length} 字）`, 'success');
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
      {/* Control Toolbar (Hidden on Print) */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            單字練習卷 · A4 四欄排版
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            每頁自動編排 60 個單字，支援直接下載 A4 PDF 檔案或瀏覽器列印。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setBlankMode((v) => !v)}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            {blankMode ? (
              <EyeOff className="w-4 h-4 text-sky-600" />
            ) : (
              <Eye className="w-4 h-4 text-emerald-600" />
            )}
            <span>{blankMode ? '填空測驗（英文留白）' : '中英對照（顯示解答）'}</span>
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
              aria-label="起始編號"
            />
            <span className="text-slate-400 text-xs">–</span>
            <input
              type="number"
              min={1}
              value={endInput}
              onChange={(e) => setEndInput(e.target.value)}
              className="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none tabular-nums"
              aria-label="結束編號"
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

      {/* Printable A4 Pages */}
      {targetWords.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          所選範圍內無單字資料，請調整範圍或篩選條件。
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from({ length: totalPages }).map((_, pIdx) => {
            const pageSlice = targetWords.slice(pIdx * pageSize, (pIdx + 1) * pageSize);
            return (
              <div key={pIdx} className="a4-page">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-800 pb-2 mb-3 text-[11px] font-bold text-slate-800">
                    <span>班級：_____年_____班</span>
                    <span>座號：_____</span>
                    <span>姓名：_____________</span>
                    <span>得分：_____</span>
                    <span className="font-mono tabular-nums">
                      第 {pIdx + 1} / {totalPages} 頁
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {pageSlice.map((w, localIdx) => {
                      const globalIndex = sIdx + pIdx * pageSize + localIdx + 1;
                      return (
                        <div
                          key={`${w.id}_${globalIndex}`}
                          className="h-[54px] flex flex-col justify-stretch rounded-md border border-slate-300 overflow-hidden bg-white"
                        >
                          <div className="flex-1 flex items-center gap-1.5 px-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-700 min-w-0">
                            <span className="font-mono text-[10px] font-bold text-sky-700 tabular-nums shrink-0">
                              #{String(globalIndex).padStart(2, '0')}
                            </span>
                            <span className="truncate">{w.zh}</span>
                            {w.pos && (
                              <span className="ml-auto text-[9px] font-mono text-slate-500 shrink-0">
                                {w.pos}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 flex items-center px-2 bg-white">
                            {blankMode ? (
                              <div className="w-full h-3.5 border-b border-slate-400 mb-0.5" />
                            ) : (
                              <span className="font-display text-xs font-bold text-slate-900 truncate">
                                {w.en}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                  <span>小學英文單字學習站 · 單字練習卷</span>
                  <span>A4 標準四欄練習格式</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
