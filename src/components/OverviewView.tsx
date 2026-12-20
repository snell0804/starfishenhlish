import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Star,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { VocabWord } from '../types/vocab';
import { speakEnglish } from '../utils/vocabUtils';

interface OverviewViewProps {
  words: VocabWord[];
  page: number;
  onPageChange: (nextPage: number) => void;
  showEnglish: boolean;
  speechRate: number;
  errorIds: Set<string>;
  hardIds: Set<string>;
  highlightedNum: number | null;
  onToggleError: (id: string) => void;
  onToggleHard: (id: string) => void;
  onOpenDataCenter: () => void;
  viewportMode: 'auto' | 'pc' | 'tablet' | 'mobile';
}

interface WordCardProps {
  word: VocabWord;
  displayNum: number;
  showEnglish: boolean;
  speechRate: number;
  isError: boolean;
  isHard: boolean;
  isHighlighted: boolean;
  onToggleError: (id: string) => void;
  onToggleHard: (id: string) => void;
}

function renderMaskedSentence(
  sentence: string,
  targetWord: string,
  isHidden: boolean,
  revealedTokens: Record<number, boolean>,
  onToggleToken: (idx: number) => void
) {
  if (!sentence) return null;
  if (!targetWord) return <span>{sentence}</span>;

  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(\\b${escaped}\\b|${escaped})`, 'gi');
  const parts = sentence.split(regex);

  return parts.map((part, idx) => {
    const isMatch = idx % 2 === 1;
    if (!isMatch) return <React.Fragment key={idx}>{part}</React.Fragment>;
    const tokenHidden = isHidden && !revealedTokens[idx];
    return (
      <span
        key={idx}
        onClick={() => onToggleToken(idx)}
        title={tokenHidden ? '點擊偷看單字' : '點擊切換遮罩'}
        className={`masked-token ${tokenHidden ? 'is-hidden' : ''}`}
      >
        {part}
      </span>
    );
  });
}

const WordCard: React.FC<WordCardProps> = ({
  word,
  displayNum,
  showEnglish,
  speechRate,
  isError,
  isHard,
  isHighlighted,
  onToggleError,
  onToggleHard,
}) => {
  const [wordRevealed, setWordRevealed] = useState(false);
  const [revealedTokens, setRevealedTokens] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setWordRevealed(false);
    setRevealedTokens({});
  }, [showEnglish, word.id]);

  const wordIsMasked = !showEnglish && !wordRevealed;

  const cardBorderClass = isError
    ? 'border-red-300 bg-red-50/30'
    : isHard
      ? 'border-amber-300 bg-amber-50/30'
      : 'border-slate-200/90 bg-white';

  return (
    <article
      id={`word-card-${displayNum}`}
      className={`group flex flex-col justify-between rounded-2xl border p-4 sm:p-5 lg:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors duration-150 ${cardBorderClass} ${
        isHighlighted ? 'jump-highlight' : ''
      }`}
    >
      {/* Top Row: Clean Unboxed Metadata + Functional Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
          <span className="font-mono font-semibold tabular-nums text-slate-700">
            #{String(displayNum).padStart(2, '0')}
          </span>
          {word.category && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="truncate font-medium text-slate-600">{word.category}</span>
            </>
          )}
          {word.pos && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono italic text-sky-700 font-medium">{word.pos}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {word.sentence && (
            <button
              type="button"
              onClick={() => speakEnglish(word.sentence, speechRate)}
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              title="朗讀完整例句"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>聽例句</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleError(word.id)}
            aria-pressed={isError}
            className={`inline-flex items-center gap-1 min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
              isError
                ? 'bg-red-50 text-red-700 border-red-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
            title="標記為錯字"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>錯字</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleHard(word.id)}
            aria-pressed={isHard}
            className={`inline-flex items-center gap-1 min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
              isHard
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
            title="標記為難字"
          >
            <Star className={`w-3.5 h-3.5 shrink-0 ${isHard ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span>難字</span>
          </button>
        </div>
      </div>

      {/* Center Focal Anchor: English Vocabulary + Pronunciation + Chinese Definition */}
      <div className="my-4 sm:my-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (!showEnglish) setWordRevealed((v) => !v);
              else speakEnglish(word.en, speechRate);
            }}
            className={`vocab-word-en font-bold text-left text-slate-900 break-words focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md cursor-pointer ${
              wordIsMasked ? 'masked-word' : ''
            }`}
            title={wordIsMasked ? '點擊顯示單字' : '點擊發音'}
          >
            {word.en}
          </button>

          <button
            type="button"
            onClick={() => speakEnglish(word.en, speechRate)}
            aria-label={`朗讀 ${word.en}`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-sky-700 bg-sky-50 hover:bg-sky-100 active:scale-95 transition-all cursor-pointer shrink-0"
            title="朗讀單字"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="vocab-word-zh font-semibold text-slate-700">{word.zh}</div>
      </div>

      {/* Bottom Sentence Context Box (Clean Hairline Surface, No Thick Left Border) */}
      <div className="mt-auto rounded-xl bg-slate-50/90 border border-slate-200/80 px-3.5 py-3 sm:px-4 sm:py-3.5">
        {word.sentence ? (
          <div className="space-y-1">
            <p className="vocab-sentence-en font-medium text-slate-800 break-words">
              {renderMaskedSentence(
                word.sentence,
                word.en,
                !showEnglish,
                revealedTokens,
                (idx) => setRevealedTokens((prev) => ({ ...prev, [idx]: !prev[idx] }))
              )}
            </p>
            {word.sentenceZh && (
              <p className="vocab-sentence-zh text-slate-500">{word.sentenceZh}</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-400">尚未設定例句</p>
        )}
      </div>
    </article>
  );
};

export const OverviewView: React.FC<OverviewViewProps> = ({
  words,
  page,
  onPageChange,
  showEnglish,
  speechRate,
  errorIds,
  hardIds,
  highlightedNum,
  onToggleError,
  onToggleHard,
  onOpenDataCenter,
  viewportMode,
}) => {
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(words.length / pageSize));
  const safePage = Math.min(Math.max(0, page), totalPages - 1);
  const pageStart = safePage * pageSize;
  const pageWords = words.slice(pageStart, pageStart + pageSize);

  // Touch swipe support for mobile/tablet
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    setTouchStartX(null);
    if (Math.abs(diff) > 65) {
      if (diff < 0 && safePage < totalPages - 1) onPageChange(safePage + 1);
      else if (diff > 0 && safePage > 0) onPageChange(safePage - 1);
    }
  };

  if (words.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <BookOpen className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">目前沒有符合條件的單字</h3>
        <p className="mt-1.5 text-sm text-slate-500">
          請切換年級篩選、清除搜尋關鍵字，或前往雲端題庫中心同步資料。
        </p>
        <button
          type="button"
          onClick={onOpenDataCenter}
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer"
        >
          開啟雲端題庫中心
        </button>
      </div>
    );
  }

  const gridColsClass =
    viewportMode === 'mobile'
      ? 'grid-cols-1'
      : 'grid-cols-1 md:grid-cols-2';

  const firstItem = pageStart + 1;
  const lastItem = Math.min(pageStart + pageSize, words.length);

  return (
    <div
      className="space-y-4 sm:space-y-5"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main Study Stage with Desktop Side Arrows */}
      <div className="flex items-stretch gap-3 lg:gap-4">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage === 0}
          aria-label="上一頁單字"
          className="hidden md:flex shrink-0 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer self-center h-24"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className={`grid flex-1 gap-3.5 sm:gap-4 lg:gap-5 ${gridColsClass}`}>
          {pageWords.map((word, idx) => {
            const displayNum = pageStart + idx + 1;
            return (
              <WordCard
                key={`${word.id}_${displayNum}`}
                word={word}
                displayNum={displayNum}
                showEnglish={showEnglish}
                speechRate={speechRate}
                isError={errorIds.has(String(word.id))}
                isHard={hardIds.has(String(word.id))}
                isHighlighted={highlightedNum === displayNum}
                onToggleError={onToggleError}
                onToggleHard={onToggleHard}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages - 1}
          aria-label="下一頁單字"
          className="hidden md:flex shrink-0 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer self-center h-24"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Pagination Bar (Thumb-friendly on Phone/Pad, Clean Status on Desktop) */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage === 0}
            className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>上一頁</span>
          </button>
          <span className="hidden md:inline-flex items-center gap-1 text-xs text-slate-400 whitespace-nowrap">
            <span>可用</span>
            <kbd className="font-mono text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5">
              ←
            </kbd>
            <span>方向鍵換頁</span>
          </span>
        </div>

        <div className="text-center text-xs sm:text-sm text-slate-600 font-medium tabular-nums min-w-0">
          <span className="font-semibold text-slate-900">
            第 {safePage + 1} / {totalPages} 頁
          </span>
          <span className="hidden sm:inline text-slate-400 mx-2">·</span>
          <span className="block sm:inline text-slate-500">
            顯示第 {firstItem}–{lastItem} / 共 {words.length} 字
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1 text-xs text-slate-400 whitespace-nowrap">
            <span>可用</span>
            <kbd className="font-mono text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5">
              →
            </kbd>
            <span>方向鍵換頁</span>
          </span>
          <button
            type="button"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages - 1}
            className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>下一頁</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
