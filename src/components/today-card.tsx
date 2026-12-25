import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Radius, Space } from '@/constants/theme';
import { useReminders } from '@/context/reminders';
import { useTheme } from '@/context/settings';
import { useNow } from '@/hooks/use-now';
import { getTodayItems, type TodayItem } from '@/lib/reminder-log';
import { categoryIcons, formatTime } from '@/lib/reminders';

/** The most things shown on Home. The rest are on the Reminders screen. */
const MAX_ROWS = 4;

function statusText(item: TodayItem) {
  const { reminder } = item;
  const time = formatTime(reminder.hour ?? 0, reminder.minute);

  if (item.status === 'done' && item.doneAt) {
    return `Done at ${formatTime(item.doneAt.getHours(), item.doneAt.getMinutes())}`;
  }
  return item.status === 'due' ? `Due at ${time}` : `Later today, at ${time}`;
}

function TodayRow({ item }: { item: TodayItem }) {
  const theme = useTheme();
  const { markDone, undoDone } = useReminders();
  const { reminder, status } = item;
  const isMedication = reminder.category === 'Medication';

  return (
    <View
      style={[
        styles.row,
        status === 'due' && { backgroundColor: theme.surfaceSelected, borderColor: theme.primaryBorder, borderWidth: 3 },
        status !== 'due' && { borderColor: theme.border, borderWidth: 2 },
      ]}>
      <View style={styles.rowTop}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.iconCircle, { backgroundColor: theme.iconBackground }]}>
          <Icon
            name={status === 'done' ? 'check' : categoryIcons[reminder.category]}
            size={24}
            color={theme.text}
          />
        </View>
        <View style={styles.rowText}>
          <AppText variant="button" weight="bold">
            {reminder.title}
          </AppText>
          <AppText color="textSecondary">{statusText(item)}</AppText>
        </View>
      </View>

      {status === 'due' ? (
        <Button
          label={isMedication ? 'I Took It' : 'Done'}
          accessibilityLabel={`${isMedication ? 'I took it' : 'Done'}: ${reminder.title}`}
          icon="check"
          onPress={() => markDone(reminder.id)}
        />
      ) : null}

      {status === 'done' ? (
        <Button
          label="Undo"
          accessibilityLabel={`Undo: ${reminder.title}`}
          hint="Marks it as not done yet."
          icon="undo"
          variant="secondary"
          size="medium"
          onPress={() => undoDone(reminder.id)}
        />
      ) : null}
    </View>
  );
}

/**
 * What needs doing today, right on the home screen: things that are due now come first, with a
 * big button to say they are done, then what is coming later, then what has been done.
 */
export function TodayCard() {
  const { reminders, log, loaded } = useReminders();
  const now = useNow();

  if (!loaded) return null;

  const items = getTodayItems(reminders, log, now);
  const shown = items.slice(0, MAX_ROWS);
  const hidden = items.length - shown.length;
  const remaining = items.filter((item) => item.status !== 'done').length;

  return (
    <Card>
      <AppText variant="heading">Today</AppText>

      {items.length === 0 ? (
        <AppText color="textSecondary">
          Nothing planned yet. Open Reminders to add something, like taking medication.
        </AppText>
      ) : (
        <>
          <AppText color="textSecondary" accessibilityLiveRegion="polite">
            {remaining === 0
              ? 'All done for today. Well done.'
              : `${remaining} ${remaining === 1 ? 'thing' : 'things'} still to do.`}
          </AppText>
          {shown.map((item) => (
            <TodayRow key={item.reminder.id} item={item} />
          ))}
          {hidden > 0 ? (
            <AppText color="textSecondary">
              And {hidden} more. Open Reminders to see everything.
            </AppText>
          ) : null}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: Radius.md,
    padding: Space.sm + 4,
    gap: Space.sm + 4,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
});
