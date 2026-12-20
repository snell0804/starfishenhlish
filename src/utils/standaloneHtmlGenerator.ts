import { DEFAULT_GAS_API_URL, VocabWord } from '../types/vocab';

/**
 * Generates a 100% self-contained, zero-dependency, modern responsive standalone HTML file
 * that works directly via file:// on PC, iPad/Tablet, and Phone (offline & online).
 */
export function buildFullStandaloneHtml(
  words: VocabWord[],
  gasApiUrl: string = DEFAULT_GAS_API_URL
): string {
  const safeWordsJson = JSON.stringify(words).replace(/<\//g, '<\\/');
  const safeGasUrl = JSON.stringify(gasApiUrl || DEFAULT_GAS_API_URL).replace(/<\//g, '<\\/');

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>小學英文單字學習站（獨立完整版）</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600;700&family=Outfit:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #F6F8FB;
      --surface: #FFFFFF;
      --surface-soft: #F8FAFC;
      --border: #E2E8F0;
      --border-strong: #CBD5E1;
      --ink: #0F172A;
      --ink-2: #334155;
      --muted: #64748B;
      --accent: #0284C7;
      --accent-hover: #0369A1;
      --accent-soft: #F0F9FF;
      --accent-border: #BAE6FD;
      --danger: #DC2626;
      --danger-soft: #FEF2F2;
      --danger-border: #FCA5A5;
      --amber: #D97706;
      --amber-soft: #FFFBEB;
      --amber-border: #FCD34D;
      --emerald: #059669;
      --emerald-soft: #ECFDF5;
      --emerald-border: #A7F3D0;
      --font-display: 'Outfit', 'Plus Jakarta Sans', 'Noto Sans TC', system-ui, sans-serif;
      --font-sans: 'Plus Jakarta Sans', 'Noto Sans TC', system-ui, -apple-system, sans-serif;
      --font-mono: 'IBM Plex Mono', ui-monospace, monospace;
      --font-en-word: 42px;
      --font-zh-word: 24px;
      --font-sentence-en: 20px;
      --font-sentence-zh: 16px;
      --container-max: 1320px;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { font-family: var(--font-sans); scroll-behavior: smooth; -webkit-tap-highlight-color: transparent; }
    body { background: var(--bg); color: var(--ink); line-height: 1.5; min-height: 100vh; padding-bottom: 84px; }
    @media (min-width: 768px) { body { padding-bottom: 40px; } }
    button, input, select, textarea { font-family: inherit; }

    .container { width: 100%; max-width: var(--container-max); margin: 0 auto; padding: 0 16px; transition: max-width 200ms ease; }
    @media (min-width: 640px) { .container { padding: 0 24px; } }

    /* Top Header - 3-Zone Contract */
    header.topbar {
      position: sticky; top: 0; z-index: 40;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      height: 54px;
    }
    @media (min-width: 768px) { .topbar-inner { height: 64px; gap: 32px; } }

    .brand-btn {
      display: inline-flex; align-items: center; gap: 10px;
      border: none; background: transparent; cursor: pointer;
      white-space: nowrap; flex-shrink: 0; text-align: left;
    }
    .brand-mark {
      width: 32px; height: 32px; border-radius: 9px;
      background: var(--accent); color: #FFF;
      display: inline-flex; align-items: center; justify-content: center;
      font-family: var(--font-display); font-size: 14px; font-weight: 700;
    }
    .brand-title { font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; }
    @media (min-width: 640px) { .brand-title { font-size: 18px; } }

    nav.desktop-nav { display: none; align-items: center; gap: 28px; height: 100%; }
    @media (min-width: 768px) { nav.desktop-nav { display: flex; } }
    .nav-link {
      position: relative; height: 100%; display: inline-flex; align-items: center; gap: 6px;
      border: none; background: transparent; cursor: pointer;
      font-size: 14px; font-weight: 600; color: var(--muted); white-space: nowrap; flex-shrink: 0;
      transition: color 150ms ease;
    }
    .nav-link:hover { color: var(--ink); }
    .nav-link.active { color: var(--accent-hover); }
    .nav-link.active::after {
      content: ''; position: absolute; left: 0; right: 0; bottom: 0;
      height: 2px; border-radius: 99px; background: var(--accent);
    }
    .nav-count { font-family: var(--font-mono); font-size: 12px; color: #94A3B8; font-variant-numeric: tabular-nums; }

    .btn-dark {
      display: inline-flex; align-items: center; gap: 6px; min-height: 38px;
      padding: 8px 14px; border-radius: 11px; border: none;
      background: #0F172A; color: #FFF; font-size: 13px; font-weight: 600;
      cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: background 150ms ease;
    }
    .btn-dark:hover { background: #1E293B; }

    /* Control Deck */
    .control-deck { background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 0 14px; }
    .grade-row { display: flex; align-items: center; gap: 12px; }
    .grade-label { display: none; font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap; }
    @media (min-width: 640px) { .grade-label { display: inline-block; } }
    .grade-scroll {
      display: flex; align-items: center; gap: 6px; overflow-x: auto; flex: 1;
      scrollbar-width: none; padding-bottom: 2px;
    }
    .grade-scroll::-webkit-scrollbar { display: none; }
    .grade-btn {
      min-height: 34px; padding: 6px 12px; border-radius: 8px; border: none;
      background: #F1F5F9; color: #475569; font-size: 12px; font-weight: 600;
      cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: all 150ms ease;
    }
    .grade-btn:hover { background: #E2E8F0; color: var(--ink); }
    .grade-btn.active { background: var(--accent); color: #FFF; }
    .grade-btn.active .cnt { color: #E0F2FE; }
    .grade-btn .cnt { font-family: var(--font-mono); margin-left: 4px; color: #94A3B8; font-variant-numeric: tabular-nums; }

    .toolbar-row {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      margin-top: 12px; padding-top: 10px; border-top: 1px solid #F1F5F9;
    }
    .toolbar-group { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .search-wrap { position: relative; min-width: 170px; flex: 1; max-width: 240px; }
    .search-input {
      width: 100%; min-height: 38px; padding: 7px 12px 7px 34px;
      border-radius: 11px; border: 1px solid var(--border); background: var(--surface-soft);
      font-size: 13px; color: var(--ink); outline: none; transition: border-color 150ms ease, background 150ms ease;
    }
    .search-input:focus { border-color: var(--accent); background: #FFF; }
    .search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #94A3B8; pointer-events: none; font-size: 13px; }

    .switch-box {
      display: inline-flex; align-items: center; gap: 8px; min-height: 38px;
      padding: 6px 12px; border-radius: 11px; border: 1px solid var(--border); background: var(--surface-soft);
      font-size: 12px; font-weight: 600; color: var(--ink-2); cursor: pointer; user-select: none; white-space: nowrap;
    }
    .switch-track {
      position: relative; width: 36px; height: 20px; border-radius: 99px;
      background: #CBD5E1; transition: background 180ms ease; flex-shrink: 0;
    }
    .switch-track::after {
      content: ''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px;
      border-radius: 50%; background: #FFF; box-shadow: 0 1px 2px rgba(0,0,0,0.18);
      transition: transform 180ms ease;
    }
    .switch-box input { display: none; }
    .switch-box input:checked + .switch-track { background: var(--accent); }
    .switch-box input:checked + .switch-track::after { transform: translateX(16px); }

    .jump-form {
      display: inline-flex; align-items: center; gap: 6px; min-height: 38px;
      padding: 4px 8px 4px 10px; border-radius: 11px; border: 1px solid var(--border); background: var(--surface-soft);
    }
    .jump-form span { font-size: 12px; font-weight: 600; color: var(--muted); white-space: nowrap; }
    .jump-input {
      width: 50px; padding: 4px 6px; border-radius: 7px; border: 1px solid var(--border);
      background: #FFF; font-family: var(--font-mono); font-size: 12px; font-weight: 600;
      text-align: center; outline: none; font-variant-numeric: tabular-nums;
    }
    .jump-input:focus { border-color: var(--accent); }

    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-height: 38px; padding: 7px 12px; border-radius: 11px;
      border: 1px solid var(--border); background: #FFF; color: var(--ink-2);
      font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;
      transition: all 150ms ease;
    }
    .btn:hover:not(:disabled) { background: var(--surface-soft); color: var(--ink); }
    .btn:disabled { opacity: 0.35; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #FFF; }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); color: #FFF; }
    .btn-sm { min-height: 32px; padding: 5px 10px; border-radius: 8px; font-size: 12px; }
    .btn-error-on { background: var(--danger-soft); border-color: var(--danger-border); color: var(--danger); }
    .btn-hard-on { background: var(--amber-soft); border-color: var(--amber-border); color: #92400E; }

    .viewport-seg {
      display: none; align-items: center; gap: 2px; padding: 3px;
      border-radius: 11px; border: 1px solid var(--border); background: #F1F5F9;
    }
    @media (min-width: 1024px) { .viewport-seg { display: inline-flex; } }
    .vp-btn {
      border: none; background: transparent; padding: 5px 9px; border-radius: 8px;
      font-size: 12px; font-weight: 600; color: var(--muted); cursor: pointer;
    }
    .vp-btn.active { background: #FFF; color: var(--accent-hover); box-shadow: 0 1px 2px rgba(15,23,42,0.08); }

    /* Main Content */
    main.workspace { padding-top: 20px; padding-bottom: 24px; }

    /* Study Overview Stage */
    .stage-row { display: flex; align-items: stretch; gap: 14px; }
    .side-arrow {
      display: none; width: 44px; height: 96px; align-self: center; flex-shrink: 0;
      align-items: center; justify-content: center; border-radius: 16px;
      border: 1px solid var(--border); background: #FFF; color: var(--ink-2);
      font-size: 24px; cursor: pointer; transition: all 150ms ease;
    }
    @media (min-width: 768px) { .side-arrow { display: flex; } }
    .side-arrow:hover:not(:disabled) { background: var(--surface-soft); border-color: var(--border-strong); }
    .side-arrow:disabled { opacity: 0.3; cursor: not-allowed; }

    .cards-grid { display: grid; flex: 1; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 768px) { .cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; } }
    body[data-vp="mobile"] .cards-grid { grid-template-columns: 1fr !important; }

    .word-card {
      background: #FFF; border: 1px solid var(--border); border-radius: 16px;
      padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between;
      box-shadow: 0 1px 3px rgba(15,23,42,0.04); transition: border-color 150ms ease;
    }
    .word-card.is-error { border-color: var(--danger-border); background: #FFFBFB; }
    .word-card.is-hard { border-color: var(--amber-border); background: #FFFDF7; }
    .word-card.jump-highlight { animation: jumpRing 1.2s ease-out; }
    @keyframes jumpRing {
      0% { box-shadow: 0 0 0 0 rgba(2,132,199,0.45); border-color: var(--accent); }
      50% { box-shadow: 0 0 0 8px rgba(2,132,199,0); border-color: var(--accent); }
      100% { box-shadow: 0 0 0 0 rgba(2,132,199,0); }
    }

    .card-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
      padding-bottom: 12px; border-bottom: 1px solid #F1F5F9;
    }
    .card-meta { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
    .card-num { font-family: var(--font-mono); font-weight: 600; color: var(--ink-2); font-variant-numeric: tabular-nums; }
    .card-pos { font-family: var(--font-mono); font-style: italic; font-weight: 600; color: var(--accent-hover); }
    .card-actions { display: flex; align-items: center; gap: 6px; }
    .chip-action {
      min-height: 32px; padding: 4px 10px; border-radius: 8px;
      border: 1px solid var(--border); background: #FFF; color: #475569;
      font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: all 150ms ease;
    }
    .chip-action:hover { background: var(--surface-soft); color: var(--ink); }
    .chip-action.speak { background: var(--accent-soft); border-color: transparent; color: var(--accent-hover); }
    .chip-action.speak:hover { background: #E0F2FE; }
    .chip-action.err-on { background: var(--danger-soft); border-color: var(--danger-border); color: var(--danger); }
    .chip-action.hard-on { background: var(--amber-soft); border-color: var(--amber-border); color: #92400E; }

    .card-word-row {
      margin: 18px 0; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px;
    }
    .word-en-group { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
    .word-en {
      font-family: var(--font-display);
      font-size: clamp(24px, calc(var(--font-en-word) * 0.72 + 1vw), var(--font-en-word));
      font-weight: 700; line-height: 1.15; letter-spacing: -0.015em;
      color: var(--ink); background: none; border: none; cursor: pointer; text-align: left; word-break: break-word;
    }
    @media (max-width: 640px) { .word-en { font-size: clamp(24px, calc(var(--font-en-word) * 0.65), 36px); } }
    .word-en.masked {
      filter: blur(8px); background: #E2E8F0; color: transparent; border-radius: 6px; padding: 0 6px; user-select: none;
    }
    .word-en.masked:hover { filter: blur(2.5px); }
    .speak-icon-btn {
      width: 40px; height: 40px; border-radius: 12px; border: none;
      background: var(--accent-soft); color: var(--accent-hover);
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 18px; cursor: pointer; flex-shrink: 0; transition: background 150ms ease;
    }
    .speak-icon-btn:hover { background: #E0F2FE; }
    .word-zh {
      font-size: clamp(16px, calc(var(--font-zh-word) * 0.75 + 0.5vw), var(--font-zh-word));
      font-weight: 600; color: var(--ink-2);
    }

    .sentence-box {
      margin-top: auto; background: var(--surface-soft); border: 1px solid var(--border);
      border-radius: 12px; padding: 12px 14px;
    }
    .sentence-en {
      font-family: var(--font-display);
      font-size: clamp(15px, calc(var(--font-sentence-en) * 0.8 + 0.35vw), var(--font-sentence-en));
      font-weight: 500; color: #1E293B; line-height: 1.5; word-break: break-word;
    }
    .sentence-zh {
      margin-top: 4px; color: var(--muted);
      font-size: clamp(13px, calc(var(--font-sentence-zh) * 0.82 + 0.25vw), var(--font-sentence-zh));
    }
    .token-mask {
      display: inline-block; padding: 0 4px; font-weight: 600; color: var(--accent-hover);
      border-bottom: 1.5px solid #38BDF8; cursor: pointer;
    }
    .token-mask.hidden {
      filter: blur(6px); background: #E2E8F0; color: transparent; border-radius: 4px; user-select: none;
    }
    .token-mask.hidden:hover { filter: blur(1.5px); }

    /* Pagination Bar with Keyboard Hints */
    .pager-bar {
      margin-top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      background: #FFF; border: 1px solid var(--border); border-radius: 14px; padding: 10px 16px;
    }
    .pager-side { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .kbd-hint { display: none; align-items: center; gap: 4px; font-size: 12px; color: #94A3B8; white-space: nowrap; }
    @media (min-width: 768px) { .kbd-hint { display: inline-flex; } }
    .kbd-key {
      font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: #475569;
      background: #F1F5F9; border: 1px solid var(--border); border-radius: 5px; padding: 1px 6px;
    }
    .pager-status { text-align: center; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .pager-status strong { color: var(--ink); }

    /* Worksheet & Sentences Panel */
    .panel-card {
      background: #FFF; border: 1px solid var(--border); border-radius: 16px; padding: 18px 20px;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;
      margin-bottom: 20px;
    }
    .panel-title { font-size: 16px; font-weight: 700; color: var(--ink); }
    .panel-sub { font-size: 13px; color: var(--muted); margin-top: 2px; }

    .a4-page {
      width: min(100%, 794px); aspect-ratio: 210 / 297; margin: 0 auto 24px;
      padding: 4.5% 4.5% 4%; background: #FFF; border: 1px solid var(--border);
      border-radius: 12px; box-shadow: 0 4px 20px rgba(15,23,42,0.05);
      display: flex; flex-direction: column; justify-content: space-between;
      page-break-after: always; break-after: page;
    }
    @media (max-width: 767px) { .a4-page { aspect-ratio: auto; padding: 16px; } }
    .a4-head {
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px;
      border-bottom: 2px solid #1E293B; padding-bottom: 8px; margin-bottom: 12px;
      font-size: 11px; font-weight: 700; color: #1E293B;
    }
    .a4-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    @media (min-width: 640px) { .a4-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (min-width: 768px) { .a4-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .a4-cell {
      height: 54px; border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden;
      display: flex; flex-direction: column; background: #FFF;
    }
    .a4-cell-top {
      flex: 1; display: flex; align-items: center; gap: 4px; padding: 0 7px;
      background: #F8FAFC; border-bottom: 1px solid #E2E8F0; font-size: 11px; font-weight: 600; color: #334155;
      white-space: nowrap; overflow: hidden;
    }
    .a4-cell-no { font-family: var(--font-mono); font-size: 10px; color: var(--accent-hover); font-weight: 700; }
    .a4-cell-pos { margin-left: auto; font-family: var(--font-mono); font-size: 9px; color: var(--muted); }
    .a4-cell-bot { flex: 1; display: flex; align-items: center; padding: 0 7px; }
    .a4-blank { width: 100%; height: 14px; border-bottom: 1px solid #94A3B8; }
    .a4-ans { font-family: var(--font-display); font-size: 12px; font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .a4-foot {
      margin-top: 14px; padding-top: 8px; border-top: 1px solid var(--border);
      display: flex; justify-content: space-between; font-size: 10px; color: var(--muted);
    }

    .sentence-card {
      background: #FFF; border: 1px solid var(--border); border-radius: 16px;
      padding: 18px 20px; margin-bottom: 14px; display: flex; flex-direction: column; gap: 10px;
    }
    .writing-line { height: 34px; border-bottom: 1px dashed #94A3B8; }

    /* Custom Form */
    .form-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 16px; }
    @media (min-width: 768px) { .form-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); } }
    .field label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 6px; }
    .field input, .field select {
      width: 100%; min-height: 42px; padding: 8px 12px; border-radius: 11px;
      border: 1px solid var(--border); background: var(--surface-soft); font-size: 14px; outline: none;
    }
    .field input:focus, .field select:focus { border-color: var(--accent); background: #FFF; }
    @media (min-width: 768px) {
      .col-3 { grid-column: span 3; }
      .col-2 { grid-column: span 2; }
      .col-4 { grid-column: span 4; }
      .col-9 { grid-column: span 9; }
    }

    /* Mobile Bottom Tab Bar */
    nav.mobile-bottom {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
      background: rgba(255,255,255,0.96); backdrop-filter: blur(12px);
      border-top: 1px solid var(--border);
      padding-bottom: env(safe-area-inset-bottom);
      display: grid; grid-template-columns: repeat(4, 1fr); height: 64px;
    }
    @media (min-width: 768px) { nav.mobile-bottom { display: none; } }
    .m-tab {
      border: none; background: transparent; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      color: var(--muted); font-size: 11px; font-weight: 600;
    }
    .m-tab.active { color: var(--accent); }
    .m-tab-ico { font-size: 18px; line-height: 1; }

    /* Modals */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 100;
      background: rgba(15,23,42,0.58); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; padding: 14px;
    }
    .modal-backdrop.hidden { display: none; }
    .modal-box {
      width: 100%; max-width: 500px; max-height: 90vh; background: #FFF;
      border-radius: 18px; border: 1px solid var(--border); box-shadow: 0 24px 48px rgba(15,23,42,0.22);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .modal-box.wide { max-width: 1340px; height: 90vh; }
    .modal-head {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 16px 20px; border-bottom: 1px solid var(--border);
    }
    .modal-head.dark { background: #0F172A; color: #FFF; border-bottom: none; }
    .modal-close {
      width: 34px; height: 34px; border-radius: 9px; border: none;
      background: rgba(148,163,184,0.16); color: inherit; font-size: 16px; cursor: pointer;
    }
    .modal-body { padding: 18px 20px; overflow-y: auto; flex: 1; }
    .modal-foot {
      padding: 12px 20px; border-top: 1px solid var(--border); background: var(--surface-soft);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }

    /* Spreadsheet Table */
    .sheet-tabs { display: flex; gap: 8px; padding: 10px 20px 0; background: var(--surface-soft); border-bottom: 1px solid var(--border); }
    .sheet-tab {
      border: none; background: transparent; padding: 10px 16px; font-size: 13px; font-weight: 600;
      color: var(--muted); border-bottom: 2px solid transparent; cursor: pointer;
    }
    .sheet-tab.active { color: var(--accent-hover); border-bottom-color: var(--accent); background: #FFF; border-radius: 8px 8px 0 0; }
    .sheet-table-wrap { flex: 1; overflow: auto; }
    table.sheet-table { width: 100%; min-width: 960px; border-collapse: collapse; font-size: 12px; table-layout: fixed; }
    table.sheet-table th {
      position: sticky; top: 0; z-index: 5; background: #F1F5F9; color: #334155;
      text-align: left; padding: 9px 10px; border-bottom: 1px solid #CBD5E1; border-right: 1px solid #CBD5E1;
    }
    table.sheet-table td {
      padding: 7px 10px; border-bottom: 1px solid #E2E8F0; border-right: 1px solid #E2E8F0;
      vertical-align: middle; word-break: break-word; outline: none;
    }
    table.sheet-table td:focus { box-shadow: inset 0 0 0 2px var(--accent); background: #FFF; }
    table.sheet-table td.idx { text-align: center; background: #F8FAFC; color: var(--muted); font-family: var(--font-mono); }

    /* Toast */
    .toast {
      position: fixed; right: 16px; bottom: 80px; z-index: 160;
      background: #FFF; border: 1px solid var(--border); border-radius: 12px;
      padding: 12px 16px; box-shadow: 0 12px 28px rgba(15,23,42,0.14);
      font-size: 13px; font-weight: 600; color: var(--ink);
      display: flex; align-items: center; gap: 10px; max-width: min(420px, calc(100vw - 32px));
    }
    @media (min-width: 768px) { .toast { bottom: 24px; } }
    .toast.hidden { display: none; }

    /* Print Styles */
    @media print {
      @page { size: A4 portrait; margin: 0; }
      body { background: #FFF !important; padding: 0 !important; }
      .no-print, header.topbar, .control-deck, nav.mobile-bottom, .panel-card, .pager-bar, .modal-backdrop, .toast { display: none !important; }
      .container { max-width: 100% !important; padding: 0 !important; }
      .a4-page {
        width: 210mm !important; height: 297mm !important; max-width: none !important;
        border: none !important; border-radius: 0 !important; box-shadow: none !important;
        margin: 0 !important; padding: 12mm 11mm 10mm !important;
      }
      .a4-grid { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
      .sentence-card { break-inside: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <!-- Top Bar -->
  <header class="topbar no-print">
    <div class="container topbar-inner">
      <button type="button" class="brand-btn" onclick="app.resetHome()">
        <span class="brand-mark">En</span>
        <span class="brand-title">小學英文單字學習站</span>
      </button>

      <nav class="desktop-nav" aria-label="主要功能導覽">
        <button type="button" class="nav-link active" data-tab="overview" onclick="app.switchTab('overview')">生字總覽</button>
        <button type="button" class="nav-link" data-tab="worksheet" onclick="app.switchTab('worksheet')">單字練習卷</button>
        <button type="button" class="nav-link" data-tab="sentences" onclick="app.switchTab('sentences')">造句練習卷</button>
        <button type="button" class="nav-link" data-tab="custom" onclick="app.switchTab('custom')">自編生字庫 <span class="nav-count" id="navCustomCount"></span></button>
      </nav>

      <button type="button" class="btn-dark" onclick="app.openDataCenterProtected()">雲端題庫</button>
    </div>
  </header>

  <!-- Workspace Controls -->
  <section class="control-deck no-print">
    <div class="container">
      <div class="grade-row">
        <span class="grade-label">年級題庫</span>
        <div class="grade-scroll" id="gradeBar"></div>
      </div>

      <div class="toolbar-row">
        <div class="toolbar-group" style="flex:1; min-width:0;">
          <div class="search-wrap">
            <span class="search-icon">🔍</span>
            <input type="search" id="searchInput" class="search-input" placeholder="搜尋單字或中文..." oninput="app.setSearch(this.value)" />
          </div>

          <label class="switch-box">
            <input type="checkbox" id="showEnglishToggle" checked onchange="app.setShowEnglish(this.checked)" />
            <span class="switch-track"></span>
            <span>顯示英文</span>
          </label>

          <form class="jump-form" onsubmit="app.jumpToWord(event)">
            <span>跳至</span>
            <input type="number" id="jumpInput" class="jump-input" min="1" placeholder="#" />
            <button type="submit" class="btn btn-primary btn-sm" style="min-height:28px;">GO</button>
          </form>
        </div>

        <div class="toolbar-group">
          <button type="button" class="btn" id="btnFilterError" onclick="app.toggleFilter('error')">錯字 (<span id="errCount">0</span>)</button>
          <button type="button" class="btn" id="btnFilterHard" onclick="app.toggleFilter('hard')">難字 (<span id="hardCount">0</span>)</button>
          <button type="button" class="btn" id="btnClearMarkers" style="display:none;" onclick="app.clearMarkers()">清空標記</button>
          <button type="button" class="btn" onclick="app.openSettings()">字體大小</button>
          <button type="button" class="btn" onclick="app.fetchFromCloud(false)" title="立即從 Google 試算表同步最新題庫">🔄 同步雲端</button>
          <div class="viewport-seg" title="預覽版面寬度">
            <button type="button" class="vp-btn" data-vp="mobile" onclick="app.setViewport('mobile')">手機</button>
            <button type="button" class="vp-btn" data-vp="tablet" onclick="app.setViewport('tablet')">平板</button>
            <button type="button" class="vp-btn active" data-vp="auto" onclick="app.setViewport('auto')">電腦</button>
          </div>
          <button type="button" class="btn" id="btnFullscreen" onclick="app.toggleFullscreen()">全螢幕</button>
        </div>
      </div>
    </div>
  </section>

  <!-- Main Workspace -->
  <main class="container workspace" id="mainWorkspace"></main>

  <!-- Mobile Bottom Navigation -->
  <nav class="mobile-bottom no-print" aria-label="行動版功能切換">
    <button type="button" class="m-tab active" data-tab="overview" onclick="app.switchTab('overview')"><span class="m-tab-ico">📖</span><span>總覽</span></button>
    <button type="button" class="m-tab" data-tab="worksheet" onclick="app.switchTab('worksheet')"><span class="m-tab-ico">📝</span><span>單字卷</span></button>
    <button type="button" class="m-tab" data-tab="sentences" onclick="app.switchTab('sentences')"><span class="m-tab-ico">✍️</span><span>造句卷</span></button>
    <button type="button" class="m-tab" data-tab="custom" onclick="app.switchTab('custom')"><span class="m-tab-ico">✨</span><span>自編</span></button>
  </nav>

  <!-- Font Settings Modal -->
  <div id="settingsModal" class="modal-backdrop hidden" onclick="if(event.target===this) app.closeSettings()">
    <div class="modal-box">
      <div class="modal-head">
        <div>
          <h3 style="font-size:16px;font-weight:700;">字體大小設定</h3>
          <p style="font-size:12px;color:#64748B;">即時調整單字與例句字級，自動依螢幕寬度縮放</p>
        </div>
        <button type="button" class="modal-close" onclick="app.closeSettings()">✕</button>
      </div>
      <div class="modal-body" id="settingsModalBody"></div>
      <div class="modal-foot">
        <button type="button" class="btn" onclick="app.resetFonts()">恢復標準字體</button>
        <button type="button" class="btn btn-primary" onclick="app.closeSettings()">完成</button>
      </div>
    </div>
  </div>

  <!-- Cloud Data Center Modal -->
  <div id="dataCenterModal" class="modal-backdrop hidden" onclick="if(event.target===this) app.closeDataCenter()">
    <div class="modal-box wide">
      <div class="modal-head dark">
        <div>
          <h3 style="font-size:16px;font-weight:700;">雲端題庫與下載中心</h3>
          <p style="font-size:12px;color:#94A3B8;">支援 Google 試算表雙向同步、線上編輯表格、CSV 匯入與離線 HTML 打包</p>
        </div>
        <button type="button" class="modal-close" onclick="app.closeDataCenter()">✕</button>
      </div>
      <div class="sheet-tabs">
        <button type="button" class="sheet-tab active" id="dcTabSheet" onclick="app.switchDcTab('sheet')">題庫列表一覽</button>
        <button type="button" class="sheet-tab" id="dcTabSync" onclick="app.switchDcTab('sync')">雲端下載與同步設定</button>
      </div>
      <div id="dcBody" style="display:flex;flex-direction:column;flex:1;overflow:hidden;"></div>
      <div class="modal-foot">
        <span style="font-size:12px;color:#64748B;">本機已啟用自動快取儲存機制</span>
        <button type="button" class="btn" onclick="app.closeDataCenter()">關閉視窗</button>
      </div>
    </div>
  </div>

  <!-- Reusable Dialog Modal (Password / Confirm / Paste) -->
  <div id="dialogModal" class="modal-backdrop hidden" onclick="if(event.target===this) app.closeDialog()">
    <div class="modal-box" style="max-width:440px;">
      <div class="modal-head">
        <h3 id="dialogTitle" style="font-size:16px;font-weight:700;"></h3>
        <button type="button" class="modal-close" onclick="app.closeDialog()">✕</button>
      </div>
      <form onsubmit="app.submitDialog(event)" style="padding:18px 20px; display:flex; flex-direction:column; gap:14px;">
        <p id="dialogDesc" style="font-size:13px;color:#475569;white-space:pre-line;"></p>
        <input id="dialogPassword" type="password" style="display:none;min-height:42px;padding:8px 12px;border-radius:10px;border:1px solid #CBD5E1;font-size:14px;outline:none;" placeholder="請輸入密碼" />
        <textarea id="dialogTextarea" rows="6" style="display:none;padding:10px 12px;border-radius:10px;border:1px solid #CBD5E1;font-family:var(--font-mono);font-size:12px;outline:none;resize:vertical;" placeholder="請貼上從試算表複製的 A~I 欄位內容..."></textarea>
        <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:4px;">
          <button type="button" class="btn" onclick="app.closeDialog()">取消</button>
          <button type="submit" id="dialogSubmitBtn" class="btn btn-primary">確認</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast -->
  <div id="toastBox" class="toast hidden" role="status" aria-live="polite">
    <span id="toastText"></span>
    <button type="button" style="border:none;background:none;color:#94A3B8;cursor:pointer;font-size:14px;" onclick="app.hideToast()">✕</button>
  </div>

  <script>
    /* EMBEDDED_VOCAB_DATA_START */
    const EMBEDDED_VOCAB_DATA = ${safeWordsJson};
    /* EMBEDDED_VOCAB_DATA_END */

    const DEFAULT_GAS_URL = ${safeGasUrl};
    const GRADE_OPTIONS = [
      ['all','all','全部'],
      ['G1','S1','一上'],['G1','S2','一下'],
      ['G2','S1','二上'],['G2','S2','二下'],
      ['G3','S1','三上'],['G3','S2','三下'],
      ['G4','S1','四上'],['G4','S2','四下'],
      ['G5','S1','五上'],['G5','S2','五下'],
      ['G6','S1','六上'],['G6','S2','六下'],
      ['G7','S1','Movers'],
      ['Cambridge1','all','劍橋一'],['Cambridge2','all','劍橋二'],
      ['custom','all','自編生字']
    ];
    const DEFAULT_FONTS = { enWord: 42, zhWord: 24, sentenceEn: 20, sentenceZh: 16 };

    function escHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function readStr(key, fallback) {
      try { const v = localStorage.getItem(key); return v != null && v !== '' ? v : fallback; }
      catch { return fallback; }
    }

    function writeStr(key, val) {
      try { localStorage.setItem(key, String(val)); } catch {}
    }

    function readJson(key, fallback) {
      try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
      catch { return fallback; }
    }

    function buildPdfFromJpegPages(pages) {
      const encoder = new TextEncoder();
      const chunks = [];
      const offsets = [];
      let cursor = 0;
      const pushStr = s => { const b = encoder.encode(s); chunks.push(b); cursor += b.length; };
      const pushBytes = b => { chunks.push(b); cursor += b.length; };
      const startObj = n => { offsets[n] = cursor; pushStr(n + ' 0 obj\\n'); };

      pushStr('%PDF-1.4\\n%\\xE2\\xE3\\xCF\\xD3\\n');
      const pageObjs = pages.map((_, i) => 3 + i * 3);
      startObj(1);
      pushStr('<< /Type /Catalog /Pages 2 0 R >>\\nendobj\\n');
      startObj(2);
      pushStr('<< /Type /Pages /Kids [' + pageObjs.map(n => n + ' 0 R').join(' ') + '] /Count ' + pages.length + ' >>\\nendobj\\n');

      pages.forEach((page, i) => {
        const pObj = 3 + i * 3, cObj = pObj + 1, iObj = pObj + 2;
        startObj(pObj);
        pushStr('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ' + iObj + ' 0 R >> >> /Contents ' + cObj + ' 0 R >>\\nendobj\\n');
        const cmd = 'q\\n595.28 0 0 841.89 0 0 cm\\n/Im0 Do\\nQ\\n';
        startObj(cObj);
        pushStr('<< /Length ' + cmd.length + ' >>\\nstream\\n' + cmd + 'endstream\\nendobj\\n');
        startObj(iObj);
        pushStr('<< /Type /XObject /Subtype /Image /Width ' + page.width + ' /Height ' + page.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + page.jpegBytes.length + ' >>\\nstream\\n');
        pushBytes(page.jpegBytes);
        pushStr('\\nendstream\\nendobj\\n');
      });

      const xrefOffset = cursor;
      const totalObjs = 3 + pages.length * 3;
      pushStr('xref\\n0 ' + totalObjs + '\\n0000000000 65535 f \\n');
      for (let i = 1; i < totalObjs; i++) {
        pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \\n');
      }
      pushStr('trailer\\n<< /Size ' + totalObjs + ' /Root 1 0 R >>\\nstartxref\\n' + xrefOffset + '\\n%%EOF');
      return new Blob(chunks, { type: 'application/pdf' });
    }

    function dataUrlToBytes(url) {
      const bin = atob((url.split(',')[1] || ''));
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return arr;
    }

    function fitCanvasText(ctx, text, maxW) {
      const s = String(text || '');
      if (ctx.measureText(s).width <= maxW) return s;
      let t = s;
      while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
      return t + '…';
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    const app = {
      cloudWords: [],
      customWords: [],
      errorIds: new Set(),
      hardIds: new Set(),
      tab: 'overview',
      grade: 'all',
      term: 'all',
      search: '',
      showEnglish: true,
      filterError: false,
      filterHard: false,
      page: 0,
      speechRate: 0.8,
      sheetBlank: true,
      sheetStart: 1,
      sheetEnd: 60,
      sentShowAns: false,
      sentStart: 1,
      sentEnd: 30,
      dcTab: 'sheet',
      dcGrade: 'ALL',
      dcSearch: '',
      gasUrl: readStr('en_gas_api_url', DEFAULT_GAS_URL),
      syncStatus: '已載入內建單字庫，正在檢查雲端最新題庫...',
      syncTime: readStr('en_last_sync_time', '') ? '最後同步時間：' + readStr('en_last_sync_time', '') : '支援離線閱讀與 Google 試算表即時同步',
      fonts: Object.assign({}, DEFAULT_FONTS, readJson('en_font_settings', {})),
      dialogCallback: null,
      dialogMode: 'confirm',
      toastTimer: null,
      touchStartX: null,

      init() {
        const embedded = Array.isArray(EMBEDDED_VOCAB_DATA) ? EMBEDDED_VOCAB_DATA : [];
        const cached = readJson('en_cloud_vocab_cache', null);
        // Always prefer EMBEDDED_VOCAB_DATA if it has full words; use cache only if larger or embedded empty
        if (embedded.length > 0 && (!Array.isArray(cached) || embedded.length >= cached.length)) {
          this.cloudWords = embedded.slice();
          writeStr('en_cloud_vocab_cache', JSON.stringify(this.cloudWords));
        } else if (Array.isArray(cached) && cached.length > 0) {
          this.cloudWords = cached;
        } else {
          this.cloudWords = embedded.slice();
        }
        if (!this.gasUrl || !this.gasUrl.includes('/exec')) {
          this.gasUrl = DEFAULT_GAS_URL;
        }
        this.customWords = readJson('en_custom_words', []);
        this.errorIds = new Set(readJson('en_error_words', []).map(String));
        this.hardIds = new Set(readJson('en_hard_words', []).map(String));

        this.applyFonts();
        this.bindGlobalEvents();
        this.render();
        this.fetchFromCloud(true);
      },

      saveAll() {
        writeStr('en_cloud_vocab_cache', JSON.stringify(this.cloudWords));
        writeStr('en_custom_words', JSON.stringify(this.customWords));
        writeStr('en_error_words', JSON.stringify([...this.errorIds]));
        writeStr('en_hard_words', JSON.stringify([...this.hardIds]));
        writeStr('en_font_settings', JSON.stringify(this.fonts));
      },

      allWords() {
        return this.cloudWords.concat(
          this.customWords.map(w => Object.assign({}, w, { grade: 'custom', term: 'all', category: '自編字庫' }))
        );
      },

      filteredWords() {
        let list = this.allWords();
        if (this.grade !== 'all' && this.grade !== 'custom') {
          list = list.filter(w => String(w.grade) === this.grade);
        } else if (this.grade === 'custom') {
          list = list.filter(w => w.grade === 'custom');
        }
        if (this.term !== 'all' && this.grade !== 'custom' && !this.grade.includes('Cambridge')) {
          list = list.filter(w => w.term === this.term || w.term === 'all');
        }
        if (this.filterError) list = list.filter(w => this.errorIds.has(String(w.id)));
        if (this.filterHard) list = list.filter(w => this.hardIds.has(String(w.id)));
        if (this.search.trim()) {
          const q = this.search.trim().toLowerCase();
          list = list.filter(w =>
            (w.en || '').toLowerCase().includes(q) ||
            (w.zh || '').includes(q) ||
            (w.sentence || '').toLowerCase().includes(q)
          );
        }
        return list;
      },

      notify(msg) {
        const box = document.getElementById('toastBox');
        const txt = document.getElementById('toastText');
        if (!box || !txt) return;
        txt.textContent = msg;
        box.classList.remove('hidden');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => box.classList.add('hidden'), 3400);
      },
      hideToast() { document.getElementById('toastBox')?.classList.add('hidden'); },

      speak(text) {
        if (!text || !('speechSynthesis' in window)) return;
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'en-US';
          u.rate = this.speechRate || 0.8;
          window.speechSynthesis.speak(u);
        } catch {}
      },

      resetHome() { this.grade = 'all'; this.term = 'all'; this.page = 0; this.tab = 'overview'; this.render(); },
      switchTab(t) { this.tab = t; this.render(); },
      setGradeTerm(g, t) { this.grade = g; this.term = t; this.page = 0; if (g === 'custom') this.tab = 'custom'; this.render(); },
      setSearch(v) { this.search = v; this.page = 0; this.render(); },
      setShowEnglish(c) { this.showEnglish = c; this.render(); },
      toggleFilter(kind) {
        if (kind === 'error') this.filterError = !this.filterError;
        if (kind === 'hard') this.filterHard = !this.filterHard;
        this.page = 0;
        this.render();
      },
      toggleError(id) {
        const k = String(id);
        if (this.errorIds.has(k)) this.errorIds.delete(k); else this.errorIds.add(k);
        this.saveAll(); this.render();
      },
      toggleHard(id) {
        const k = String(id);
        if (this.hardIds.has(k)) this.hardIds.delete(k); else this.hardIds.add(k);
        this.saveAll(); this.render();
      },
      clearMarkers() {
        this.errorIds.clear(); this.hardIds.clear(); this.filterError = false; this.filterHard = false;
        this.saveAll(); this.render(); this.notify('已清空錯字與難字標記');
      },
      setViewport(vp) {
        document.body.dataset.vp = vp;
        const max = vp === 'mobile' ? '440px' : vp === 'tablet' ? '920px' : '1320px';
        document.documentElement.style.setProperty('--container-max', max);
        document.querySelectorAll('.vp-btn').forEach(b => b.classList.toggle('active', b.dataset.vp === vp));
      },
      toggleFullscreen() {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      },
      changePage(delta) {
        const total = Math.max(1, Math.ceil(this.filteredWords().length / 4));
        const next = Math.min(Math.max(0, this.page + delta), total - 1);
        if (next !== this.page) { this.page = next; this.renderMain(); }
      },
      jumpToWord(e) {
        e.preventDefault();
        const num = parseInt(document.getElementById('jumpInput').value, 10);
        const list = this.filteredWords();
        if (isNaN(num) || num < 1) return;
        if (num > list.length) { this.notify('請輸入 1 ~ ' + list.length + ' 之間的編號'); return; }
        this.tab = 'overview';
        this.page = Math.floor((num - 1) / 4);
        this.render();
        setTimeout(() => {
          const el = document.getElementById('word-card-' + num);
          if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('jump-highlight'); }
        }, 50);
      },

      maskSentence(sentence, word) {
        if (!sentence) return '<span style="color:#94A3B8;font-size:13px;">尚未設定例句</span>';
        const safeSent = escHtml(sentence);
        if (!word) return safeSent;
        const escaped = word.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
        const cls = this.showEnglish ? 'token-mask' : 'token-mask hidden';
        return safeSent.replace(new RegExp('(\\\\b' + escaped + '\\\\b|' + escaped + ')', 'gi'),
          '<span class="' + cls + '" onclick="this.classList.toggle(\\'hidden\\')">$1</span>');
      },

      render() {
        const all = this.allWords();
        document.querySelectorAll('[data-tab]').forEach(el => el.classList.toggle('active', el.dataset.tab === this.tab));
        const navCust = document.getElementById('navCustomCount');
        if (navCust) navCust.textContent = this.customWords.length ? '(' + this.customWords.length + ')' : '';

        document.getElementById('errCount').textContent = this.errorIds.size;
        document.getElementById('hardCount').textContent = this.hardIds.size;
        document.getElementById('btnFilterError').classList.toggle('btn-error-on', this.filterError);
        document.getElementById('btnFilterHard').classList.toggle('btn-hard-on', this.filterHard);
        document.getElementById('btnClearMarkers').style.display = (this.errorIds.size || this.hardIds.size) ? 'inline-flex' : 'none';

        document.getElementById('gradeBar').innerHTML = GRADE_OPTIONS.map(([g, t, label]) => {
          const active = this.grade === g && this.term === t;
          const cnt = g === 'all' ? '<span class="cnt">(' + all.length + ')</span>' : '';
          return '<button type="button" class="grade-btn ' + (active ? 'active' : '') + '" onclick="app.setGradeTerm(\\'' + g + '\\',\\'' + t + '\\')">' + label + cnt + '</button>';
        }).join('');

        this.renderMain();
      },

      renderMain() {
        const main = document.getElementById('mainWorkspace');
        const words = this.filteredWords();
        if (this.tab === 'overview') this.renderOverview(main, words);
        else if (this.tab === 'worksheet') this.renderWorksheet(main, words);
        else if (this.tab === 'sentences') this.renderSentences(main, words);
        else this.renderCustom(main);
      },

      renderOverview(main, words) {
        if (words.length === 0) {
          main.innerHTML = '<div class="panel-card" style="justify-content:center;flex-direction:column;text-align:center;padding:48px 20px;"><p style="font-size:15px;font-weight:700;">目前沒有符合條件的單字</p><p style="font-size:13px;color:#64748B;">請調整年級篩選或搜尋條件，或開啟雲端題庫中心匯入資料。</p></div>';
          return;
        }
        const totalPages = Math.max(1, Math.ceil(words.length / 4));
        this.page = Math.min(Math.max(0, this.page), totalPages - 1);
        const start = this.page * 4;
        const slice = words.slice(start, start + 4);
        const first = start + 1;
        const last = Math.min(start + 4, words.length);

        const cardsHtml = slice.map((w, i) => {
          const num = start + i + 1;
          const isErr = this.errorIds.has(String(w.id));
          const isHard = this.hardIds.has(String(w.id));
          const enEsc = escHtml(w.en);
          const sentAttr = JSON.stringify(w.sentence || '').replace(/"/g, '&quot;');
          const enAttr = JSON.stringify(w.en || '').replace(/"/g, '&quot;');
          return \`
            <article class="word-card \${isErr ? 'is-error' : ''} \${isHard ? 'is-hard' : ''}" id="word-card-\${num}">
              <div class="card-head">
                <div class="card-meta">
                  <span class="card-num">#\${String(num).padStart(2,'0')}</span>
                  \${w.category ? '<span>·</span><span>' + escHtml(w.category) + '</span>' : ''}
                  \${w.pos ? '<span>·</span><span class="card-pos">' + escHtml(w.pos) + '</span>' : ''}
                </div>
                <div class="card-actions">
                  \${w.sentence ? '<button type="button" class="chip-action speak" onclick="app.speak(' + sentAttr + ')">🔊 聽例句</button>' : ''}
                  <button type="button" class="chip-action \${isErr ? 'err-on' : ''}" onclick="app.toggleError('\${escHtml(w.id)}')">⚠ 錯字</button>
                  <button type="button" class="chip-action \${isHard ? 'hard-on' : ''}" onclick="app.toggleHard('\${escHtml(w.id)}')">☆ 難字</button>
                </div>
              </div>
              <div class="card-word-row">
                <div class="word-en-group">
                  <button type="button" class="word-en \${this.showEnglish ? '' : 'masked'}" onclick="if(this.classList.contains('masked')){this.classList.remove('masked');}else if(!app.showEnglish){this.classList.add('masked');}else{app.speak(\${enAttr});}">\${enEsc}</button>
                  <button type="button" class="speak-icon-btn" onclick="app.speak(\${enAttr})" aria-label="朗讀單字">🔊</button>
                </div>
                <div class="word-zh">\${escHtml(w.zh)}</div>
              </div>
              <div class="sentence-box">
                <div class="sentence-en">\${this.maskSentence(w.sentence, w.en)}</div>
                \${w.sentenceZh ? '<div class="sentence-zh">' + escHtml(w.sentenceZh) + '</div>' : ''}
              </div>
            </article>
          \`;
        }).join('');

        main.innerHTML = \`
          <div class="stage-row" id="touchStage">
            <button type="button" class="side-arrow" onclick="app.changePage(-1)" \${this.page === 0 ? 'disabled' : ''} aria-label="上一頁">‹</button>
            <div class="cards-grid">\${cardsHtml}</div>
            <button type="button" class="side-arrow" onclick="app.changePage(1)" \${this.page >= totalPages - 1 ? 'disabled' : ''} aria-label="下一頁">›</button>
          </div>
          <div class="pager-bar">
            <div class="pager-side">
              <button type="button" class="btn" onclick="app.changePage(-1)" \${this.page === 0 ? 'disabled' : ''}>‹ 上一頁</button>
              <span class="kbd-hint">可用 <kbd class="kbd-key">←</kbd> 方向鍵換頁</span>
            </div>
            <div class="pager-status">
              <strong>第 \${this.page + 1} / \${totalPages} 頁</strong> · 顯示第 \${first}–\${last} / 共 \${words.length} 字
            </div>
            <div class="pager-side">
              <span class="kbd-hint">可用 <kbd class="kbd-key">→</kbd> 方向鍵換頁</span>
              <button type="button" class="btn" onclick="app.changePage(1)" \${this.page >= totalPages - 1 ? 'disabled' : ''}>下一頁 ›</button>
            </div>
          </div>
        \`;

        const stage = document.getElementById('touchStage');
        if (stage) {
          stage.ontouchstart = e => { this.touchStartX = e.touches[0].clientX; };
          stage.ontouchend = e => {
            if (this.touchStartX == null) return;
            const diff = e.changedTouches[0].clientX - this.touchStartX;
            this.touchStartX = null;
            if (Math.abs(diff) > 65) this.changePage(diff < 0 ? 1 : -1);
          };
        }
      },

      renderWorksheet(main, words) {
        const sIdx = Math.max(0, (this.sheetStart || 1) - 1);
        const eIdx = Math.min(words.length, this.sheetEnd || words.length);
        const target = words.slice(sIdx, eIdx);
        const pageSize = 60;
        const totalPages = Math.max(1, Math.ceil(target.length / pageSize));

        let pagesHtml = '';
        for (let p = 0; p < totalPages; p++) {
          const slice = target.slice(p * pageSize, (p + 1) * pageSize);
          const cells = slice.map((w, i) => {
            const no = sIdx + p * pageSize + i + 1;
            return \`
              <div class="a4-cell">
                <div class="a4-cell-top">
                  <span class="a4-cell-no">#\${String(no).padStart(2,'0')}</span>
                  <span style="overflow:hidden;text-overflow:ellipsis;">\${escHtml(w.zh)}</span>
                  <span class="a4-cell-pos">\${escHtml(w.pos || '')}</span>
                </div>
                <div class="a4-cell-bot">
                  \${this.sheetBlank ? '<div class="a4-blank"></div>' : '<span class="a4-ans">' + escHtml(w.en) + '</span>'}
                </div>
              </div>
            \`;
          }).join('');
          pagesHtml += \`
            <div class="a4-page">
              <div>
                <div class="a4-head">
                  <span>班級：_____年_____班</span><span>座號：_____</span><span>姓名：_____________</span><span>得分：_____</span><span>第 \${p + 1} / \${totalPages} 頁</span>
                </div>
                <div class="a4-grid">\${cells}</div>
              </div>
              <div class="a4-foot"><span>小學英文單字學習站 · 單字練習卷</span><span>A4 標準四欄練習格式</span></div>
            </div>
          \`;
        }

        main.innerHTML = \`
          <div class="panel-card no-print">
            <div>
              <div class="panel-title">單字練習卷 · A4 四欄排版</div>
              <div class="panel-sub">每頁自動編排 60 個單字，可切換填空測驗或中英對照。</div>
            </div>
            <div class="toolbar-group">
              <button type="button" class="btn" onclick="app.sheetBlank=!app.sheetBlank;app.renderMain();">\${this.sheetBlank ? '填空測驗（英文留白）' : '中英對照（顯示解答）'}</button>
              <form class="jump-form" onsubmit="event.preventDefault();app.sheetStart=parseInt(document.getElementById('wsS').value,10)||1;app.sheetEnd=parseInt(document.getElementById('wsE').value,10)||60;app.renderMain();">
                <span>範圍</span>
                <input id="wsS" type="number" class="jump-input" value="\${this.sheetStart}" min="1" />
                <span>–</span>
                <input id="wsE" type="number" class="jump-input" value="\${this.sheetEnd}" min="1" />
                <button type="submit" class="btn btn-sm">套用</button>
              </form>
              <button type="button" class="btn btn-primary" onclick="app.exportWorksheetPdf()">⬇ 下載 PDF</button>
              <button type="button" class="btn" onclick="window.print()">🖨️ 直接列印</button>
            </div>
          </div>
          \${target.length ? pagesHtml : '<div class="panel-card">所選範圍內無單字資料</div>'}
        \`;
      },

      exportWorksheetPdf() {
        const words = this.filteredWords();
        const sIdx = Math.max(0, (this.sheetStart || 1) - 1);
        const eIdx = Math.min(words.length, this.sheetEnd || words.length);
        const target = words.slice(sIdx, eIdx);
        if (!target.length) { this.notify('所選範圍內沒有單字'); return; }
        const W = 1654, H = 2339, padX = 88, padTop = 94, padBot = 76, pageSize = 60;
        const totalPages = Math.max(1, Math.ceil(target.length / pageSize));
        const pages = [];
        const fSans = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
        const fEn = '"Outfit","Plus Jakarta Sans","Noto Sans TC",sans-serif';
        const fMono = '"IBM Plex Mono",monospace';
        for (let p = 0; p < totalPages; p++) {
          const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A'; ctx.font = '700 26px ' + fSans;
          ctx.fillText('班級：______年______班', padX, padTop);
          ctx.fillText('座號：______', padX + 410, padTop);
          ctx.fillText('姓名：______________', padX + 670, padTop);
          ctx.fillText('得分：______', padX + 1040, padTop);
          ctx.textAlign = 'right'; ctx.font = '600 24px ' + fMono;
          ctx.fillText('第 ' + (p + 1) + ' / ' + totalPages + ' 頁', W - padX, padTop);
          ctx.textAlign = 'left';
          ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(padX, padTop + 20); ctx.lineTo(W - padX, padTop + 20); ctx.stroke();

          const slice = target.slice(p * pageSize, (p + 1) * pageSize);
          const cols = 4, rows = 15, gapX = 24, gapY = 16, gridTop = padTop + 46, gridBot = H - padBot - 46;
          const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
          const cardH = Math.min(118, (gridBot - gridTop - gapY * (rows - 1)) / rows);
          slice.forEach((w, idx) => {
            const c = idx % cols, r = Math.floor(idx / cols);
            const x = padX + c * (cardW + gapX), y = gridTop + r * (cardH + gapY), halfH = cardH / 2;
            const no = sIdx + p * pageSize + idx + 1;
            ctx.save(); drawRoundRect(ctx, x, y, cardW, cardH, 10); ctx.clip();
            ctx.fillStyle = '#F8FAFC'; ctx.fillRect(x, y, cardW, halfH);
            ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y + halfH, cardW, halfH);
            ctx.restore();
            ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.8; drawRoundRect(ctx, x, y, cardW, cardH, 10); ctx.stroke();
            ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + halfH); ctx.lineTo(x + cardW, y + halfH); ctx.stroke();
            ctx.textBaseline = 'middle';
            const topY = y + halfH / 2 + 1;
            ctx.font = '700 20px ' + fMono; ctx.fillStyle = '#0369A1';
            const noTxt = '#' + String(no).padStart(2, '0');
            ctx.fillText(noTxt, x + 12, topY);
            const noW = ctx.measureText(noTxt).width;
            let posW = 0;
            if (w.pos) {
              ctx.font = '600 18px ' + fMono; ctx.fillStyle = '#64748B'; ctx.textAlign = 'right';
              ctx.fillText(w.pos, x + cardW - 12, topY);
              posW = ctx.measureText(w.pos).width + 10; ctx.textAlign = 'left';
            }
            ctx.font = '600 23px ' + fSans; ctx.fillStyle = '#1E293B';
            ctx.fillText(fitCanvasText(ctx, w.zh || '', cardW - noW - posW - 30), x + 12 + noW + 8, topY);
            if (this.sheetBlank) {
              ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(x + 14, y + cardH - 16); ctx.lineTo(x + cardW - 14, y + cardH - 16); ctx.stroke();
            } else {
              ctx.font = '700 25px ' + fEn; ctx.fillStyle = '#0F172A';
              ctx.fillText(fitCanvasText(ctx, w.en || '', cardW - 26), x + 14, y + halfH + halfH / 2 + 1);
            }
          });
          ctx.textBaseline = 'alphabetic'; ctx.font = '500 20px ' + fSans; ctx.fillStyle = '#64748B';
          ctx.fillText('小學英文單字學習站 · 單字練習卷', padX, H - padBot);
          pages.push({ width: W, height: H, jpegBytes: dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92)) });
        }
        const blob = buildPdfFromJpegPages(pages);
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = '小學英文單字練習卷_' + (this.sheetBlank ? '填空卷' : '解答卷') + '.pdf';
        a.click(); URL.revokeObjectURL(a.href);
        this.notify('已下載 A4 單字練習卷 PDF（共 ' + totalPages + ' 頁）');
      },

      renderSentences(main, words) {
        const sIdx = Math.max(0, (this.sentStart || 1) - 1);
        const eIdx = Math.min(words.length, this.sentEnd || words.length);
        const target = words.slice(sIdx, eIdx);

        const itemsHtml = target.map((w, i) => {
          const no = sIdx + i + 1;
          const sentAttr = JSON.stringify(w.sentence || '').replace(/"/g, '&quot;');
          return \`
            <div class="sentence-card">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div style="font-size:14px;">
                  <strong style="color:var(--accent-hover);font-family:var(--font-mono);">第 \${no} 題</strong> ·
                  <strong>\${escHtml(w.zh)}</strong> <span style="color:#64748B;">(\${escHtml(w.pos || 'n.')})</span> ·
                  關鍵字：<strong style="font-family:var(--font-display);">\${escHtml(w.en)}</strong>
                </div>
                \${w.sentence ? '<button type="button" class="chip-action speak no-print" onclick="app.speak(' + sentAttr + ')">🔊 播放參考例句</button>' : ''}
              </div>
              <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:10px 12px;font-size:14px;">
                <span style="color:#64748B;margin-right:6px;">中文提示</span>\${escHtml(w.sentenceZh || '（無中文提示）')}
              </div>
              \${this.sentShowAns && w.sentence ? '<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;padding:10px 12px;font-size:14px;color:#065F46;font-weight:600;">英文解答：' + escHtml(w.sentence) + '</div>' : ''}
              <div class="writing-line"></div>
            </div>
          \`;
        }).join('');

        main.innerHTML = \`
          <div class="panel-card no-print">
            <div>
              <div class="panel-title">造句仿寫練習卷</div>
              <div class="panel-sub">看中文提示與關鍵單字仿寫英文例句，可切換語速與參考解答。</div>
            </div>
            <div class="toolbar-group">
              <div style="display:inline-flex;align-items:center;gap:4px;background:#F1F5F9;padding:4px;border-radius:10px;border:1px solid #E2E8F0;">
                <span style="font-size:12px;font-weight:600;color:#64748B;padding:0 6px;">語速</span>
                \${[1.0, 0.8, 0.5].map(r => '<button type="button" class="btn btn-sm ' + (this.speechRate === r ? 'btn-primary' : '') + '" style="min-height:28px;" onclick="app.speechRate=' + r + ';app.renderMain();">' + r.toFixed(1) + 'x</button>').join('')}
              </div>
              <button type="button" class="btn" onclick="app.sentShowAns=!app.sentShowAns;app.renderMain();">\${this.sentShowAns ? '中英對照（顯示解答）' : '中文填空（隱藏解答）'}</button>
              <form class="jump-form" onsubmit="event.preventDefault();app.sentStart=parseInt(document.getElementById('snS').value,10)||1;app.sentEnd=parseInt(document.getElementById('snE').value,10)||30;app.renderMain();">
                <span>範圍</span>
                <input id="snS" type="number" class="jump-input" value="\${this.sentStart}" min="1" />
                <span>–</span>
                <input id="snE" type="number" class="jump-input" value="\${this.sentEnd}" min="1" />
                <button type="submit" class="btn btn-sm">套用</button>
              </form>
              <button type="button" class="btn btn-primary" onclick="app.exportSentencePdf()">⬇ 下載 PDF</button>
              <button type="button" class="btn" onclick="window.print()">🖨️ 直接列印</button>
            </div>
          </div>
          \${target.length ? itemsHtml : '<div class="panel-card">目前範圍內沒有造句練習題目</div>'}
        \`;
      },

      exportSentencePdf() {
        const words = this.filteredWords();
        const sIdx = Math.max(0, (this.sentStart || 1) - 1);
        const eIdx = Math.min(words.length, this.sentEnd || words.length);
        const target = words.slice(sIdx, eIdx);
        if (!target.length) { this.notify('目前範圍內沒有造句題目'); return; }
        const W = 1654, H = 2339, padX = 92, padTop = 94, padBot = 76;
        const perPage = this.sentShowAns ? 6 : 7;
        const totalPages = Math.max(1, Math.ceil(target.length / perPage));
        const pages = [];
        const fSans = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
        const fEn = '"Outfit","Plus Jakarta Sans","Noto Sans TC",sans-serif';
        for (let p = 0; p < totalPages; p++) {
          const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#0F172A'; ctx.font = '700 28px ' + fSans;
          ctx.fillText('小學英文造句仿寫練習卷', padX, padTop);
          ctx.textAlign = 'right'; ctx.font = '600 23px ' + fSans;
          ctx.fillText('班級：____年____班 · 座號：____ · 姓名：__________   第 ' + (p + 1) + '/' + totalPages + ' 頁', W - padX, padTop);
          ctx.textAlign = 'left';
          ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(padX, padTop + 20); ctx.lineTo(W - padX, padTop + 20); ctx.stroke();

          const slice = target.slice(p * perPage, (p + 1) * perPage);
          const listTop = padTop + 48, listBot = H - padBot - 44, gapY = 22, cardW = W - padX * 2;
          const cardH = Math.min(this.sentShowAns ? 318 : 272, (listBot - listTop - gapY * (perPage - 1)) / perPage);
          slice.forEach((w, idx) => {
            const y = listTop + idx * (cardH + gapY);
            const no = sIdx + p * perPage + idx + 1;
            ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
            drawRoundRect(ctx, padX, y, cardW, cardH, 16); ctx.fill(); ctx.stroke();
            ctx.textBaseline = 'alphabetic'; ctx.font = '700 26px ' + fSans; ctx.fillStyle = '#0369A1';
            const qTxt = '第 ' + no + ' 題'; ctx.fillText(qTxt, padX + 28, y + 46);
            ctx.fillStyle = '#0F172A';
            ctx.fillText(' · ' + (w.zh || '') + ' (' + (w.pos || 'n.') + ') · 關鍵字：' + (w.en || ''), padX + 28 + ctx.measureText(qTxt).width, y + 46);
            const hintY = y + 66, hintH = 62;
            ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.5;
            drawRoundRect(ctx, padX + 28, hintY, cardW - 56, hintH, 10); ctx.fill(); ctx.stroke();
            ctx.font = '500 24px ' + fSans; ctx.fillStyle = '#334155'; ctx.textBaseline = 'middle';
            ctx.fillText(fitCanvasText(ctx, '中文提示：' + (w.sentenceZh || '（無中文提示）'), cardW - 92), padX + 46, hintY + hintH / 2 + 1);
            if (this.sentShowAns && w.sentence) {
              const ansY = hintY + hintH + 14, ansH = 62;
              ctx.fillStyle = '#ECFDF5'; ctx.strokeStyle = '#A7F3D0'; ctx.lineWidth = 1.5;
              drawRoundRect(ctx, padX + 28, ansY, cardW - 56, ansH, 10); ctx.fill(); ctx.stroke();
              ctx.font = '600 23px ' + fEn; ctx.fillStyle = '#065F46';
              ctx.fillText(fitCanvasText(ctx, '英文解答：' + w.sentence, cardW - 92), padX + 46, ansY + ansH / 2 + 1);
            }
            ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.moveTo(padX + 28, y + cardH - 32); ctx.lineTo(padX + cardW - 28, y + cardH - 32); ctx.stroke();
            ctx.setLineDash([]);
          });
          ctx.textBaseline = 'alphabetic'; ctx.font = '500 20px ' + fSans; ctx.fillStyle = '#64748B';
          ctx.fillText('小學英文單字學習站 · 造句仿寫練習卷', padX, H - padBot);
          pages.push({ width: W, height: H, jpegBytes: dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92)) });
        }
        const blob = buildPdfFromJpegPages(pages);
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = '小學英文造句練習卷_' + (this.sentShowAns ? '解答版' : '練習版') + '.pdf';
        a.click(); URL.revokeObjectURL(a.href);
        this.notify('已下載 A4 造句練習卷 PDF（共 ' + totalPages + ' 頁）');
      },

      renderCustom(main) {
        const listHtml = this.customWords.length === 0
          ? '<div class="panel-card" style="justify-content:center;color:#64748B;">尚無自編單字，請由上方表單新增。</div>'
          : '<div class="cards-grid">' + this.customWords.map((w, i) => {
              const enAttr = JSON.stringify(w.en || '').replace(/"/g, '&quot;');
              const sentAttr = JSON.stringify(w.sentence || '').replace(/"/g, '&quot;');
              return \`
                <article class="word-card">
                  <div class="card-head">
                    <span class="card-meta">自編 #\${String(i + 1).padStart(2,'0')} · \${escHtml(w.pos || 'n.')}</span>
                    <button type="button" class="chip-action err-on" onclick="app.deleteCustom('\${escHtml(w.id)}')">刪除</button>
                  </div>
                  <div class="card-word-row">
                    <div class="word-en-group">
                      <span class="word-en">\${escHtml(w.en)}</span>
                      <button type="button" class="speak-icon-btn" onclick="app.speak(\${enAttr})">🔊</button>
                    </div>
                    <div class="word-zh">\${escHtml(w.zh)}</div>
                  </div>
                  \${w.sentence ? '<div class="sentence-box"><div style="display:flex;justify-content:space-between;gap:8px;"><div class="sentence-en">' + escHtml(w.sentence) + '</div><button type="button" class="chip-action speak" onclick="app.speak(' + sentAttr + ')">🔊</button></div>' + (w.sentenceZh ? '<div class="sentence-zh">' + escHtml(w.sentenceZh) + '</div>' : '') + '</div>' : ''}
                </article>
              \`;
            }).join('') + '</div>';

        main.innerHTML = \`
          <div class="panel-card" style="display:block;">
            <div class="panel-title">新增自編單字與補強字彙</div>
            <div class="panel-sub">新增後會自動同步至生字總覽與練習卷，並保存在此瀏覽器中。</div>
            <form class="form-grid" onsubmit="app.addCustom(event)">
              <div class="field col-3"><label>英文單字 *</label><input id="cEn" required placeholder="例如：library" /></div>
              <div class="field col-2"><label>詞性</label><select id="cPos"><option value="n.">n. 名詞</option><option value="v.">v. 動詞</option><option value="adj.">adj. 形容詞</option><option value="adv.">adv. 副詞</option><option value="phrase">phrase 片語</option></select></div>
              <div class="field col-3"><label>中文解釋 *</label><input id="cZh" required placeholder="例如：圖書館" /></div>
              <div class="field col-4"><label>英文例句 *</label><input id="cSent" required placeholder="I read books in the library." /></div>
              <div class="field col-9"><label>例句中文（選填）</label><input id="cSentZh" placeholder="我在圖書館看書。" /></div>
              <div class="field col-3" style="display:flex;align-items:flex-end;"><button type="submit" class="btn btn-primary" style="width:100%;min-height:42px;">加入自編字庫</button></div>
            </form>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 style="font-size:15px;font-weight:700;">我的自編單字清單 (\${this.customWords.length})</h3>
            \${this.customWords.length ? '<button type="button" class="btn btn-error-on btn-sm" onclick="app.clearCustomConfirm()">清空所有自編單字</button>' : ''}
          </div>
          \${listHtml}
        \`;
      },

      addCustom(e) {
        e.preventDefault();
        const en = document.getElementById('cEn').value.trim();
        const pos = document.getElementById('cPos').value;
        const zh = document.getElementById('cZh').value.trim();
        const sentence = document.getElementById('cSent').value.trim();
        const sentenceZh = document.getElementById('cSentZh').value.trim() || '自編例句練習';
        if (!en || !zh) return;
        this.customWords.unshift({ id: 'custom_' + Date.now(), grade: 'custom', term: 'all', category: '自編字庫', en, pos, zh, sentence, sentenceZh });
        this.saveAll(); this.render(); this.notify('已新增自編單字「' + en + '」');
      },
      deleteCustom(id) { this.customWords = this.customWords.filter(w => w.id !== id); this.saveAll(); this.render(); },
      clearCustomConfirm() {
        this.openDialog('confirm', '清空自編生字庫', '確定要刪除全部自編單字嗎？', () => {
          this.customWords = []; this.saveAll(); this.render(); this.notify('已清空自編單字');
        });
      },

      /* Font Settings */
      applyFonts() {
        const r = document.documentElement.style;
        r.setProperty('--font-en-word', this.fonts.enWord + 'px');
        r.setProperty('--font-zh-word', this.fonts.zhWord + 'px');
        r.setProperty('--font-sentence-en', this.fonts.sentenceEn + 'px');
        r.setProperty('--font-sentence-zh', this.fonts.sentenceZh + 'px');
      },
      openSettings() {
        const ctrls = [
          ['enWord', '英文生字主標題', 22, 68, 42],
          ['zhWord', '中文解釋', 14, 44, 24],
          ['sentenceEn', '例句英文', 14, 38, 20],
          ['sentenceZh', '例句中文', 12, 32, 16]
        ];
        document.getElementById('settingsModalBody').innerHTML = \`
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;">
            <button type="button" class="btn" onclick="app.setFontPreset(34,20,17,14)">精簡排版</button>
            <button type="button" class="btn" onclick="app.setFontPreset(42,24,20,16)">標準閱讀</button>
            <button type="button" class="btn" onclick="app.setFontPreset(54,30,26,21)">課堂大字</button>
          </div>
          \${ctrls.map(([k, lbl, min, max, def]) => \`
            <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:12px 14px;margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span style="font-size:13px;font-weight:600;">\${lbl} <small style="color:#64748B;font-weight:400;">(預設 \${def}px)</small></span>
                <span style="font-family:var(--font-mono);font-size:13px;font-weight:600;" id="fv_\${k}">\${this.fonts[k]}px</span>
              </div>
              <input type="range" min="\${min}" max="\${max}" value="\${this.fonts[k]}" style="width:100%;accent-color:#0284C7;" oninput="app.updateFont('\${k}', this.value)" />
            </div>
          \`).join('')}
        \`;
        document.getElementById('settingsModal').classList.remove('hidden');
      },
      closeSettings() { document.getElementById('settingsModal').classList.add('hidden'); },
      updateFont(k, v) {
        this.fonts[k] = parseInt(v, 10) || DEFAULT_FONTS[k];
        const el = document.getElementById('fv_' + k); if (el) el.textContent = this.fonts[k] + 'px';
        this.applyFonts(); this.saveAll();
      },
      setFontPreset(a, b, c, d) { this.fonts = { enWord: a, zhWord: b, sentenceEn: c, sentenceZh: d }; this.applyFonts(); this.saveAll(); this.openSettings(); },
      resetFonts() { this.fonts = Object.assign({}, DEFAULT_FONTS); this.applyFonts(); this.saveAll(); this.openSettings(); },

      /* Dialog Modal */
      openDialog(mode, title, desc, cb) {
        this.dialogMode = mode;
        this.dialogCallback = cb;
        document.getElementById('dialogTitle').textContent = title;
        document.getElementById('dialogDesc').textContent = desc;
        const pw = document.getElementById('dialogPassword');
        const ta = document.getElementById('dialogTextarea');
        pw.value = ''; ta.value = '';
        pw.style.display = mode === 'password' ? 'block' : 'none';
        ta.style.display = mode === 'paste' ? 'block' : 'none';
        document.getElementById('dialogModal').classList.remove('hidden');
        if (mode === 'password') setTimeout(() => pw.focus(), 40);
        if (mode === 'paste') setTimeout(() => ta.focus(), 40);
      },
      closeDialog() { document.getElementById('dialogModal').classList.add('hidden'); this.dialogCallback = null; },
      submitDialog(e) {
        e.preventDefault();
        const val = this.dialogMode === 'password' ? document.getElementById('dialogPassword').value
          : this.dialogMode === 'paste' ? document.getElementById('dialogTextarea').value : '';
        const cb = this.dialogCallback;
        this.closeDialog();
        if (cb) cb(val);
      },

      /* Cloud Data Center */
      openDataCenterProtected() {
        this.openDialog('password', '進入雲端題庫管理中心', '請輸入管理員密碼以編輯題庫、匯出檔案或同步雲端：', pwd => {
          if (pwd !== 'starfish') { this.notify('密碼錯誤，無法進入管理中心'); return; }
          document.getElementById('dataCenterModal').classList.remove('hidden');
          this.renderDc();
        });
      },
      closeDataCenter() { document.getElementById('dataCenterModal').classList.add('hidden'); },
      switchDcTab(t) {
        this.dcTab = t;
        document.getElementById('dcTabSheet').classList.toggle('active', t === 'sheet');
        document.getElementById('dcTabSync').classList.toggle('active', t === 'sync');
        this.renderDc();
      },

      renderDc() {
        const body = document.getElementById('dcBody');
        if (this.dcTab === 'sync') {
          body.innerHTML = \`
            <div style="padding:20px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;background:#F8FAFC;flex:1;">
              <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:14px;padding:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                  <div style="font-size:14px;font-weight:700;color:#065F46;">\${escHtml(this.syncStatus)}</div>
                  <div style="font-size:12px;color:#047857;margin-top:4px;">\${escHtml(this.syncTime)}</div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="app.fetchFromCloud(false)">強制檢查雲端更新</button>
                  <button type="button" class="btn btn-sm" onclick="app.resetCache()">重置本地快取</button>
                </div>
              </div>
              <div style="background:#FFF;border:1px solid #BAE6FD;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;">
                <strong style="font-size:14px;">Google Apps Script 雲端雙向同步</strong>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <input id="gasUrlInput" type="url" value="\${escHtml(this.gasUrl)}" style="flex:1;min-width:240px;padding:8px 12px;border-radius:10px;border:1px solid #CBD5E1;font-family:var(--font-mono);font-size:12px;" />
                  <button type="button" class="btn btn-primary btn-sm" onclick="app.saveGasUrl()">儲存並拉取題庫</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;">
                  <button type="button" class="btn btn-sm" onclick="app.downloadStandaloneCopy()">💾 生成離線獨立版 HTML</button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="app.pushToCloudProtected()">☁️ 寫回雲端試算表</button>
                </div>
              </div>
              <div style="background:#FFF;border:1px solid #E2E8F0;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;">
                <strong style="font-size:14px;">貼上 CSV 文本匯入</strong>
                <textarea id="csvTextInput" rows="4" style="width:100%;padding:10px;border-radius:10px;border:1px solid #CBD5E1;font-family:var(--font-mono);font-size:12px;" placeholder="id,grade,term,category,en,pos,zh,sentence,sentenceZh"></textarea>
                <div style="display:flex;justify-content:flex-end;">
                  <button type="button" class="btn btn-sm" onclick="app.importCsvText()">解析並匯入 CSV</button>
                </div>
              </div>
            </div>
          \`;
          return;
        }

        const all = this.allWords().map((w, idx) => Object.assign({}, w, { _idx: idx }));
        const rows = all.filter(w => {
          if (this.dcGrade !== 'ALL') {
            if (this.dcGrade === 'Cambridge' && !String(w.grade).includes('Cambridge')) return false;
            if (this.dcGrade !== 'Cambridge' && !String(w.grade).includes(this.dcGrade)) return false;
          }
          if (this.dcSearch.trim()) {
            const q = this.dcSearch.trim().toLowerCase();
            if (!(w.en + ' ' + w.zh + ' ' + (w.sentence || '')).toLowerCase().includes(q)) return false;
          }
          return true;
        });

        const fields = ['id','grade','term','category','en','pos','zh','sentence','sentenceZh'];
        const trs = rows.map((r, i) => \`
          <tr>
            <td class="idx">\${i + 1}</td>
            \${fields.map(f => '<td contenteditable="true" onblur="app.updateCell(' + r._idx + ',\\'' + f + '\\',this.innerText)">' + escHtml(r[f] || '') + '</td>').join('')}
            <td style="text-align:center;"><button type="button" style="border:none;background:none;cursor:pointer;color:#94A3B8;" onclick="app.deleteRow(' + r._idx + ')">🗑️</button></td>
          </tr>
        \`).join('');

        body.innerHTML = \`
          <div style="padding:12px 16px;border-bottom:1px solid #E2E8F0;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <div style="display:flex;gap:4px;overflow-x:auto;background:#F1F5F9;padding:4px;border-radius:10px;">
                \${['ALL','G1','G2','G3','G4','G5','G6','Cambridge'].map(g => '<button type="button" class="btn btn-sm ' + (this.dcGrade === g ? 'btn-primary' : '') + '" style="min-height:28px;border:none;" onclick="app.dcGrade=\\'' + g + '\\';app.renderDc();">' + (g === 'ALL' ? '全部' : g === 'Cambridge' ? '劍橋' : g) + '</button>').join('')}
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:12px;color:#64748B;">共 <strong>\${rows.length}</strong> 筆</span>
                <input type="search" value="\${escHtml(this.dcSearch)}" placeholder="搜尋..." oninput="app.dcSearch=this.value;app.renderDc();" style="padding:5px 10px;border-radius:8px;border:1px solid #CBD5E1;font-size:12px;" />
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="btn btn-primary btn-sm" onclick="app.addSheetRow()">＋ 新增一列</button>
              <button type="button" class="btn btn-sm" onclick="app.openPasteTsv()">📋 貼上試算表文字</button>
              <button type="button" class="btn btn-sm" onclick="app.copyTsv()">複製資料</button>
              <button type="button" class="btn btn-sm" onclick="app.exportTsv()">匯出 TSV</button>
              <button type="button" class="btn btn-sm" onclick="app.downloadStandaloneCopy()">💾 生成離線 HTML</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="app.pushToCloudProtected()">☁️ 寫回雲端</button>
              <button type="button" class="btn btn-sm" onclick="app.fetchFromCloud(false)">🔄 重新載入</button>
              <button type="button" class="btn btn-error-on btn-sm" onclick="app.clearAllProtected()">清空資料</button>
            </div>
          </div>
          <div class="sheet-table-wrap">
            <table class="sheet-table">
              <thead>
                <tr>
                  <th style="width:44px;text-align:center;">#</th>
                  <th style="width:90px;">A 編號</th><th style="width:72px;">B 年級</th><th style="width:62px;">C 學期</th><th style="width:76px;">D 類別</th>
                  <th style="width:120px;">E 英文單字</th><th style="width:62px;">F 詞性</th><th style="width:120px;">G 中文釋義</th>
                  <th style="width:26%;">H 英文例句</th><th style="width:22%;">I 例句中文</th><th style="width:48px;text-align:center;">刪</th>
                </tr>
              </thead>
              <tbody>\${trs}</tbody>
            </table>
          </div>
        \`;
      },

      updateCell(idx, field, val) {
        const clean = val.trim();
        if (idx < this.cloudWords.length) this.cloudWords[idx][field] = clean;
        else if (this.customWords[idx - this.cloudWords.length]) this.customWords[idx - this.cloudWords.length][field] = clean;
        this.saveAll(); this.render();
      },
      addSheetRow() {
        this.cloudWords.unshift({ id: 'W_' + (this.allWords().length + 1), grade: this.dcGrade === 'ALL' ? 'G1' : this.dcGrade, term: 'S1', category: '一上', en: 'new_word', pos: 'n.', zh: '新單字', sentence: '', sentenceZh: '' });
        this.saveAll(); this.renderDc(); this.render();
      },
      deleteRow(idx) {
        if (idx < this.cloudWords.length) this.cloudWords.splice(idx, 1);
        else this.customWords.splice(idx - this.cloudWords.length, 1);
        this.saveAll(); this.renderDc(); this.render();
      },
      openPasteTsv() {
        this.openDialog('paste', '貼上試算表文字', '請貼上從 Google 試算表或 Excel 複製的 A~I 欄位內容：', text => {
          const rows = text.trim().split(/\\r?\\n/);
          let added = 0;
          rows.forEach((r, idx) => {
            const c = r.split('\\t').map(s => s.trim());
            if (c.length >= 2) {
              if (idx === 0 && (c[0].toLowerCase().includes('id') || c[0].includes('編號'))) return;
              this.cloudWords.push({ id: c[0] || ('W_' + (this.cloudWords.length + 1)), grade: c[1] || 'G1', term: c[2] || 'S1', category: c[3] || '一上', en: c[4] || c[0], pos: c[5] || 'n.', zh: c[6] || '', sentence: c[7] || '', sentenceZh: c[8] || '' });
              added++;
            }
          });
          if (added) { this.saveAll(); this.renderDc(); this.render(); this.notify('已匯入 ' + added + ' 筆資料'); }
        });
      },
      tsvString() {
        const h = ['A (id)','B (grade)','C (term)','D (category)','E (en)','F (pos)','G (zh)','H (sentence)','I (sentenceZh)'];
        const rows = this.allWords().map(w => [w.id,w.grade,w.term,w.category,w.en,w.pos,w.zh,w.sentence,w.sentenceZh].map(v => String(v || '').replace(/[\\t\\r\\n]/g, ' ')).join('\\t'));
        return [h.join('\\t')].concat(rows).join('\\r\\n');
      },
      async copyTsv() {
        try { await navigator.clipboard.writeText(this.tsvString()); this.notify('已複製全部單字，可貼至試算表 A1'); }
        catch { this.notify('無法存取剪貼簿'); }
      },
      exportTsv() {
        const blob = new Blob(['\\uFEFF' + this.tsvString()], { type: 'text/tab-separated-values;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '國小英文單字庫.tsv'; a.click(); URL.revokeObjectURL(a.href);
      },
      downloadStandaloneCopy() {
        const clone = document.documentElement.cloneNode(true);
        clone.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
        clone.querySelector('#toastBox')?.classList.add('hidden');
        const safeJson = JSON.stringify(this.allWords()).replace(/<\\//g, '<\\\\/');
        clone.querySelectorAll('script').forEach(s => {
          if (s.textContent.includes('EMBEDDED_VOCAB_DATA_START')) {
            s.textContent = s.textContent.replace(
              /\\/\\* EMBEDDED_VOCAB_DATA_START \\*\\/[\\s\\S]*?\\/\\* EMBEDDED_VOCAB_DATA_END \\*\\//,
              '/* EMBEDDED_VOCAB_DATA_START */\\n    const EMBEDDED_VOCAB_DATA = ' + safeJson + ';\\n    /* EMBEDDED_VOCAB_DATA_END */'
            );
          }
        });
        const blob = new Blob(['<!DOCTYPE html>\\n' + clone.outerHTML], { type: 'text/html;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = '小學英文單字學習站_獨立完整版_' + this.allWords().length + '字.html';
        a.click(); URL.revokeObjectURL(a.href);
        this.notify('已下載離線獨立完整版 HTML');
      },
      saveGasUrl() {
        const v = (document.getElementById('gasUrlInput')?.value || '').trim().replace(/\\/dev(\\?.*)?$/, '/exec');
        if (!v) return;
        this.gasUrl = v; writeStr('en_gas_api_url', v);
        this.fetchFromCloud(false);
      },
      async fetchFromCloud(silent) {
        const url = (this.gasUrl && this.gasUrl.includes('/exec')) ? this.gasUrl : DEFAULT_GAS_URL;
        if (!url || !url.includes('/exec')) return;
        if (!silent) this.notify('正在連線 Google 試算表同步最新單字庫...');
        try {
          const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
          const json = await res.json();
          if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
            this.cloudWords = json.data;
            const now = new Date().toLocaleString('zh-TW');
            writeStr('en_last_sync_time', now);
            this.syncStatus = '已從 Google 試算表同步最新單字庫';
            this.syncTime = '最後同步時間：' + now + '（共 ' + json.data.length + ' 筆）';
            this.saveAll(); this.render();
            if (!document.getElementById('dataCenterModal').classList.contains('hidden')) this.renderDc();
            this.notify('已同步雲端最新單字庫（共 ' + json.data.length + ' 字）');
          } else if (!silent) {
            this.notify('雲端目前沒有新資料，已保留目前題庫');
          }
        } catch {
          if (!silent) this.notify('雲端連線失敗，目前使用內建離線題庫（共 ' + this.cloudWords.length + ' 字）');
        }
      },
      pushToCloudProtected() {
        this.openDialog('password', '驗證並寫回雲端試算表', '請輸入管理員密碼以將目前 ' + this.allWords().length + ' 筆單字覆蓋寫回 Google 試算表：', async pwd => {
          if (pwd !== 'starfish') { this.notify('密碼錯誤，已取消寫回'); return; }
          try {
            await fetch(this.gasUrl, { method: 'POST', redirect: 'follow', body: JSON.stringify({ words: this.allWords() }), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
            this.notify('已送出更新至 Google 試算表');
          } catch { this.notify('上傳失敗，請檢查網路連線'); }
        });
      },
      clearAllProtected() {
        this.openDialog('password', '清空本機題庫資料', '請輸入第二層安全密碼以清空本機清單：', pwd => {
          if (pwd !== '0000') { this.notify('安全密碼錯誤'); return; }
          this.cloudWords = []; this.customWords = []; this.saveAll(); this.renderDc(); this.render(); this.notify('已清空本機題庫');
        });
      },
      resetCache() {
        localStorage.removeItem('en_cloud_vocab_cache');
        this.cloudWords = Array.isArray(EMBEDDED_VOCAB_DATA) ? EMBEDDED_VOCAB_DATA.slice() : [];
        this.saveAll(); this.renderDc(); this.render(); this.notify('已重置為內建離線題庫');
      },
      importCsvText() {
        const text = (document.getElementById('csvTextInput')?.value || '').trim();
        if (!text) return;
        const lines = text.split(/\\r?\\n/);
        const parsed = [];
        lines.forEach((line, i) => {
          const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(s => s.replace(/^"|"$/g, '').trim());
          if (cols.length >= 5) {
            if (i === 0 && (cols[0].toLowerCase() === 'id' || cols[0].toLowerCase() === 'en')) return;
            parsed.push({ id: cols[0] || ('item_' + i), grade: cols[1] || 'G4', term: cols[2] || 'S1', category: cols[3] || '四上', en: cols[4] || cols[0], pos: cols[5] || 'n.', zh: cols[6] || '', sentence: cols[7] || '', sentenceZh: cols[8] || '' });
          }
        });
        if (parsed.length) { this.cloudWords = parsed; this.saveAll(); this.renderDc(); this.render(); this.notify('已匯入 ' + parsed.length + ' 筆 CSV 單字'); }
        else this.notify('CSV 解析失敗');
      },

      bindGlobalEvents() {
        document.addEventListener('keydown', e => {
          const ae = document.activeElement;
          if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
          if (!document.getElementById('settingsModal').classList.contains('hidden')) return;
          if (!document.getElementById('dataCenterModal').classList.contains('hidden')) return;
          if (!document.getElementById('dialogModal').classList.contains('hidden')) return;
          if (this.tab === 'overview') {
            if (e.key === 'ArrowLeft') { e.preventDefault(); this.changePage(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); this.changePage(1); }
          }
        });
      }
    };

    window.app = app;
    app.init();
  </script>
</body>
</html>`;
}
