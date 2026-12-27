import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Space, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/context/settings';
import { formatTime, to12Hour, to24Hour, type Period } from '@/lib/reminders';

import { AppText } from './app-text';
import { Icon } from './icon';
import { OptionGroup } from './option-group';

type TimePickerProps = {
  /** Hour 0-23. */
  hour: number;
  minute: number;
  onChange: (time: { hour: number; minute: number }) => void;
};

const MINUTE_STEP = 5;

const periodOptions = [
  { value: 'AM', label: 'AM' },
  { value: 'PM', label: 'PM' },
] as const;

/**
 * Picks a time with big plus and minus buttons, so nobody has to type "8:00 AM" the right way
 * or use a tiny spinning wheel. Hours go round the clock; minutes move in steps of five.
 */
export function TimePicker({ hour, minute, onChange }: TimePickerProps) {
  const { hour12, period } = to12Hour(hour);

  const setHour12 = (next: number) => onChange({ hour: to24Hour(next, period), minute });
  const setPeriod = (next: Period) => onChange({ hour: to24Hour(hour12, next), minute });

  // Moves to the next or previous multiple of five, so an odd minute like :07 snaps tidily.
  const stepMinute = (direction: 1 | -1) => {
    const next =
      direction === 1
        ? (Math.floor(minute / MINUTE_STEP) + 1) * MINUTE_STEP
        : (Math.ceil(minute / MINUTE_STEP) - 1) * MINUTE_STEP;
    onChange({ hour, minute: (next + 60) % 60 });
  };

  return (
    <View style={styles.container}>
      <View style={styles.steppers}>
        <Stepper
          label="Hour"
          value={String(hour12)}
          onIncrease={() => setHour12((hour12 % 12) + 1)}
          onDecrease={() => setHour12(hour12 === 1 ? 12 : hour12 - 1)}
        />
        <AppText variant="title" accessibilityElementsHidden importantForAccessibility="no">
          :
        </AppText>
        <Stepper
          label="Minute"
          value={String(minute).padStart(2, '0')}
          onIncrease={() => stepMinute(1)}
          onDecrease={() => stepMinute(-1)}
        />
      </View>

      <OptionGroup<Period>
        label="Morning or afternoon"
        options={periodOptions}
        value={period}
        onChange={setPeriod}
        horizontal
      />

      <AppText color="textSecondary" align="center" accessibilityLiveRegion="polite">
        Alert at {formatTime(hour, minute)}
      </AppText>
    </View>
  );
}

function Stepper({
  label,
  value,
  onIncrease,
  onDecrease,
}: {
  label: string;
  value: string;
  onIncrease: () => void;
  onDecrease: () => void;
}) {
  const theme = useTheme();

  const arrowButton = (direction: 'up' | 'down') => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${direction === 'up' ? 'Later' : 'Earlier'} ${label.toLowerCase()}`}
      onPress={direction === 'up' ? onIncrease : onDecrease}
      style={({ pressed }) => [
        styles.arrow,
        { backgroundColor: theme.surface, borderColor: theme.secondaryBorder },
        pressed && styles.pressed,
      ]}>
      <Icon name={direction === 'up' ? 'add' : 'remove'} size={32} color={theme.onSecondary} />
    </Pressable>
  );

  return (
    <View style={styles.stepper}>
      <AppText variant="label" color="textSecondary">
        {label}
      </AppText>
      {arrowButton('up')}
      <AppText
        variant="hero"
        accessibilityLabel={`${label} ${Number(value)}`}
        accessibilityRole="adjustable"
        style={styles.value}>
        {value}
      </AppText>
      {arrowButton('down')}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.md,
  },
  steppers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.md,
  },
  stepper: {
    alignItems: 'center',
    gap: Space.sm,
  },
  arrow: {
    width: TouchTarget.large + 16,
    height: TouchTarget.medium,
    borderRadius: Radius.md,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  value: {
    minWidth: 96,
    textAlign: 'center',
  },
});
