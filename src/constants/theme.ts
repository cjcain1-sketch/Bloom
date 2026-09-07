/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#12312A',
    background: '#F7F2EA',
    backgroundElement: '#FCF8F2',
    backgroundSelected: '#E2F1EA',
    cardBorder: '#D9E5DE',
    buttonBackground: '#0C5F4F',
    buttonBorder: '#083D34',
    buttonText: '#FFFFFF',
    primaryButtonBackground: '#0C5F4F',
    primaryButtonBorder: '#083D34',
    primaryButtonText: '#FFFFFF',
    secondaryButtonBackground: '#FCF8F2',
    secondaryButtonBorder: '#0C5F4F',
    secondaryButtonText: '#0A3F35',
    emergencyButtonBackground: '#B42318',
    emergencyButtonBorder: '#7A1A13',
    emergencyButtonText: '#FFFFFF',
    textSecondary: '#516A63',
    iconBackground: '#E7F1EA',
    badgeBackground: '#E6ECE7',
    badgeText: '#0C5F4F',
  },
  dark: {
    text: '#F2F2F2',
    background: '#111216',
    backgroundElement: '#1F242A',
    backgroundSelected: '#2C323A',
    cardBorder: '#2E353D',
    buttonBackground: '#389081',
    buttonBorder: '#1D5C4F',
    buttonText: '#FFFFFF',
    primaryButtonBackground: '#389081',
    primaryButtonBorder: '#1D5C4F',
    primaryButtonText: '#FFFFFF',
    secondaryButtonBackground: '#1F242A',
    secondaryButtonBorder: '#389081',
    secondaryButtonText: '#E9F4EF',
    emergencyButtonBackground: '#D2484A',
    emergencyButtonBorder: '#8D2124',
    emergencyButtonText: '#FFFFFF',
    textSecondary: '#B0B4BA',
    iconBackground: '#283335',
    badgeBackground: '#3B4A54',
    badgeText: '#D5E6DE',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type AppearanceMode = 'light' | 'dark';
export type TextSize = 'small' | 'medium' | 'large';

export const TextSizeScale: Record<TextSize, number> = {
  small: 0.88,
  medium: 1,
  large: 1.16,
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
