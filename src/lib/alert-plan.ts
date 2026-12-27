import { formatTime, type Reminder } from './reminders';

/**
 * How Bloom decides which phone alerts to schedule. This is plain logic with no phone
 * features in it, so it can be tested on its own (see /tests).
 *
 * Each reminder with a time gets:
 *  - one DAILY alert at its time. The phone repeats this every day by itself, so it keeps
 *    working even if Bloom is never opened again.
 *  - two gentle follow-ups after it, if the reminder has not been marked done. These are
 *    one-off alerts for today and tomorrow. They are re-planned every time Bloom opens or
 *    something is marked done, so marking it done cancels the rest of today's follow-ups.
 */

/** Minutes after the reminder time that a follow-up arrives. */
export const FOLLOW_UP_DELAYS_MINUTES = [20, 60];

/** iPhones keep at most 64 scheduled alerts, so stay safely below that. */
export const MAX_SCHEDULED_ALERTS = 60;

/** An alert due in less than this long is skipped: the phone refuses times in the past. */
const MIN_LEAD_MS = 30_000;

export type PlannedAlert = {
  id: string;
  reminderId: string;
  title: string;
  body: string;
  kind: 'daily' | 'follow-up';
  trigger: { type: 'daily'; hour: number; minute: number } | { type: 'date'; date: Date };
};

export function planAlerts(reminders: Reminder[], doneTodayIds: ReadonlySet<string>, now: Date): PlannedAlert[] {
  const daily: PlannedAlert[] = [];
  const followUps: PlannedAlert[] = [];

  for (const reminder of reminders) {
    if (reminder.hour === null) continue;

    const time = formatTime(reminder.hour, reminder.minute);

    daily.push({
      id: `${reminder.id}-daily`,
      reminderId: reminder.id,
      title: reminder.title,
      body: `It's ${time}. Open Bloom to mark it done.`,
      kind: 'daily',
      trigger: { type: 'daily', hour: reminder.hour, minute: reminder.minute },
    });

    for (const dayOffset of [0, 1]) {
      // Already done today? Then no more follow-ups today.
      if (dayOffset === 0 && doneTodayIds.has(reminder.id)) continue;

      for (const delay of FOLLOW_UP_DELAYS_MINUTES) {
        const date = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + dayOffset,
          reminder.hour,
          reminder.minute + delay,
        );
        if (date.getTime() - now.getTime() < MIN_LEAD_MS) continue;

        followUps.push({
          id: `${reminder.id}-followup-${dayOffset}-${delay}`,
          reminderId: reminder.id,
          title: reminder.title,
          body: `Still to do. This was due at ${time}. Open Bloom to mark it done.`,
          kind: 'follow-up',
          trigger: { type: 'date', date },
        });
      }
    }
  }

  // The daily alerts matter most, so they are kept first. Follow-ups fill whatever room is
  // left, soonest first.
  const keptDaily = daily.slice(0, MAX_SCHEDULED_ALERTS);
  const room = MAX_SCHEDULED_ALERTS - keptDaily.length;
  const keptFollowUps = followUps
    .sort((a, b) => dateOf(a).getTime() - dateOf(b).getTime())
    .slice(0, room);

  return [...keptDaily, ...keptFollowUps];
}

function dateOf(alert: PlannedAlert) {
  return alert.trigger.type === 'date' ? alert.trigger.date : new Date(0);
}
