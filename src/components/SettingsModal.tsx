import React from 'react';
import { RotateCcw, Type, X } from 'lucide-react';
import { DEFAULT_FONT_SETTINGS, FontSettings } from '../types/vocab';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  fontSettings: FontSettings;
  onChange: (next: FontSettings) => void;
  onReset: () => void;
}

const FONT_CONTROLS: Array<{
  key: keyof FontSettings;
  label: string;
  desc: string;
  min: number;
  max: number;
  defaultVal: number;
}> = [
  {
    key: 'enWord',
    label: '英文生字主標題',
    desc: '單字卡最醒目的英文單字大小',
    min: 22,
    max: 68,
    defaultVal: DEFAULT_FONT_SETTINGS.enWord,
  },
  {
    key: 'zhWord',
    label: '中文解釋',
    desc: '對應中文詞義字體大小',
    min: 14,
    max: 44,
    defaultVal: DEFAULT_FONT_SETTINGS.zhWord,
  },
  {
    key: 'sentenceEn',
    label: '例句英文',
    desc: '卡片下方英文例句閱讀字級',
    min: 14,
    max: 38,
    defaultVal: DEFAULT_FONT_SETTINGS.sentenceEn,
  },
  {
    key: 'sentenceZh',
    label: '例句中文',
    desc: '英文例句對應中文翻譯字級',
    min: 12,
    max: 32,
    defaultVal: DEFAULT_FONT_SETTINGS.sentenceZh,
  },
];

const PRESETS: Array<{ label: string; values: FontSettings }> = [
  { label: '精簡排版', values: { enWord: 34, zhWord: 20, sentenceEn: 17, sentenceZh: 14 } },
  { label: '標準閱讀', values: DEFAULT_FONT_SETTINGS },
  { label: '課堂投影大字', values: { enWord: 54, zhWord: 30, sentenceEn: 26, sentenceZh: 21 } },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  fontSettings,
  onChange,
  onReset,
}) => {
  if (!open) return null;

  const updateKey = (key: keyof FontSettings, raw: number) => {
    const ctrl = FONT_CONTROLS.find((c) => c.key === key);
    if (!ctrl || isNaN(raw)) return;
    const clamped = Math.min(ctrl.max, Math.max(ctrl.min, raw));
    onChange({ ...fontSettings, [key]: clamped });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Type className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">字體大小設定</h3>
              <p className="text-xs text-slate-500">即時調整單字與例句字級，自動依螢幕寬度微調</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉設定"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-5">
          {/* Quick Presets */}
          <div>
            <span className="block text-xs font-semibold text-slate-500 mb-2">快速字級預設</span>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange(preset.values)}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-800 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3.5">
            {FONT_CONTROLS.map((ctrl) => (
              <div
                key={ctrl.key}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{ctrl.label}</div>
                    <div className="text-xs text-slate-500">
                      {ctrl.desc} · 預設 {ctrl.defaultVal}px
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={fontSettings[ctrl.key]}
                      onChange={(e) => updateKey(ctrl.key, parseInt(e.target.value, 10))}
                      className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-sky-500 focus:outline-none"
                    />
                    <span className="text-xs font-mono text-slate-500">px</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={fontSettings[ctrl.key]}
                  onChange={(e) => updateKey(ctrl.key, parseInt(e.target.value, 10))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>恢復標準字體</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};
