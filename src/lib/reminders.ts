import type { IconName } from '@/components/ui/icon';

export const REMINDERS_STORAGE_KEY = '@bloom:reminders';

export const reminderCategories = ['Medication', 'Exercise', 'Water', 'Family', 'Other'] as const;
export type ReminderCategory = (typeof reminderCategories)[number];

export type Reminder = {
  id: string;
  category: ReminderCategory;
  title: string;
  /** Hour of the day, 0 to 23. null if no alert time has been chosen yet. */
  hour: number | null;
  minute: number;
  /**
   * What an older version of Bloom saved as the time, such as "Every 2 Hours".
   * Only used to remind the person what it was until they choose a time.
   */
  legacyTime?: string;
};

/** What the form edits: everything about a reminder except the things Bloom manages itself. */
export type ReminderDraft = Pick<Reminder, 'category' | 'title' | 'hour' | 'minute'>;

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

export type Period = 'AM' | 'PM';

/** 0-23 into the 1-12 and AM/PM that people say out loud. */
export function to12Hour(hour: number): { hour12: number; period: Period } {
  return { hour12: hour % 12 === 0 ? 12 : hour % 12, period: hour >= 12 ? 'PM' : 'AM' };
}

/** The reverse of to12Hour. 12 AM is midnight (0) and 12 PM is noon (12). */
export function to24Hour(hour12: number, period: Period) {
  return (hour12 % 12) + (period === 'PM' ? 12 : 0);
}

export function formatTime(hour: number, minute: number) {
  const { hour12, period } = to12Hour(hour);
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

/** Reads times typed by older versions of Bloom, like "8:00 AM". Anything else gives null. */
export function parseLegacyTime(time: string): { hour: number; minute: number } | null {
  const match = time.trim().toUpperCase().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (!match) return null;

  const hour12 = Number(match[1]);
  const minute = Number(match[2]);
  if (hour12 < 1 || hour12 > 12 || minute > 59) return null;

  return { hour: to24Hour(hour12, match[3] as Period), minute };
}

export function minutesOfDay(reminder: Pick<Reminder, 'hour' | 'minute'>) {
  return reminder.hour === null ? Number.MAX_SAFE_INTEGER : reminder.hour * 60 + reminder.minute;
}

/** Earliest first. Reminders with no time yet go at the end. */
export function sortReminders(reminders: Reminder[]) {
  return [...reminders].sort((a, b) => minutesOfDay(a) - minutesOfDay(b));
}

/** The time as shown on a card: "8:00 AM", the old text if there is one, or a nudge to choose a time. */
export function describeTime(reminder: Reminder) {
  if (reminder.hour !== null) return formatTime(reminder.hour, reminder.minute);
  if (reminder.legacyTime) return `${reminder.legacyTime} (choose a time to get alerts)`;
  return 'No time chosen yet';
}

function isWholeNumber(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

/** Reads saved reminders, including ones saved by earlier versions of Bloom. */
export function parseReminders(raw: unknown): Reminder[] | undefined {
  if (!Array.isArray(raw)) return undefined;

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item): Reminder => {
      const base = {
        id: typeof item.id === 'string' && item.id ? item.id : createReminderId(),
        category: reminderCategories.find((category) => category === item.category) ?? 'Other',
        title: typeof item.title === 'string' ? item.title : '',
      };

      if (isWholeNumber(item.hour, 0, 23) && isWholeNumber(item.minute, 0, 59)) {
        return { ...base, hour: item.hour, minute: item.minute };
      }

      // Saved by an older version, which kept the time as text.
      const legacyText = typeof item.time === 'string' ? item.time.trim() : '';
      const parsed = parseLegacyTime(legacyText);
      if (parsed) return { ...base, hour: parsed.hour, minute: parsed.minute };

      return { ...base, hour: null, minute: 0, ...(legacyText ? { legacyTime: legacyText } : {}) };
    })
    .filter((reminder) => reminder.title.trim() !== '');
}
