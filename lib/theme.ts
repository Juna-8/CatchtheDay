export const COLORS = {
  background: '#0A0A14',
  surface: '#13131F',
  surfaceAlt: '#1C1C2E',
  border: '#2A2A3E',
  borderLight: '#3A3A50',

  primary: '#6C63FF',
  primaryLight: '#8B84FF',
  primaryDark: '#4A42DD',

  accent: '#FF6B6B',
  accentGreen: '#4CAF50',
  accentYellow: '#FFD600',

  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0B8',
  textMuted: '#606078',

  win: '#4CAF50',
  lose: '#FF5252',
  draw: '#9E9E9E',
} as const;

export const TEAM_COLORS: Record<string, { primary: string; secondary: string; name: string; emoji: string }> = {
  KIA:     { primary: '#EA0029', secondary: '#05141F', name: 'KIA 타이거즈',   emoji: '🐯' },
  SAMSUNG: { primary: '#074CA1', secondary: '#C0C0C0', name: '삼성 라이온즈',  emoji: '🦁' },
  LG:      { primary: '#C30452', secondary: '#000000', name: 'LG 트윈스',      emoji: '⚡' },
  DOOSAN:  { primary: '#131230', secondary: '#E80013', name: '두산 베어스',     emoji: '🐻' },
  KT:      { primary: '#231F20', secondary: '#E6002D', name: 'KT 위즈',        emoji: '🧙' },
  SSG:     { primary: '#CE0E2D', secondary: '#000000', name: 'SSG 랜더스',     emoji: '🚀' },
  NC:      { primary: '#071D36', secondary: '#BFD050', name: 'NC 다이노스',    emoji: '🦕' },
  LOTTE:   { primary: '#041E42', secondary: '#D60026', name: '롯데 자이언츠',  emoji: '⚾' },
  HANWHA:  { primary: '#F37321', secondary: '#002D62', name: '한화 이글스',    emoji: '🦅' },
  KIWOOM:  { primary: '#570514', secondary: '#C8A857', name: '키움 히어로즈',  emoji: '🦸' },
};

export const FONT = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
