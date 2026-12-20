export interface VocabWord {
  id: string;
  grade: string;
  term: string;
  category: string;
  en: string;
  pos: string;
  zh: string;
  sentence: string;
  sentenceZh: string;
}

export type ActiveTab = 'overview' | 'worksheet' | 'sentences' | 'custom';

export type ViewportMode = 'auto' | 'pc' | 'tablet' | 'mobile';

export interface FontSettings {
  enWord: number;
  zhWord: number;
  sentenceEn: number;
  sentenceZh: number;
}

export interface GradeOption {
  grade: string;
  term: string;
  label: string;
}

export const GRADE_OPTIONS: GradeOption[] = [
  { grade: 'all', term: 'all', label: '全部' },
  { grade: 'G1', term: 'S1', label: '一上' },
  { grade: 'G1', term: 'S2', label: '一下' },
  { grade: 'G2', term: 'S1', label: '二上' },
  { grade: 'G2', term: 'S2', label: '二下' },
  { grade: 'G3', term: 'S1', label: '三上' },
  { grade: 'G3', term: 'S2', label: '三下' },
  { grade: 'G4', term: 'S1', label: '四上' },
  { grade: 'G4', term: 'S2', label: '四下' },
  { grade: 'G5', term: 'S1', label: '五上' },
  { grade: 'G5', term: 'S2', label: '五下' },
  { grade: 'G6', term: 'S1', label: '六上' },
  { grade: 'G6', term: 'S2', label: '六下' },
  { grade: 'G7', term: 'S1', label: 'Movers' },
  { grade: 'Cambridge1', term: 'all', label: '劍橋一' },
  { grade: 'Cambridge2', term: 'all', label: '劍橋二' },
  { grade: 'custom', term: 'all', label: '自編生字' },
];

export const DEFAULT_FONT_SETTINGS: FontSettings = {
  enWord: 42,
  zhWord: 24,
  sentenceEn: 20,
  sentenceZh: 16,
};

export const DEFAULT_GAS_API_URL =
  'https://script.google.com/macros/s/AKfycbztbBdO3CRhsL66LaPr75ZSnYAefzTBnnkesPDc3TFCEsCSlKR5JYseVsTKyPC5YekM/exec';

export const DEFAULT_START_WORDS: VocabWord[] = [
  {
    id: 'G4S1_1',
    grade: 'G4',
    term: 'S1',
    category: '四上',
    en: 'apple',
    pos: 'n.',
    zh: '蘋果',
    sentence: 'The red apple is sweet and juicy.',
    sentenceZh: '紅蘋果又甜又多汁。',
  },
  {
    id: 'G4S1_2',
    grade: 'G4',
    term: 'S1',
    category: '四上',
    en: 'school',
    pos: 'n.',
    zh: '學校',
    sentence: 'We go to school together every morning.',
    sentenceZh: '我們每天早上去學校。',
  },
  {
    id: 'G4S1_3',
    grade: 'G4',
    term: 'S1',
    category: '四上',
    en: 'friend',
    pos: 'n.',
    zh: '朋友',
    sentence: 'A good friend shares toys with you.',
    sentenceZh: '好朋友會跟你分享玩具。',
  },
  {
    id: 'G4S1_4',
    grade: 'G4',
    term: 'S1',
    category: '四上',
    en: 'happy',
    pos: 'adj.',
    zh: '快樂的',
    sentence: 'We are happy to learn English today.',
    sentenceZh: '我們今天很高興能學英文。',
  },
  {
    id: 'Cambridge1_1',
    grade: 'Cambridge1',
    term: 'all',
    category: '劍橋一',
    en: 'banana',
    pos: 'n.',
    zh: '香蕉',
    sentence: 'Monkeys like to eat yellow bananas.',
    sentenceZh: '猴子喜歡吃黃香蕉。',
  },
  {
    id: 'Cambridge2_1',
    grade: 'Cambridge2',
    term: 'all',
    category: '劍橋二',
    en: 'elephant',
    pos: 'n.',
    zh: '大象',
    sentence: 'An elephant has a very long nose.',
    sentenceZh: '大象有長長的鼻子。',
  },
];
