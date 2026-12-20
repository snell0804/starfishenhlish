import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';

export interface DialogConfig {
  type: 'password' | 'confirm' | 'paste';
  title: string;
  description: string;
  placeholder?: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: (value: string) => void;
}

interface DialogModalProps {
  config: DialogConfig | null;
  onClose: () => void;
}

export const DialogModal: React.FC<DialogModalProps> = ({ config, onClose }) => {
  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    setInputVal('');
  }, [config]);

  if (!config) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    config.onConfirm(inputVal);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {config.type === 'password' && (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Lock className="w-4 h-4" />
              </div>
            )}
            <h3 className="text-base font-bold text-slate-900">{config.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {config.description}
          </p>

          {config.type === 'password' && (
            <input
              type="password"
              autoFocus
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={config.placeholder || '請輸入密碼'}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          )}

          {config.type === 'paste' && (
            <textarea
              rows={6}
              autoFocus
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={
                config.placeholder || '請在此貼上從 Google 試算表或 Excel 複製的 A~I 欄位內容...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 resize-y"
            />
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer ${
                config.danger
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              {config.confirmLabel || '確認'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
