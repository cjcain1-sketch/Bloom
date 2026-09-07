import { useMemo } from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { useSettings } from '@/context/settings';

export function useStyles<T extends { [key: string]: ViewStyle | TextStyle }>(styles: T) {
  const { textScale } = useSettings();

  return useMemo(() => StyleSheet.create(styles), [styles, textScale]);
}

export function scaledFont(size: number, textScale = 1) {
  return Math.round(size * textScale);
}
