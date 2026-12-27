/**
 * Bloom design tokens.
 *
 * Every colour, text size and spacing value in the app comes from this file, so a change
 * here changes the whole app and screens stay consistent with each other.
 */

export const Colors = {
  light: {
    background: '#F7F2EA',
    surface: '#FCF8F2',
    surfaceSelected: '#E2F1EA',
    border: '#C9D8CF',
    /** Edges of things you tap or type into. Strong enough to see easily (at least 3:1). */
    controlBorder: '#667A73',
    shadow: '#12312A',

    text: '#12312A',
    textSecondary: '#4A625B',

    primary: '#0C5F4F',
    primaryBorder: '#083D34',
    onPrimary: '#FFFFFF',

    onSecondary: '#0A3F35',
    secondaryBorder: '#0C5F4F',

    danger: '#B42318',
    dangerBorder: '#7A1A13',
    onDanger: '#FFFFFF',
    dangerText: '#B42318',

    iconBackground: '#E7F1EA',

    /** The Practice Mode banner. */
    practiceBackground: '#FFE9A8',
    practiceText: '#3D2F00',
  },
  dark: {
    background: '#111216',
    surface: '#1F242A',
    surfaceSelected: '#2C3A37',
    border: '#3A444C',
    controlBorder: '#7D8890',
    shadow: '#000000',

    text: '#F2F2F2',
    textSecondary: '#B0B4BA',

    primary: '#2C8072',
    primaryBorder: '#4FB5A3',
    onPrimary: '#FFFFFF',

    onSecondary: '#E9F4EF',
    secondaryBorder: '#4FB5A3',

    danger: '#C93A3C',
    dangerBorder: '#F08B8D',
    onDanger: '#FFFFFF',
    dangerText: '#FF9B9B',

    iconBackground: '#283335',

    practiceBackground: '#4A3A00',
    practiceText: '#FFE9A8',
  },
} as const;

export type Theme = (typeof Colors)[keyof typeof Colors];
export type ThemeColor = keyof Theme;
export type AppearanceMode = keyof typeof Colors;

/** In-app text size setting. Multiplies every size in `Type`. */
export const TextSizes = {
  standard: { label: 'Standard', scale: 1 },
  large: { label: 'Large', scale: 1.16 },
  xlarge: { label: 'Extra Large', scale: 1.32 },
} as const;
export type TextSize = keyof typeof TextSizes;

/**
 * Bloom uses Atkinson Hyperlegible Next, a typeface designed by the Braille Institute
 * so that similar letters and numbers (like 1, l and I) are easy to tell apart.
 */
export const FontFamily = {
  regular: 'AtkinsonHyperlegibleNext_400Regular',
  medium: 'AtkinsonHyperlegibleNext_500Medium',
  bold: 'AtkinsonHyperlegibleNext_700Bold',
} as const;
export type FontWeightName = keyof typeof FontFamily;

/** The only text styles in the app. Sizes are before the in-app text size setting is applied. */
export const Type = {
  hero: { size: 56, line: 62, weight: 'bold' },
  title: { size: 40, line: 46, weight: 'bold' },
  heading: { size: 30, line: 36, weight: 'bold' },
  button: { size: 26, line: 32, weight: 'bold' },
  body: { size: 24, line: 32, weight: 'regular' },
  label: { size: 20, line: 26, weight: 'medium' },
} as const satisfies Record<string, { size: number; line: number; weight: FontWeightName }>;
export type TextVariant = keyof typeof Type;

/** The most the phone's own text size setting may enlarge Bloom's text. */
export const MaxSystemFontScale = 1.5;

export const Space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  md: 16,
  lg: 24,
} as const;

/** Smallest height of anything that can be tapped. */
export const TouchTarget = {
  medium: 64,
  large: 72,
  /** Reserved for the one button that matters most: calling emergency services. */
  xlarge: 88,
} as const;

export const ContentWidth = 560;
