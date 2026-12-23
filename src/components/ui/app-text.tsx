import { Text, type TextProps } from 'react-native';

import {
  FontFamily,
  MaxSystemFontScale,
  Type,
  type FontWeightName,
  type TextVariant,
  type ThemeColor,
} from '@/constants/theme';
import { useSettings } from '@/context/settings';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  /** Which theme colour to use. */
  color?: ThemeColor;
  weight?: FontWeightName;
  align?: 'left' | 'center';
};

/**
 * The only way text is drawn in Bloom. It applies the type scale, the in-app text size
 * setting and the theme colour, and still lets the phone's own text size setting
 * enlarge things (up to a sensible limit).
 */
export function AppText({
  variant = 'body',
  color = 'text',
  weight,
  align,
  style,
  ...props
}: AppTextProps) {
  const { theme, textScale } = useSettings();
  const type = Type[variant];

  return (
    <Text
      maxFontSizeMultiplier={MaxSystemFontScale}
      {...props}
      style={[
        {
          color: theme[color],
          fontFamily: FontFamily[weight ?? type.weight],
          fontSize: Math.round(type.size * textScale),
          lineHeight: Math.round(type.line * textScale),
          textAlign: align,
        },
        style,
      ]}
    />
  );
}
