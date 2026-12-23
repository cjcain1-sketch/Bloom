import type { IconName } from '@/components/ui/icon';

export const REMINDERS_STORAGE_KEY = '@bloom:reminders';

export const reminderCategories = ['Medication', 'Exercise', 'Water', 'Family', 'Other'] as const;
export type ReminderCategory = (typeof reminderCategories)[number];

export type Reminder = {
  id: string;
  category: ReminderCategory;
  title: string;
  /** What the person typed, e.g. "8:00 AM" or "Every 2 Hours". */
  time: string;
};

export const categoryIcons: Record<ReminderCategory, IconName> = {
  Medication: 'medication',
  Exercise: 'walk',
  Water: 'water',
  Family: 'family',
  Other: 'note',
};

export function createReminderId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Minutes after midnight for times like "8:00 AM". Anything else sorts to the end of the day. */
function minutesOfDay(time: string) {
  const match = time.trim().toUpperCase().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;

  let hour = Number(match[1]) % 12;
  if (match[3] === 'PM') hour += 12;

  return hour * 60 + Number(match[2]);
}

export function sortReminders(reminders: Reminder[]) {
  return [...reminders].sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time));
}

/** Reads saved reminders, including ones saved by earlier versions of Bloom that had no id. */
export function parseReminders(raw: unknown): Reminder[] | undefined {
  if (!Array.isArray(raw)) return undefined;

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : createReminderId(),
      category: reminderCategories.find((category) => category === item.category) ?? 'Other',
      title: typeof item.title === 'string' ? item.title : '',
      time: typeof item.time === 'string' ? item.time : '',
    }))
    .filter((reminder) => reminder.title.trim() !== '');
}
