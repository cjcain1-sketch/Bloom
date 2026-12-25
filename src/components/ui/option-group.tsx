import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Space, TouchTarget } from '@/constants/theme';
import { useSettings } from '@/context/settings';

import { AppText } from './app-text';
import { Icon } from './icon';

type Option<T extends string> = {
  value: T;
  label: string;
};

type OptionGroupProps<T extends string> = {
  /** Names the group for screen readers, e.g. "Text size". */
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Put the choices side by side instead of in a stack. Only for two short choices. */
  horizontal?: boolean;
};

/**
 * A short list of choices with every choice visible at once. The chosen one is shown with
 * a tick and a thicker, filled box, so it never depends on colour alone.
 */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  horizontal = false,
}: OptionGroupProps<T>) {
  const { theme, textScale } = useSettings();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, horizontal && styles.horizontal]}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              horizontal && styles.optionHorizontal,
              {
                backgroundColor: selected ? theme.surfaceSelected : theme.surface,
                borderColor: selected ? theme.primaryBorder : theme.controlBorder,
                borderWidth: selected ? 3 : 2,
              },
              pressed && styles.pressed,
            ]}>
            <AppText variant="button" style={styles.optionLabel}>
              {option.label}
            </AppText>
            {selected ? <Icon name="check" size={Math.round(28 * textScale)} color={theme.text} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Space.sm,
  },
  horizontal: {
    flexDirection: 'row',
  },
  optionHorizontal: {
    flex: 1,
    justifyContent: 'center',
  },
  option: {
    minHeight: TouchTarget.medium,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    borderRadius: Radius.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
  },
  optionLabel: {
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
