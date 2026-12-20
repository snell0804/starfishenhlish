import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Maximize2,
  Minimize2,
  Monitor,
  PenLine,
  Search,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Type,
  X,
  XCircle,
  Info,
} from 'lucide-react';
import {
  generateOfflineHtmlContent,
  getTodayStamp,
  triggerFileDownload,
} from './utils/vocabUtils';
import {
  ActiveTab,
  DEFAULT_FONT_SETTINGS,
  DEFAULT_GAS_API_URL,
  DEFAULT_START_WORDS,
  FontSettings,
  GRADE_OPTIONS,
  ViewportMode,
  VocabWord,
} from './types/vocab';
import { OverviewView } from './components/OverviewView';
import { WorksheetView } from './components/WorksheetView';
import { SentencesView } from './components/SentencesView';
import { CustomWordsView } from './components/CustomWordsView';
import { SettingsModal } from './components/SettingsModal';
import { DataCenterModal } from './components/DataCenterModal';
import { DialogConfig, DialogModal } from './components/DialogModal';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Core vocabulary state
  const [cloudWords, setCloudWords] = useState<VocabWord[]>(() => {
    const cached = readStorageJson<VocabWord[] | null>('en_cloud_vocab_cache', null);
    if (Array.isArray(cached) && cached.length > 0) return cached;
    return DEFAULT_START_WORDS;
  });

  const [customWords, setCustomWords] = useState<VocabWord[]>(() =>
    readStorageJson<VocabWord[]>('en_custom_words', [])
  );

  const [errorIds, setErrorIds] = useState<Set<string>>(
    () => new Set(readStorageJson<string[]>('en_error_words', []).map(String))
  );

  const [hardIds, setHardIds] = useState<Set<string>>(
    () => new Set(readStorageJson<string[]>('en_hard_words', []).map(String))
  );

  // Navigation & filter state
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [currentGrade, setCurrentGrade] = useState<string>('all');
  const [currentTerm, setCurrentTerm] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [showEnglish, setShowEnglish] = useState<boolean>(true);
  const [filterErrorOnly, setFilterErrorOnly] = useState<boolean>(false);
  const [filterHardOnly, setFilterHardOnly] = useState<boolean>(false);
  const [overviewPage, setOverviewPage] = useState<number>(0);
  const [speechRate, setSpeechRate] = useState<number>(0.8);
  const [jumpInput, setJumpInput] = useState<string>('');
  const [highlightedNum, setHighlightedNum] = useState<number | null>(null);

  // Layout & display state
  const [viewportMode, setViewportMode] = useState<ViewportMode>('auto');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fontSettings, setFontSettings] = useState<FontSettings>(() => ({
    ...DEFAULT_FONT_SETTINGS,
    ...readStorageJson<Partial<FontSettings>>('en_font_settings', {}),
  }));

  // Cloud sync state
  const [gasApiUrl, setGasApiUrl] = useState<string>(
    () => localStorage.getItem('en_gas_api_url') || DEFAULT_GAS_API_URL
  );
  const [syncStatusText, setSyncStatusText] = useState<string>('已連線至本地快取與雲端同步機制');
  const [syncTimeText, setSyncTimeText] = useState<string>(
    () =>
      localStorage.getItem('en_last_sync_time')
        ? `最後同步時間：${localStorage.getItem('en_last_sync_time')}`
        : '啟動時將自動檢查雲端題庫更新'
  );

  // Modals & notifications
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [dataCenterOpen, setDataCenterOpen] = useState<boolean>(false);
  const [dialogConfig, setDialogConfig] = useState<DialogConfig | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);

  const notify = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now();
      setToast({ id, message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 3600);
    },
    []
  );

  // Sync font settings to CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-en-word', `${fontSettings.enWord}px`);
    root.style.setProperty('--font-zh-word', `${fontSettings.zhWord}px`);
    root.style.setProperty('--font-sentence-en', `${fontSettings.sentenceEn}px`);
    root.style.setProperty('--font-sentence-zh', `${fontSettings.sentenceZh}px`);
    try {
      localStorage.setItem('en_font_settings', JSON.stringify(fontSettings));
    } catch {
      // Ignore quota errors
    }
  }, [fontSettings]);

  // Persist markers & words
  useEffect(() => {
    try {
      localStorage.setItem('en_cloud_vocab_cache', JSON.stringify(cloudWords));
    } catch {
      // Ignore quota errors
    }
  }, [cloudWords]);

  useEffect(() => {
    try {
      localStorage.setItem('en_custom_words', JSON.stringify(customWords));
    } catch {
      // Ignore quota errors
    }
  }, [customWords]);

  useEffect(() => {
    try {
      localStorage.setItem('en_error_words', JSON.stringify([...errorIds]));
    } catch {
      // Ignore quota errors
    }
  }, [errorIds]);

  useEffect(() => {
    try {
      localStorage.setItem('en_hard_words', JSON.stringify([...hardIds]));
    } catch {
      // Ignore quota errors
    }
  }, [hardIds]);

  // Fetch cloud vocabulary from GAS endpoint
  const fetchCloudVocabulary = useCallback(
    async (overrideUrl?: string, silent = false): Promise<VocabWord[] | null> => {
      const targetUrl = (overrideUrl ?? gasApiUrl).trim();
      if (!targetUrl || !targetUrl.includes('/exec')) {
        setSyncStatusText('使用本地快取題庫');
        return null;
      }

      setSyncStatusText('正在連線比對 Google 試算表題庫...');
      try {
        const res = await fetch(targetUrl, {
          method: 'GET',
          redirect: 'follow',
          cache: 'no-store',
        });
        const json = await res.json();
        if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
          setCloudWords(json.data);
          const nowStr = new Date().toLocaleString('zh-TW');
          localStorage.setItem('en_last_sync_time', nowStr);
          setSyncStatusText('已成功從 Google 試算表同步最新單字庫');
          setSyncTimeText(`最後同步時間：${nowStr}（共 ${json.data.length} 筆）`);
          if (!silent) notify(`已同步 ${json.data.length} 筆雲端單字`, 'success');
          return json.data as VocabWord[];
        } else {
          setSyncStatusText('已載入本地快取題庫（雲端無新資料）');
          if (!silent) notify('雲端目前沒有新的更新資料，已保留本地快取', 'info');
          return null;
        }
      } catch {
        setSyncStatusText('目前離線或無法連線雲端，已自動使用本地快取題庫');
        if (!silent) notify('雲端連線失敗，已載入本地快取題庫', 'info');
        return null;
      }
    },
    [gasApiUrl, notify]
  );

  // Initial silent cloud check on mount
  useEffect(() => {
    fetchCloudVocabulary(undefined, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // Combined vocabulary list
  const allWords = useMemo(() => {
    const formattedCustom = customWords.map((w) => ({
      ...w,
      grade: 'custom',
      term: 'all',
      category: '自編字庫',
    }));
    return [...cloudWords, ...formattedCustom];
  }, [cloudWords, customWords]);

  // Filtered words
  const filteredWords = useMemo(() => {
    let list = allWords;
    if (currentGrade !== 'all' && currentGrade !== 'custom') {
      list = list.filter((w) => String(w.grade) === currentGrade);
    } else if (currentGrade === 'custom') {
      list = list.filter((w) => w.grade === 'custom');
    }
    if (
      currentTerm !== 'all' &&
      currentGrade !== 'custom' &&
      !currentGrade.includes('Cambridge')
    ) {
      list = list.filter((w) => w.term === currentTerm || w.term === 'all');
    }
    if (filterErrorOnly) {
      list = list.filter((w) => errorIds.has(String(w.id)));
    }
    if (filterHardOnly) {
      list = list.filter((w) => hardIds.has(String(w.id)));
    }
    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase().trim();
      list = list.filter(
        (w) =>
          (w.en || '').toLowerCase().includes(kw) ||
          (w.zh || '').includes(kw) ||
          (w.sentence || '').toLowerCase().includes(kw)
      );
    }
    return list;
  }, [
    allWords,
    currentGrade,
    currentTerm,
    filterErrorOnly,
    filterHardOnly,
    errorIds,
    hardIds,
    searchKeyword,
  ]);

  // Keyboard arrow navigation in overview
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'overview' || settingsOpen || dataCenterOpen || dialogConfig) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const isEditing =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.isContentEditable);
      if (isEditing) return;

      const totalPages = Math.max(1, Math.ceil(filteredWords.length / 4));
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setOverviewPage((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setOverviewPage((p) => Math.min(totalPages - 1, p + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, filteredWords.length, settingsOpen, dataCenterOpen, dialogConfig]);

  // Handlers
  const handleSelectGradeTerm = (grade: string, term: string) => {
    setCurrentGrade(grade);
    setCurrentTerm(term);
    setOverviewPage(0);
    if (grade === 'custom') setActiveTab('custom');
  };

  const handleToggleError = (id: string) => {
    setErrorIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleHard = (id: string) => {
    setHardIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleClearMarkers = () => {
    setErrorIds(new Set());
    setHardIds(new Set());
    setFilterErrorOnly(false);
    setFilterHardOnly(false);
    notify('已清空所有錯字與難字標記', 'info');
  };

  const handleJumpToWord = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (isNaN(num) || num < 1) return;
    if (num > filteredWords.length) {
      notify(`目前篩選共有 ${filteredWords.length} 個單字，請輸入 1 ~ ${filteredWords.length}`, 'error');
      return;
    }
    const targetPage = Math.floor((num - 1) / 4);
    if (activeTab !== 'overview') setActiveTab('overview');
    setOverviewPage(targetPage);
    setHighlightedNum(num);
    window.setTimeout(() => {
      const el = document.getElementById(`word-card-${num}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    window.setTimeout(() => setHighlightedNum(null), 1500);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        notify('目前瀏覽器不支援或限制全螢幕模式', 'info');
      });
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleDownloadStandaloneHtml = async () => {
    let wordsToEmbed = allWords;
    if (cloudWords.length <= DEFAULT_START_WORDS.length) {
      notify('正在同步最新雲端單字庫以打包獨立 HTML...', 'info');
      const fresh = await fetchCloudVocabulary(undefined, true);
      if (fresh && fresh.length > 0) {
        const formattedCustom = customWords.map((w) => ({
          ...w,
          grade: 'custom',
          term: 'all',
          category: '自編字庫',
        }));
        wordsToEmbed = [...fresh, ...formattedCustom];
      }
    }
    const html = generateOfflineHtmlContent(wordsToEmbed, gasApiUrl);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerFileDownload(
      blob,
      `小學英文單字學習站_獨立完整版_${wordsToEmbed.length}字_${getTodayStamp()}.html`
    );
    notify(
      `已下載獨立完整版 HTML（內建 ${wordsToEmbed.length} 筆單字，離線與線上同步皆可使用）`,
      'success'
    );
  };

  const handleAddCustomWord = (
    item: Omit<VocabWord, 'id' | 'grade' | 'term' | 'category'>
  ) => {
    const newWord: VocabWord = {
      ...item,
      id: `custom_${Date.now()}`,
      grade: 'custom',
      term: 'all',
      category: '自編字庫',
    };
    setCustomWords((prev) => [newWord, ...prev]);
    notify(`已新增自編單字「${item.en}」`, 'success');
  };

  const handleDeleteCustomWord = (id: string) => {
    setCustomWords((prev) => prev.filter((w) => w.id !== id));
    notify('已刪除自編單字', 'info');
  };

  const handleClearCustomWords = () => {
    setDialogConfig({
      type: 'confirm',
      title: '清空自編生字庫',
      description: `確定要刪除全部 ${customWords.length} 筆自編單字嗎？此動作無法復原。`,
      confirmLabel: '確定清空',
      danger: true,
      onConfirm: () => {
        setCustomWords([]);
        setDialogConfig(null);
        notify('已清空所有自編單字', 'info');
      },
    });
  };

  const handleOpenDataCenterProtected = () => {
    setDialogConfig({
      type: 'password',
      title: '進入雲端題庫管理中心',
      description: '請輸入管理員密碼以編輯題庫、匯出檔案或執行雲端同步。',
      placeholder: '請輸入密碼',
      confirmLabel: '驗證並開啟',
      onConfirm: (pwd) => {
        if (pwd !== 'starfish') {
          notify('密碼錯誤，無法進入管理中心', 'error');
          return;
        }
        setDialogConfig(null);
        setDataCenterOpen(true);
      },
    });
  };

  const handleSaveGasUrlAndFetch = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      notify('請輸入有效的 Apps Script 網址 (/exec)', 'error');
      return;
    }
    const cleanUrl = trimmed.replace(/\/dev(\?.*)?$/, '/exec');
    setGasApiUrl(cleanUrl);
    localStorage.setItem('en_gas_api_url', cleanUrl);
    fetchCloudVocabulary(cleanUrl, false);
  };

  const executePushToGas = async () => {
    if (!gasApiUrl || !gasApiUrl.includes('/exec')) {
      notify('請先設定結尾為 /exec 的 Apps Script 網址', 'error');
      return;
    }
    if (allWords.length === 0) {
      notify('目前沒有可上傳的單字資料', 'error');
      return;
    }

    notify('正在上傳資料至 Google 試算表...', 'info');
    try {
      const response = await fetch(gasApiUrl, {
        method: 'POST',
        redirect: 'follow',
        body: JSON.stringify({ words: allWords }),
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      });

      try {
        const result = await response.json();
        if (result.status === 'success') {
          notify(`已成功寫回 Google 試算表（共 ${result.count} 筆）`, 'success');
          fetchCloudVocabulary(undefined, true);
          return;
        }
      } catch {
        if (response.ok || response.type === 'opaque') {
          notify('資料已送出至 Google 試算表，請稍候確認同步狀態', 'success');
          window.setTimeout(() => fetchCloudVocabulary(undefined, true), 1200);
          return;
        }
      }

      notify('已通知 Google 試算表更新資料', 'success');
      window.setTimeout(() => fetchCloudVocabulary(undefined, true), 1500);
    } catch (err) {
      notify(`上傳失敗：${err instanceof Error ? err.message : '網路錯誤'}`, 'error');
    }
  };

  const handleRequestPushToCloud = () => {
    setDialogConfig({
      type: 'password',
      title: '驗證並寫回雲端試算表',
      description: `確定要將目前 ${allWords.length} 筆單字覆蓋寫回 Google 試算表嗎？\n請輸入管理員密碼以確認。`,
      placeholder: '請輸入管理員密碼',
      confirmLabel: '確認寫回雲端',
      onConfirm: (pwd) => {
        if (pwd !== 'starfish') {
          notify('密碼錯誤，已取消寫回雲端', 'error');
          return;
        }
        setDialogConfig(null);
        executePushToGas();
      },
    });
  };

  const handleRequestClearAllData = () => {
    setDialogConfig({
      type: 'password',
      title: '清空本機題庫資料',
      description: `此操作會清除本機列表中的全部 ${allWords.length} 筆資料（不影響雲端試算表原始資料）。\n請輸入第二層安全密碼以繼續：`,
      placeholder: '請輸入第二層安全密碼',
      confirmLabel: '確認清空',
      danger: true,
      onConfirm: (pwd) => {
        if (pwd !== '0000') {
          notify('安全密碼錯誤，已取消清空操作', 'error');
          return;
        }
        setCloudWords([]);
        setCustomWords([]);
        setDialogConfig(null);
        notify('已清空本機題庫與自編資料', 'info');
      },
    });
  };

  const handleClearLocalCache = () => {
    localStorage.removeItem('en_cloud_vocab_cache');
    setCloudWords(DEFAULT_START_WORDS);
    notify('已重置本地快取為預設範例題庫', 'info');
  };

  // Frame width class for responsive preview control (PC / Pad / Phone / Auto)
  const containerMaxWidthClass =
    viewportMode === 'mobile'
      ? 'max-w-[440px]'
      : viewportMode === 'tablet'
        ? 'max-w-[920px]'
        : 'max-w-[1320px]';

  const navItems: Array<{
    key: ActiveTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: 'overview', label: '生字總覽', mobileLabel: '總覽', icon: BookOpen },
    { key: 'worksheet', label: '單字練習卷', mobileLabel: '單字卷', icon: FileText },
    { key: 'sentences', label: '造句練習卷', mobileLabel: '造句卷', icon: PenLine },
    {
      key: 'custom',
      label: '自編生字庫',
      mobileLabel: '自編',
      icon: Sparkles,
      badge: customWords.length > 0 ? customWords.length : undefined,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900 pb-20 md:pb-10">
      {/* Top Navigation Bar (Strict 3-Zone Contract on Desktop/Tablet, Compact 52px on Mobile) */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div
          className={`mx-auto flex h-[54px] md:h-16 items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 transition-all duration-200 ${containerMaxWidthClass}`}
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              handleSelectGradeTerm('all', 'all');
              setActiveTab('overview');
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 font-display text-sm font-bold text-white">
              En
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900">
              小學英文單字學習站
            </span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop & Tablet) */}
          <nav
            aria-label="主要功能導覽"
            className="hidden md:flex items-center gap-6 lg:gap-8 h-full"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`relative h-full inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-sky-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      ({item.badge})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-sky-600" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Utility Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenDataCenterProtected}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="w-4 h-4 text-sky-300" />
              <span>雲端題庫</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Control Deck (Non-sticky to preserve viewport reading space on Phone & Pad) */}
      <section className="no-print border-b border-slate-200/80 bg-white">
        <div
          className={`mx-auto px-4 sm:px-6 py-3 sm:py-3.5 space-y-3 transition-all duration-200 ${containerMaxWidthClass}`}
        >
          {/* Row 1: Grade & Semester Horizontal Filter Strip */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0">
              年級題庫
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1 flex-1">
              {GRADE_OPTIONS.map((opt) => {
                const active =
                  currentGrade === opt.grade && currentTerm === opt.term;
                return (
                  <button
                    key={`${opt.grade}_${opt.term}`}
                    type="button"
                    onClick={() => handleSelectGradeTerm(opt.grade, opt.term)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                    {opt.grade === 'all' && (
                      <span className={`ml-1 font-mono tabular-nums ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                        ({allWords.length})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Search, Self-Test Switch, Quick Jump, Marker Filters, Font & View Tools */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pt-1 border-t border-slate-100">
            {/* Left Cluster: Search + Show English Switch + Quick Jump */}
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[165px] sm:max-w-[230px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value);
                    setOverviewPage(0);
                  }}
                  placeholder="搜尋單字或中文..."
                  className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              {/* Show / Hide English Switch */}
              <label className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer select-none whitespace-nowrap">
                <span className="relative inline-flex h-5 w-9 items-center">
                  <input
                    type="checkbox"
                    checked={showEnglish}
                    onChange={(e) => setShowEnglish(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-sky-600" />
                  <span className="absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                </span>
                <span className="text-xs font-semibold text-slate-700">顯示英文</span>
              </label>

              {/* Quick Jump */}
              <form
                onSubmit={handleJumpToWord}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1"
              >
                <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                  跳至
                </span>
                <input
                  type="number"
                  min={1}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  placeholder="#"
                  aria-label="跳至單字編號"
                  className="w-12 rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 hover:bg-sky-700 px-2.5 py-1 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  GO
                </button>
              </form>
            </div>

            {/* Right Cluster: Marker Filters + Font Size + Viewport Preview + Fullscreen */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFilterErrorOnly((v) => !v);
                  setOverviewPage(0);
                }}
                aria-pressed={filterErrorOnly}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filterErrorOnly
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>錯字</span>
                <span className="font-mono tabular-nums">({errorIds.size})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilterHardOnly((v) => !v);
                  setOverviewPage(0);
                }}
                aria-pressed={filterHardOnly}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filterHardOnly
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${filterHardOnly ? 'fill-amber-500' : ''}`} />
                <span>難字</span>
                <span className="font-mono tabular-nums">({hardIds.size})</span>
              </button>

              {(errorIds.size > 0 || hardIds.size > 0) && (
                <button
                  type="button"
                  onClick={handleClearMarkers}
                  className="inline-flex items-center min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  清空標記
                </button>
              )}

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Type className="w-3.5 h-3.5 text-sky-600" />
                <span>字體大小</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-800 transition-colors whitespace-nowrap cursor-pointer"
                title="下載單一 HTML 檔案，離線雙擊即可在電腦、平板、手機獨立開啟"
              >
                <Download className="w-3.5 h-3.5" />
                <span>下載獨立 HTML</span>
              </button>

              {/* Desktop Viewport Preview Switcher (PC / Pad / Phone) */}
              <div
                className="hidden lg:inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
                title="切換預覽版面寬度"
              >
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewportMode === 'mobile'
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="手機寬度預覽"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('tablet')}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewportMode === 'tablet'
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="平板寬度預覽"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('auto')}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewportMode === 'auto' || viewportMode === 'pc'
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="電腦全寬模式"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? '退出全螢幕' : '全螢幕檢視'}
                title={isFullscreen ? '退出全螢幕' : '全螢幕檢視'}
                className="hidden sm:inline-flex items-center justify-center min-h-[38px] w-[38px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main
        className={`print-container flex-1 w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 transition-all duration-200 ${containerMaxWidthClass}`}
      >
        {activeTab === 'overview' && (
          <OverviewView
            words={filteredWords}
            page={overviewPage}
            onPageChange={setOverviewPage}
            showEnglish={showEnglish}
            speechRate={speechRate}
            errorIds={errorIds}
            hardIds={hardIds}
            highlightedNum={highlightedNum}
            onToggleError={handleToggleError}
            onToggleHard={handleToggleHard}
            onOpenDataCenter={handleOpenDataCenterProtected}
            viewportMode={viewportMode}
          />
        )}

        {activeTab === 'worksheet' && (
          <WorksheetView words={filteredWords} onNotify={notify} />
        )}

        {activeTab === 'sentences' && (
          <SentencesView
            words={filteredWords}
            speechRate={speechRate}
            onSpeechRateChange={setSpeechRate}
            onNotify={notify}
          />
        )}

        {activeTab === 'custom' && (
          <CustomWordsView
            customWords={customWords}
            speechRate={speechRate}
            onAddWord={handleAddCustomWord}
            onDeleteWord={handleDeleteCustomWord}
            onClearAll={handleClearCustomWords}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation, hidden on md+ and print) */}
      <nav
        aria-label="行動版功能切換"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-sky-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        fontSettings={fontSettings}
        onChange={setFontSettings}
        onReset={() => setFontSettings(DEFAULT_FONT_SETTINGS)}
      />

      <DataCenterModal
        open={dataCenterOpen}
        onClose={() => setDataCenterOpen(false)}
        cloudWords={cloudWords}
        customWords={customWords}
        gasApiUrl={gasApiUrl}
        syncStatusText={syncStatusText}
        syncTimeText={syncTimeText}
        onUpdateCloudWords={setCloudWords}
        onUpdateCustomWords={setCustomWords}
        onSaveGasUrlAndFetch={handleSaveGasUrlAndFetch}
        onFetchFromCloud={() => fetchCloudVocabulary(undefined, false)}
        onRequestPushToCloud={handleRequestPushToCloud}
        onRequestClearAllData={handleRequestClearAllData}
        onClearLocalCache={handleClearLocalCache}
        onOpenPasteDialog={(onPasteSubmit) =>
          setDialogConfig({
            type: 'paste',
            title: '貼上試算表文字',
            description: '請直接貼上從 Google 試算表或 Excel 複製的 A~I 欄位內容（Tab 分隔）：',
            confirmLabel: '解析並匯入',
            onConfirm: (text) => {
              setDialogConfig(null);
              if (text.trim()) onPasteSubmit(text);
            },
          })
        }
        onNotify={notify}
      />

      <DialogModal config={dialogConfig} onClose={() => setDialogConfig(null)} />

      {/* Toast Feedback Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-[150] flex items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg max-w-md md:min-w-[300px] bg-white border-slate-200 text-slate-900"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {toast.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            {toast.type === 'error' && (
              <XCircle className="w-4 h-4 shrink-0 text-red-600" />
            )}
            {toast.type === 'info' && <Info className="w-4 h-4 shrink-0 text-sky-600" />}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="關閉提示"
            className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
