import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { FontFamily, MaxSystemFontScale, Radius, Space, Type } from '@/constants/theme';
import { useSettings } from '@/context/settings';

import { AppText } from './app-text';

type FieldProps = Pick<
  TextInputProps,
  'keyboardType' | 'autoCapitalize' | 'autoComplete' | 'returnKeyType' | 'textContentType'
> & {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** A short example or instruction shown under the label. */
  helper?: string;
  /** If set, the field is marked as needing attention and this is shown under it. */
  error?: string;
  multiline?: boolean;
};

/** A labelled text box. The label is always visible, never only a placeholder. */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  multiline = false,
  ...inputProps
}: FieldProps) {
  const { theme, textScale } = useSettings();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <AppText variant="label">{label}</AppText>
      {helper ? (
        <AppText variant="label" color="textSecondary" weight="regular">
          {helper}
        </AppText>
      ) : null}
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        maxFontSizeMultiplier={MaxSystemFontScale}
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.background,
            borderColor: error ? theme.dangerBorder : focused ? theme.primaryBorder : theme.controlBorder,
            borderWidth: focused || error ? 3 : 2,
            fontFamily: FontFamily.regular,
            fontSize: Math.round(Type.body.size * textScale),
            minHeight: multiline ? 128 : 64,
          },
        ]}
      />
      {error ? (
        <AppText variant="label" color="dangerText" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.xs,
  },
  input: {
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm + 2,
  },
});
