import { minutesOfDay, type Reminder } from './reminders';

export const REMINDER_LOG_STORAGE_KEY = '@bloom:reminderLog';

/** Which reminders were marked done, by day: { "2026-12-23": { "<reminder id>": "<ISO time>" } }. */
export type ReminderLog = Record<string, Record<string, string>>;

const DAYS_TO_KEEP = 14;

/** Today's date in the phone's own time zone, like "2026-12-23". */
export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseLog(raw: unknown): ReminderLog | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;

  const log: ReminderLog = {};

  for (const [day, entries] of Object.entries(raw)) {
    if (typeof entries !== 'object' || entries === null || Array.isArray(entries)) continue;

    const valid = Object.entries(entries).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && !Number.isNaN(Date.parse(entry[1])),
    );
    if (valid.length > 0) log[day] = Object.fromEntries(valid);
  }

  return log;
}

/** Forgets days older than two weeks, so the log never grows without limit. */
function prune(log: ReminderLog, now: Date): ReminderLog {
  const oldest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - DAYS_TO_KEEP);
  const cutoff = dateKey(oldest);

  return Object.fromEntries(Object.entries(log).filter(([day]) => day >= cutoff));
}

export function markDone(log: ReminderLog, reminderId: string, now: Date): ReminderLog {
  const key = dateKey(now);
  return prune({ ...log, [key]: { ...log[key], [reminderId]: now.toISOString() } }, now);
}

export function undoDone(log: ReminderLog, reminderId: string, now: Date): ReminderLog {
  const key = dateKey(now);
  const { [reminderId]: _removed, ...rest } = log[key] ?? {};
  return prune({ ...log, [key]: rest }, now);
}

/** Reminder id -> ISO time it was marked done, for today only. */
export function doneToday(log: ReminderLog, now: Date) {
  return log[dateKey(now)] ?? {};
}

export type TodayStatus = 'due' | 'later' | 'done';

export type TodayItem = {
  reminder: Reminder;
  status: TodayStatus;
  /** When it was marked done, if it was. */
  doneAt?: Date;
};

const statusOrder: Record<TodayStatus, number> = { due: 0, later: 1, done: 2 };

/**
 * What the Today list shows. A reminder is "due" once its time has come and it hasn't been
 * marked done, "later" before then, and "done" once marked. Things that need doing come first.
 * Reminders without a time have no place on today's list.
 */
export function getTodayItems(reminders: Reminder[], log: ReminderLog, now: Date): TodayItem[] {
  const done = doneToday(log, now);
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  return reminders
    .filter((reminder) => reminder.hour !== null)
    .map((reminder): TodayItem => {
      const doneTime = done[reminder.id];
      if (doneTime) return { reminder, status: 'done', doneAt: new Date(doneTime) };
      return { reminder, status: minutesOfDay(reminder) <= minutesNow ? 'due' : 'later' };
    })
    .sort(
      (a, b) =>
        statusOrder[a.status] - statusOrder[b.status] || minutesOfDay(a.reminder) - minutesOfDay(b.reminder),
    );
}
