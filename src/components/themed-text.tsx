import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useSettings } from '@/context/settings';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

const baseTextStyles = {
  default: { fontSize: 16, lineHeight: 24, fontWeight: '500' as const },
  title: { fontSize: 48, fontWeight: '600' as const, lineHeight: 52 },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
  smallBold: { fontSize: 14, lineHeight: 20, fontWeight: '700' as const },
  subtitle: { fontSize: 32, lineHeight: 44, fontWeight: '600' as const },
  link: { lineHeight: 30, fontSize: 14, fontWeight: '500' as const },
  linkPrimary: { lineHeight: 30, fontSize: 14, fontWeight: '500' as const, color: '#3c87f7' },
  code: { fontFamily: Fonts.mono, fontWeight: Platform.select({ android: 700 }) ?? 500, fontSize: 12 },
} as const;

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const { theme, textScale } = useSettings();
  const baseStyle = baseTextStyles[type] as TextStyle;

  return (
    <Text
      style={[
        {
          color: theme[themeColor ?? 'text'],
          fontSize: Math.round((baseStyle.fontSize ?? 16) * textScale),
          ...(typeof baseStyle.lineHeight === 'number' ? { lineHeight: Math.round(baseStyle.lineHeight * textScale) } : {}),
        },
        baseStyle,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  // kept for fallback reference if needed
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
