import React, { useState } from 'react';
import { Plus, Trash2, Volume2 } from 'lucide-react';
import { VocabWord } from '../types/vocab';
import { speakEnglish } from '../utils/vocabUtils';

interface CustomWordsViewProps {
  customWords: VocabWord[];
  speechRate: number;
  onAddWord: (word: Omit<VocabWord, 'id' | 'grade' | 'term' | 'category'>) => void;
  onDeleteWord: (id: string) => void;
  onClearAll: () => void;
}

export const CustomWordsView: React.FC<CustomWordsViewProps> = ({
  customWords,
  speechRate,
  onAddWord,
  onDeleteWord,
  onClearAll,
}) => {
  const [en, setEn] = useState('');
  const [pos, setPos] = useState('n.');
  const [zh, setZh] = useState('');
  const [sentence, setSentence] = useState('');
  const [sentenceZh, setSentenceZh] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!en.trim() || !zh.trim()) return;
    onAddWord({
      en: en.trim(),
      pos,
      zh: zh.trim(),
      sentence: sentence.trim(),
      sentenceZh: sentenceZh.trim() || '自編例句練習',
    });
    setEn('');
    setZh('');
    setSentence('');
    setSentenceZh('');
  };

  return (
    <div className="space-y-6">
      {/* Add Custom Word Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          新增自編單字與補強字彙
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          輸入學校或課堂指派的英文單字與例句，新增後會自動同步至生字總覽與練習卷。
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              英文單字 *
            </label>
            <input
              type="text"
              required
              value={en}
              onChange={(e) => setEn(e.target.value)}
              placeholder="例如：library"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              詞性
            </label>
            <select
              value={pos}
              onChange={(e) => setPos(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            >
              <option value="n.">n. 名詞</option>
              <option value="v.">v. 動詞</option>
              <option value="adj.">adj. 形容詞</option>
              <option value="adv.">adv. 副詞</option>
              <option value="phrase">phrase 片語</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              中文解釋 *
            </label>
            <input
              type="text"
              required
              value={zh}
              onChange={(e) => setZh(e.target.value)}
              placeholder="例如：圖書館"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              英文例句 *
            </label>
            <input
              type="text"
              required
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder="I read books in the library."
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-9">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              例句中文（選填）
            </label>
            <input
              type="text"
              value={sentenceZh}
              onChange={(e) => setSentenceZh(e.target.value)}
              placeholder="我在圖書館看書。"
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-end">
            <button
              type="submit"
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>加入自編字庫</span>
            </button>
          </div>
        </form>
      </div>

      {/* Custom List Header */}
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-900">
          我的自編單字清單{' '}
          <span className="font-mono text-slate-500 font-medium tabular-nums">
            ({customWords.length})
          </span>
        </h3>
        {customWords.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>清空所有自編單字</span>
          </button>
        )}
      </div>

      {customWords.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          尚無自編單字，請由上方表單新增您的第一個學習單字。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customWords.map((w, idx) => (
            <article
              key={w.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                  自編 #{String(idx + 1).padStart(2, '0')} · {w.pos || 'n.'}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteWord(w.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>刪除</span>
                </button>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="vocab-word-en font-bold text-slate-900">{w.en}</span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(w.en, speechRate)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 transition-colors cursor-pointer"
                    aria-label={`朗讀 ${w.en}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <span className="vocab-word-zh font-semibold text-slate-700">{w.zh}</span>
              </div>

              {w.sentence && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-3 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="vocab-sentence-en font-medium text-slate-800">{w.sentence}</p>
                    <button
                      type="button"
                      onClick={() => speakEnglish(w.sentence, speechRate)}
                      className="shrink-0 p-1.5 rounded-lg text-sky-700 hover:bg-sky-100 transition-colors cursor-pointer"
                      aria-label="朗讀例句"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  {w.sentenceZh && (
                    <p className="vocab-sentence-zh text-slate-500">{w.sentenceZh}</p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
