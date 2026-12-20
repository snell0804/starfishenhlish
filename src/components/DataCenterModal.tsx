import React, { useMemo, useRef, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  Copy,
  Database,
  Download,
  FileCode2,
  Plus,
  RefreshCw,
  Search,
  Table2,
  Trash2,
  X,
  ClipboardPaste,
} from 'lucide-react';
import { VocabWord } from '../types/vocab';
import {
  copyTextToClipboard,
  formatWordsAsTSV,
  generateOfflineHtmlContent,
  getTodayStamp,
  parseCSVToWords,
  parseTSVToWords,
  triggerFileDownload,
} from '../utils/vocabUtils';

interface DataCenterModalProps {
  open: boolean;
  onClose: () => void;
  cloudWords: VocabWord[];
  customWords: VocabWord[];
  gasApiUrl: string;
  syncStatusText: string;
  syncTimeText: string;
  onUpdateCloudWords: (next: VocabWord[]) => void;
  onUpdateCustomWords: (next: VocabWord[]) => void;
  onSaveGasUrlAndFetch: (url: string) => void;
  onFetchFromCloud: () => void;
  onRequestPushToCloud: () => void;
  onRequestClearAllData: () => void;
  onClearLocalCache: () => void;
  onOpenPasteDialog: (onPasteSubmit: (text: string) => void) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const SHEET_GRADES = ['ALL', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'Cambridge'];
const EDITABLE_FIELDS: Array<keyof VocabWord> = [
  'id',
  'grade',
  'term',
  'category',
  'en',
  'pos',
  'zh',
  'sentence',
  'sentenceZh',
];

interface CellSelection {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
}

export const DataCenterModal: React.FC<DataCenterModalProps> = ({
  open,
  onClose,
  cloudWords,
  customWords,
  gasApiUrl,
  syncStatusText,
  syncTimeText,
  onUpdateCloudWords,
  onUpdateCustomWords,
  onSaveGasUrlAndFetch,
  onFetchFromCloud,
  onRequestPushToCloud,
  onRequestClearAllData,
  onClearLocalCache,
  onOpenPasteDialog,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'sheet' | 'sync'>('sheet');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [gasUrlInput, setGasUrlInput] = useState(gasApiUrl);
  const [csvUrlInput, setCsvUrlInput] = useState('');
  const [csvTextInput, setCsvTextInput] = useState('');
  const [saveBadge, setSaveBadge] = useState('已自動儲存至本地快取');
  const [selection, setSelection] = useState<CellSelection | null>(null);
  const isDraggingRef = useRef(false);
  const tableRef = useRef<HTMLTableElement | null>(null);

  const allWords = useMemo(() => {
    const formattedCustom = customWords.map((w) => ({
      ...w,
      grade: 'custom',
      term: 'all',
      category: '自編字庫',
    }));
    return [...cloudWords, ...formattedCustom].map((w, idx) => ({
      ...w,
      _globalIdx: idx,
    }));
  }, [cloudWords, customWords]);

  const filteredRows = useMemo(() => {
    return allWords.filter((w) => {
      if (gradeFilter !== 'ALL') {
        if (gradeFilter === 'Cambridge') {
          if (!String(w.grade).includes('Cambridge')) return false;
        } else if (!String(w.grade).includes(gradeFilter)) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const combined = `${w.en} ${w.zh} ${w.sentence || ''} ${w.sentenceZh || ''}`.toLowerCase();
        if (!combined.includes(q)) return false;
      }
      return true;
    });
  }, [allWords, gradeFilter, searchQuery]);

  if (!open) return null;

  const handleCellBlur = (globalIdx: number, field: keyof VocabWord, value: string) => {
    const cleanVal = value.trim();
    if (globalIdx < cloudWords.length) {
      if (cloudWords[globalIdx][field] === cleanVal) return;
      const next = [...cloudWords];
      next[globalIdx] = { ...next[globalIdx], [field]: cleanVal };
      onUpdateCloudWords(next);
    } else {
      const custIdx = globalIdx - cloudWords.length;
      if (!customWords[custIdx] || customWords[custIdx][field] === cleanVal) return;
      const next = [...customWords];
      next[custIdx] = { ...next[custIdx], [field]: cleanVal };
      onUpdateCustomWords(next);
    }
    setSaveBadge('變更已儲存至本地快取');
  };

  const handleEmptyRowBlur = (field: keyof VocabWord, value: string) => {
    const val = value.trim();
    if (!val) return;
    const defaultGrade = gradeFilter !== 'ALL' ? gradeFilter : 'G1';
    const catMap: Record<string, string> = {
      G1: '一上',
      G2: '二上',
      G3: '三上',
      G4: '四上',
      G5: '五上',
      G6: '六上',
      Cambridge: '劍橋',
    };
    const newWord: VocabWord = {
      id: `W_${allWords.length + 1}`,
      grade: defaultGrade,
      term: 'S1',
      category: catMap[defaultGrade] || '一上',
      en: '',
      pos: 'n.',
      zh: '',
      sentence: '',
      sentenceZh: '',
      [field]: val,
    };
    onUpdateCloudWords([...cloudWords, newWord]);
    setSaveBadge('新資料已寫入本地快取');
  };

  const handleAddRow = () => {
    const defaultGrade = gradeFilter === 'ALL' ? 'G1' : gradeFilter;
    const newWord: VocabWord = {
      id: `W_${allWords.length + 1}`,
      grade: defaultGrade,
      term: 'S1',
      category: '一上',
      en: 'new_word',
      pos: 'n.',
      zh: '新單字',
      sentence: '',
      sentenceZh: '',
    };
    onUpdateCloudWords([newWord, ...cloudWords]);
    setSaveBadge('已新增一列至最上方');
  };

  const handleDeleteRow = (globalIdx: number) => {
    if (globalIdx < cloudWords.length) {
      const next = cloudWords.filter((_, idx) => idx !== globalIdx);
      onUpdateCloudWords(next);
    } else {
      const custIdx = globalIdx - cloudWords.length;
      const next = customWords.filter((_, idx) => idx !== custIdx);
      onUpdateCustomWords(next);
    }
    setSaveBadge('已刪除該列資料');
  };

  const handlePasteTSV = (rawText: string) => {
    const parsed = parseTSVToWords(rawText, cloudWords.length);
    if (parsed.length > 0) {
      onUpdateCloudWords([...cloudWords, ...parsed]);
      onNotify(`成功匯入 ${parsed.length} 筆試算表資料`, 'success');
    } else {
      onNotify('未解析到有效的試算表欄位（請使用 Tab 分隔格式）', 'error');
    }
  };

  const handleTablePaste = (e: React.ClipboardEvent<HTMLTableElement>) => {
    const text = e.clipboardData.getData('text');
    if (!text || (!text.includes('\t') && !text.includes('\n'))) return;
    e.preventDefault();
    handlePasteTSV(text);
  };

  const handleTableKeyDown = async (e: React.KeyboardEvent<HTMLTableElement>) => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'c') return;
    if (!selection || !tableRef.current) return;
    const minRow = Math.min(selection.startRow, selection.endRow);
    const maxRow = Math.max(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    const maxCol = Math.max(selection.startCol, selection.endCol);

    const rows: string[] = [];
    for (let r = minRow; r <= maxRow; r++) {
      const cells: string[] = [];
      for (let c = minCol; c <= maxCol; c++) {
        const cell = tableRef.current.querySelector(
          `tbody tr:nth-child(${r + 1}) td:nth-child(${c + 2})`
        ) as HTMLElement | null;
        cells.push((cell?.innerText || '').replace(/[\t\r\n]+/g, ' ').trim());
      }
      rows.push(cells.join('\t'));
    }
    e.preventDefault();
    const ok = await copyTextToClipboard(rows.join('\n'));
    if (ok) onNotify('已複製選取範圍，可直接貼至試算表', 'success');
  };

  const handleCopyAllForSheets = async () => {
    if (allWords.length === 0) {
      onNotify('目前題庫中沒有單字可供複製', 'error');
      return;
    }
    const ok = await copyTextToClipboard(formatWordsAsTSV(allWords));
    if (ok) {
      onNotify(`已複製 ${allWords.length} 筆單字，請在試算表 A1 貼上`, 'success');
    } else {
      onNotify('無法存取剪貼簿，請確認瀏覽器權限', 'error');
    }
  };

  const handleExportTSV = () => {
    if (allWords.length === 0) {
      onNotify('目前題庫中沒有單字可供匯出', 'error');
      return;
    }
    const content = formatWordsAsTSV(allWords);
    const blob = new Blob(['\uFEFF' + content], {
      type: 'text/tab-separated-values;charset=utf-8',
    });
    triggerFileDownload(blob, `國小英文單字庫_${getTodayStamp()}.tsv`);
    onNotify(`已匯出 ${allWords.length} 筆單字檔案`, 'success');
  };

  const handleDownloadOfflineHtml = () => {
    if (allWords.length === 0) {
      onNotify('目前題庫中沒有單字，請先同步或匯入題庫', 'error');
      return;
    }
    const html = generateOfflineHtmlContent(allWords, gasApiUrl);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerFileDownload(
      blob,
      `小學英文單字學習站_離線完整版_${allWords.length}字_${getTodayStamp()}.html`
    );
    onNotify(`已下載離線完整版 HTML（內建 ${allWords.length} 筆單字）`, 'success');
  };

  const handleSyncFromCsvUrl = async () => {
    const trimmed = csvUrlInput.trim();
    if (!trimmed) {
      onNotify('請先輸入 Google 試算表發布的 CSV 網址', 'error');
      return;
    }
    onNotify('正在下載 CSV 試算表...', 'info');
    const targetUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
    try {
      let res = await fetch(proxyUrl);
      if (!res.ok) res = await fetch(targetUrl);
      const csvText = await res.text();
      const parsed = parseCSVToWords(csvText);
      if (parsed.length > 0) {
        onUpdateCloudWords(parsed);
        onNotify(`成功從試算表下載 ${parsed.length} 個單字`, 'success');
      } else {
        onNotify('CSV 格式解析失敗，請確認欄位順序', 'error');
      }
    } catch (err) {
      onNotify(`下載失敗：${err instanceof Error ? err.message : '連線異常'}`, 'error');
    }
  };

  const handleImportCsvText = () => {
    if (!csvTextInput.trim()) {
      onNotify('請先貼上 CSV 文本內容', 'error');
      return;
    }
    const parsed = parseCSVToWords(csvTextInput);
    if (parsed.length > 0) {
      onUpdateCloudWords(parsed);
      onNotify(`成功解析並匯入 ${parsed.length} 個單字`, 'success');
    } else {
      onNotify('CSV 文本解析失敗，請確認格式', 'error');
    }
  };

  const minEmptyRows = Math.max(0, 18 - filteredRows.length);

  const isCellSelected = (r: number, c: number) => {
    if (!selection) return false;
    const minR = Math.min(selection.startRow, selection.endRow);
    const maxR = Math.max(selection.startRow, selection.endRow);
    const minC = Math.min(selection.startCol, selection.endCol);
    const maxC = Math.max(selection.startCol, selection.endCol);
    return r >= minR && r <= maxR && c >= minC && c <= maxC;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onMouseUp={() => {
        isDraggingRef.current = false;
      }}
    >
      <div className="w-full max-w-[1360px] h-[92vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 bg-slate-900 text-white px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <Database className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">
                雲端題庫與下載中心
              </h3>
              <p className="text-xs text-slate-400 truncate">
                支援 Google 試算表雙向同步、線上編輯表格、CSV 匯入與離線 HTML 打包
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 pt-2.5">
          <button
            type="button"
            onClick={() => setSubTab('sheet')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'sheet'
                ? 'border-sky-600 text-sky-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Table2 className="w-4 h-4" />
            <span>題庫列表一覽</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sync')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'sync'
                ? 'border-sky-600 text-sky-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Cloud className="w-4 h-4" />
            <span>雲端下載與同步設定</span>
          </button>
        </div>

        {/* Sub-tab 1: Spreadsheet View */}
        {subTab === 'sheet' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="border-b border-slate-200 bg-white px-4 py-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {/* Grade Filter Segmented Bar */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar bg-slate-100 p-1 rounded-xl">
                  {SHEET_GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGradeFilter(g)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        gradeFilter === g
                          ? 'bg-white text-sky-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g === 'ALL' ? '全部' : g === 'Cambridge' ? '劍橋' : g}
                    </button>
                  ))}
                </div>

                {/* Search & Count */}
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap tabular-nums">
                    共 <strong className="text-slate-900">{filteredRows.length}</strong> 筆
                  </span>
                  <div className="relative flex-1 sm:w-56">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜尋單字、中文..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>新增一列</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPasteDialog(handlePasteTSV)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>貼上試算表文字</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyAllForSheets}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>複製資料</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportTSV}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>匯出 TSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadOfflineHtml}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>生成離線 HTML</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestPushToCloud}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>寫回雲端</span>
                </button>
                <button
                  type="button"
                  onClick={onFetchFromCloud}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>重新載入</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestClearAllData}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空資料</span>
                </button>
              </div>
            </div>

            {/* Hint Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border-b border-slate-200 px-4 py-1.5 text-[11px] text-slate-500">
              <span>
                點擊儲存格即可直接編輯；拖曳可圈選範圍並使用 Ctrl+C 複製、Ctrl+V 貼上試算表資料。
              </span>
              <span className="font-semibold text-emerald-700">{saveBadge}</span>
            </div>

            {/* Interactive Table */}
            <div className="flex-1 overflow-auto bg-white">
              <table
                ref={tableRef}
                onPaste={handleTablePaste}
                onKeyDown={handleTableKeyDown}
                className="w-full min-w-[980px] border-collapse text-xs table-fixed"
              >
                <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700">
                  <tr>
                    <th className="w-11 border-b border-r border-slate-300 py-2.5 text-center font-mono">
                      #
                    </th>
                    <th className="w-24 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      A 編號
                    </th>
                    <th className="w-20 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      B 年級
                    </th>
                    <th className="w-16 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      C 學期
                    </th>
                    <th className="w-20 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      D 類別
                    </th>
                    <th className="w-32 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      E 英文單字
                    </th>
                    <th className="w-16 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      F 詞性
                    </th>
                    <th className="w-32 border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      G 中文釋義
                    </th>
                    <th className="w-[26%] border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      H 英文例句
                    </th>
                    <th className="w-[22%] border-b border-r border-slate-300 px-2.5 py-2.5 text-left">
                      I 例句中文
                    </th>
                    <th className="w-14 border-b border-slate-300 py-2.5 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, rIdx) => (
                    <tr key={`${row.id}_${row._globalIdx}`} className="hover:bg-sky-50/40">
                      <td className="border-b border-r border-slate-200 bg-slate-50 text-center font-mono text-slate-500 tabular-nums select-none">
                        {rIdx + 1}
                      </td>
                      {EDITABLE_FIELDS.map((field, cIdx) => {
                        const selected = isCellSelected(rIdx, cIdx);
                        return (
                          <td
                            key={field}
                            contentEditable
                            suppressContentEditableWarning
                            onMouseDown={() => {
                              isDraggingRef.current = true;
                              setSelection({
                                startRow: rIdx,
                                endRow: rIdx,
                                startCol: cIdx,
                                endCol: cIdx,
                              });
                            }}
                            onMouseEnter={() => {
                              if (isDraggingRef.current) {
                                setSelection((prev) =>
                                  prev ? { ...prev, endRow: rIdx, endCol: cIdx } : null
                                );
                              }
                            }}
                            onBlur={(e) =>
                              handleCellBlur(row._globalIdx, field, e.currentTarget.innerText)
                            }
                            className={`border-b border-r border-slate-200 px-2.5 py-2 align-middle break-words outline-none focus:bg-white focus:ring-2 focus:ring-inset focus:ring-sky-500 ${
                              field === 'en'
                                ? 'font-display font-semibold text-sky-800 text-sm'
                                : field === 'id'
                                  ? 'font-mono text-slate-600'
                                  : 'text-slate-800'
                            } ${selected ? 'bg-sky-100/70' : ''}`}
                          >
                            {row[field] || ''}
                          </td>
                        );
                      })}
                      <td className="border-b border-slate-200 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(row._globalIdx)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                          title="刪除此列"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* Empty Trailing Rows for Quick Input */}
                  {Array.from({ length: minEmptyRows }).map((_, idx) => {
                    const rowNumber = filteredRows.length + idx + 1;
                    return (
                      <tr key={`empty_${rowNumber}`} className="h-9 hover:bg-slate-50">
                        <td className="border-b border-r border-slate-200 bg-slate-50 text-center font-mono text-slate-400 tabular-nums select-none">
                          {rowNumber}
                        </td>
                        {EDITABLE_FIELDS.map((field) => (
                          <td
                            key={field}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => {
                              const val = e.currentTarget.innerText;
                              if (val.trim()) {
                                e.currentTarget.innerText = '';
                                handleEmptyRowBlur(field, val);
                              }
                            }}
                            className="border-b border-r border-slate-200 px-2.5 py-2 outline-none focus:bg-white focus:ring-2 focus:ring-inset focus:ring-sky-500"
                          />
                        ))}
                        <td className="border-b border-slate-200" />
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-tab 2: Cloud Sync Settings */}
        {subTab === 'sync' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50">
            {/* Connection Status Card */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-emerald-950">{syncStatusText}</div>
                <div className="text-xs text-emerald-800 mt-1">{syncTimeText}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onFetchFromCloud}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>強制檢查雲端更新</span>
                </button>
                <button
                  type="button"
                  onClick={onClearLocalCache}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>重置本地快取</span>
                </button>
              </div>
            </div>

            {/* Google Apps Script Sync */}
            <div className="rounded-2xl border border-sky-200 bg-white p-5 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Google Apps Script 雲端雙向同步（讀取與寫回）
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  連接 Google 試算表 Web App (/exec)，自動同步最新單字庫並可回傳寫入。
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  value={gasUrlInput}
                  onChange={(e) => setGasUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 min-h-[40px] rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onSaveGasUrlAndFetch(gasUrlInput)}
                  className="min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  儲存並拉取題庫
                </button>
              </div>
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadOfflineHtml}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3.5 py-2 text-xs font-semibold text-sky-800 transition-colors cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>生成離線獨立版 HTML</span>
                </button>
                <button
                  type="button"
                  onClick={onRequestPushToCloud}
                  className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>寫回雲端試算表</span>
                </button>
              </div>
            </div>

            {/* Google Sheet CSV Download */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Google 試算表公開 CSV 網址下載
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  貼上發布為 CSV 的試算表公開網址，自動匯入字庫。
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  value={csvUrlInput}
                  onChange={(e) => setCsvUrlInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                  className="flex-1 min-h-[40px] rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSyncFromCsvUrl}
                  className="min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  下載並解析 CSV
                </button>
              </div>
            </div>

            {/* Paste CSV Text */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">直接貼上 CSV 文本</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  欄位順序：id, grade, term, category, en, pos, zh, sentence, sentenceZh
                </p>
              </div>
              <textarea
                rows={4}
                value={csvTextInput}
                onChange={(e) => setCsvTextInput(e.target.value)}
                placeholder="id,grade,term,category,en,pos,zh,sentence,sentenceZh"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none resize-y"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleImportCsvText}
                  className="min-h-[38px] rounded-xl bg-slate-800 hover:bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  解析並匯入 CSV 文本
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <span className="text-xs text-slate-500">本機已啟用自動快取儲存機制</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            關閉視窗
          </button>
        </div>
      </div>
    </div>
  );
};
