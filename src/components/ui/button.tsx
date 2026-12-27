import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Space, TouchTarget, type ThemeColor } from '@/constants/theme';
import { useSettings } from '@/context/settings';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'dangerOutline';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  /** Read aloud by screen readers after the label. */
  hint?: string;
  /** Overrides the spoken label when it should say more than the visible one. */
  accessibilityLabel?: string;
  size?: keyof typeof TouchTarget;
  /** Fill the width of the screen (default). Turn off for small, inline buttons. */
  fullWidth?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variants: Record<
  ButtonVariant,
  { background: ThemeColor; border: ThemeColor; content: ThemeColor }
> = {
  primary: { background: 'primary', border: 'primaryBorder', content: 'onPrimary' },
  secondary: { background: 'surface', border: 'secondaryBorder', content: 'onSecondary' },
  danger: { background: 'danger', border: 'dangerBorder', content: 'onDanger' },
  dangerOutline: { background: 'surface', border: 'dangerBorder', content: 'dangerText' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  hint,
  accessibilityLabel,
  size = 'large',
  fullWidth = true,
  disabled = false,
  style,
}: ButtonProps) {
  const { theme, textScale } = useSettings();
  const colors = variants[variant];
  // Icons grow with the text so they never look tiny beside large words.
  const iconSize = Math.round(26 * textScale);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={hint}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: TouchTarget[size],
          backgroundColor: theme[colors.background],
          borderColor: theme[colors.border],
          shadowColor: theme.shadow,
          opacity: disabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        pressed && styles.pressed,
        style,
      ]}>
      <View style={styles.content}>
        {/* The icon sits in a fixed slot, with an empty slot of the same size on the right,
            so the label stays centred and icons line up on every button, even when a long
            label wraps onto two lines. */}
        {icon ? (
          <View style={{ width: iconSize }}>
            <Icon name={icon} size={iconSize} color={theme[colors.content]} />
          </View>
        ) : null}
        <AppText variant="button" color={colors.content} align="center" style={styles.label}>
          {label}
        </AppText>
        {icon ? <View style={{ width: iconSize }} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    borderWidth: 2,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    justifyContent: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.md,
  },
  label: {
    flex: 1,
  },
});
