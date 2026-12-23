import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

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
import { Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';
import { usePersistentState } from '@/hooks/use-persistent-state';
import {
  REMINDERS_STORAGE_KEY,
  categoryIcons,
  createReminderId,
  parseReminders,
  reminderCategories,
  sortReminders,
  type Reminder,
  type ReminderCategory,
} from '@/lib/reminders';

type Draft = Omit<Reminder, 'id'>;
type FormErrors = { title?: string; time?: string };

const emptyDraft: Draft = { category: 'Medication', title: '', time: '' };
const categoryOptions = reminderCategories.map((category) => ({ value: category, label: category }));

function ReminderCard({ reminder, onEdit }: { reminder: Reminder; onEdit: () => void }) {
  const theme = useTheme();

  return (
    <Card accessibilityLabel={`${reminder.title}, ${reminder.time}`}>
      <View style={styles.identity}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.iconCircle, { backgroundColor: theme.iconBackground }]}>
          <Icon name={categoryIcons[reminder.category]} size={30} color={theme.text} />
        </View>
        <View style={styles.identityText}>
          <AppText variant="heading">{reminder.title}</AppText>
          <AppText color="textSecondary">{reminder.time}</AppText>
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
  const {
    value: reminders,
    setValue: setReminders,
    loaded,
    saveError,
  } = usePersistentState<Reminder[]>(REMINDERS_STORAGE_KEY, [], { parse: parseReminders });

  // 'new' while adding, a reminder's id while editing, null when the form is closed.
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleting, setDeleting] = useState<Reminder | null>(null);

  const sortedReminders = sortReminders(reminders);

  const openAdd = () => {
    setDraft(emptyDraft);
    setErrors({});
    setEditing('new');
  };

  const openEdit = (reminder: Reminder) => {
    setDraft({ category: reminder.category, title: reminder.title, time: reminder.time });
    setErrors({});
    setEditing(reminder.id);
  };

  const closeForm = () => setEditing(null);

  const handleSave = () => {
    const title = draft.title.trim();
    const time = draft.time.trim();
    const nextErrors: FormErrors = {};

    if (!title) nextErrors.title = 'Please enter a name for this reminder.';
    if (!time) nextErrors.time = 'Please enter a time.';

    if (nextErrors.title || nextErrors.time) {
      setErrors(nextErrors);
      return;
    }

    if (editing === 'new') {
      setReminders((current) => [...current, { id: createReminderId(), category: draft.category, title, time }]);
    } else {
      setReminders((current) =>
        current.map((reminder) =>
          reminder.id === editing ? { ...reminder, category: draft.category, title, time } : reminder,
        ),
      );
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
    if (deleting) {
      setReminders((current) => current.filter((reminder) => reminder.id !== deleting.id));
    }
    setDeleting(null);
  };

  return (
    <Screen title="Reminders" subtitle="Things to remember today." icon="calendar">
      {saveError ? (
        <AppText color="dangerText" accessibilityLiveRegion="polite">
          Bloom could not save your changes. Please try again.
        </AppText>
      ) : null}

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
            setErrors((current) => ({ ...current, title: undefined }));
          }}
          placeholder="Take morning medication"
          error={errors.title}
          autoCapitalize="sentences"
        />
        <Field
          label="What time?"
          value={draft.time}
          onChangeText={(text) => {
            setDraft((current) => ({ ...current, time: text }));
            setErrors((current) => ({ ...current, time: undefined }));
          }}
          placeholder="8:00 AM"
          helper="For example: 8:00 AM or 7:30 PM."
          error={errors.time}
          autoCapitalize="characters"
        />
        <View style={styles.categoryGroup}>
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
        message={`"${deleting?.title ?? 'This reminder'}" will be removed. You can add it again later.`}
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
  categoryGroup: {
    gap: Space.sm,
  },
});
