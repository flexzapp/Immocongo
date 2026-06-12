/**
 * ImmoCongo — design tokens.
 * Portés fidèlement depuis styles.css du prototype.
 * Direction : bleu confiance + accent or, neutres chauds.
 */

export const palette = {
  brand: '#0d5bae',
  brandStrong: '#0a4a8f',
  brandDeep: '#073461',
  gold: '#f3b500',
  goldDeep: '#c98a00',

  ok: '#128a5c',
  warn: '#d98208',
  danger: '#d8453a',
};

export const lightColors = {
  brand: palette.brand,
  brandStrong: palette.brandStrong,
  brandDeep: palette.brandDeep,
  brandTint: '#e7f0fb',
  gold: palette.gold,
  goldDeep: palette.goldDeep,

  ok: palette.ok,
  okTint: '#e4f4ec',
  warn: palette.warn,
  warnTint: '#fbeed7',
  danger: palette.danger,
  dangerTint: '#fbe6e3',
  info: palette.brand,
  infoTint: '#e7f0fb',

  bg: '#f4f3ee',
  surface: '#ffffff',
  surface2: '#faf9f5',
  ink: '#161e29',
  ink2: '#3c4757',
  muted: '#6b7785',
  faint: '#97a1ad',
  line: '#e7e7e0',
  line2: '#eceef2',
} as const;

export const darkColors: typeof lightColors = {
  ...lightColors,
  brandTint: '#163049',
  okTint: '#14342a',
  warnTint: '#3a2e16',
  dangerTint: '#3a201d',
  infoTint: '#163049',
  bg: '#0e141d',
  surface: '#16202c',
  surface2: '#1b2733',
  ink: '#eef3f8',
  ink2: '#c4cdd8',
  muted: '#8b97a5',
  faint: '#6a7684',
  line: '#243140',
  line2: '#202c39',
};

export type ColorTokens = typeof lightColors;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

/** Densité — équivalent des tokens --gap / --pad ajustables. */
export const density = {
  compact: { gap: 10, pad: 15 },
  regular: { gap: 14, pad: 18 },
  comfy: { gap: 18, pad: 22 },
} as const;
export type Density = keyof typeof density;

export const fonts = {
  head: 'Sora',
  body: 'PlusJakartaSans',
} as const;

export const shadow = {
  sm: {
    shadowColor: '#101e36',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  md: {
    shadowColor: '#101e36',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  lg: {
    shadowColor: '#101e36',
    shadowOpacity: 0.16,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
} as const;
