import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AlertsCard } from '@/components/alerts-card';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';
import { OptionGroup } from '@/components/ui/option-group';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { TimePicker } from '@/components/ui/time-picker';
import { Space } from '@/constants/theme';
import { useReminders } from '@/context/reminders';
import { useTheme } from '@/context/settings';
import {
  categoryIcons,
  describeTime,
  reminderCategories,
  sortReminders,
  type Reminder,
  type ReminderCategory,
  type ReminderDraft,
} from '@/lib/reminders';

const DEFAULT_HOUR = 8;

const emptyDraft: ReminderDraft = { category: 'Medication', title: '', hour: DEFAULT_HOUR, minute: 0 };
const categoryOptions = reminderCategories.map((category) => ({ value: category, label: category }));

function ReminderCard({ reminder, onEdit }: { reminder: Reminder; onEdit: () => void }) {
  const theme = useTheme();

  return (
    <Card accessibilityLabel={`${reminder.title}, ${describeTime(reminder)}`}>
      <View style={styles.identity}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.iconCircle, { backgroundColor: theme.iconBackground }]}>
          <Icon name={categoryIcons[reminder.category]} size={30} color={theme.text} />
        </View>
        <View style={styles.identityText}>
          <AppText variant="heading">{reminder.title}</AppText>
          <AppText color={reminder.hour === null ? 'dangerText' : 'textSecondary'}>
            {describeTime(reminder)}
          </AppText>
        </View>
      </View>

      <Button
        label="Edit"
        accessibilityLabel={`Edit ${reminder.title}`}
        icon="edit"
        variant="secondary"
        size="medium"
        onPress={onEdit}
      />
    </Card>
  );
}

export default function RemindersScreen() {
  const { reminders, loaded, saveError, addReminder, updateReminder, deleteReminder } = useReminders();

  // 'new' while adding, a reminder's id while editing, null when the form is closed.
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReminderDraft>(emptyDraft);
  const [titleError, setTitleError] = useState<string | undefined>();
  const [deleting, setDeleting] = useState<Reminder | null>(null);

  const sortedReminders = sortReminders(reminders);

  const openAdd = () => {
    setDraft(emptyDraft);
    setTitleError(undefined);
    setEditing('new');
  };

  const openEdit = (reminder: Reminder) => {
    setDraft({
      category: reminder.category,
      title: reminder.title,
      // A reminder with no time yet starts the picker at a sensible morning time.
      hour: reminder.hour ?? DEFAULT_HOUR,
      minute: reminder.minute,
    });
    setTitleError(undefined);
    setEditing(reminder.id);
  };

  const closeForm = () => setEditing(null);

  const handleSave = () => {
    const title = draft.title.trim();

    if (!title) {
      setTitleError('Please enter a name for this reminder.');
      return;
    }

    const saved = { ...draft, title };

    if (editing === 'new') {
      addReminder(saved);
    } else if (editing) {
      updateReminder(editing, saved);
    }

    closeForm();
  };

  const askToDelete = () => {
    const reminder = reminders.find((item) => item.id === editing);
    if (!reminder) return;
    // Close the form first: two pop-ups cannot be open at the same time.
    setEditing(null);
    setDeleting(reminder);
  };

  const confirmDelete = () => {
    if (deleting) deleteReminder(deleting.id);
    setDeleting(null);
  };

  return (
    <Screen title="Reminders" subtitle="Things to remember each day." icon="calendar">
      {saveError ? (
        <AppText color="dangerText" accessibilityLiveRegion="polite">
          Bloom could not save your changes. Please try again.
        </AppText>
      ) : null}

      <AlertsCard />

      {loaded && sortedReminders.length === 0 ? (
        <EmptyState
          title="No reminders yet"
          message="Add a reminder for things like taking medication or going for a walk."
        />
      ) : null}

      {sortedReminders.map((reminder, index) => (
        <StaggeredCard key={reminder.id} delay={index * 70}>
          <ReminderCard reminder={reminder} onEdit={() => openEdit(reminder)} />
        </StaggeredCard>
      ))}

      <Button
        label="Add Reminder"
        icon="add"
        variant={sortedReminders.length === 0 ? 'primary' : 'secondary'}
        hint="Opens a form to add a new reminder."
        onPress={openAdd}
      />

      <Dialog
        visible={editing !== null}
        title={editing === 'new' ? 'Add Reminder' : 'Edit Reminder'}
        onRequestClose={closeForm}>
        <Field
          label="What should we remind you about?"
          value={draft.title}
          onChangeText={(text) => {
            setDraft((current) => ({ ...current, title: text }));
            setTitleError(undefined);
          }}
          placeholder="Morning medication"
          error={titleError}
          autoCapitalize="sentences"
        />

        <View style={styles.group}>
          <AppText variant="label">What time each day?</AppText>
          <TimePicker
            hour={draft.hour ?? DEFAULT_HOUR}
            minute={draft.minute}
            onChange={({ hour, minute }) => setDraft((current) => ({ ...current, hour, minute }))}
          />
        </View>

        <View style={styles.group}>
          <AppText variant="label">What kind of reminder is it?</AppText>
          <OptionGroup<ReminderCategory>
            label="Kind of reminder"
            options={categoryOptions}
            value={draft.category}
            onChange={(category) => setDraft((current) => ({ ...current, category }))}
          />
        </View>

        <Button label="Save" icon="check" onPress={handleSave} />
        <Button label="Cancel" variant="secondary" onPress={closeForm} />
        {editing !== 'new' ? (
          <Button label="Delete This Reminder" variant="dangerOutline" icon="trash" onPress={askToDelete} />
        ) : null}
      </Dialog>

      <ConfirmDialog
        visible={deleting !== null}
        title="Delete this reminder?"
        message={`"${deleting?.title ?? 'This reminder'}" will be removed and you will no longer get alerts for it. You can add it again later.`}
        confirmLabel="Yes, Delete"
        cancelLabel="No, Keep It"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: {
    flex: 1,
  },
  group: {
    gap: Space.sm,
  },
});
