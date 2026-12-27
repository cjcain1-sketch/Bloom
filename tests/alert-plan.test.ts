import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FOLLOW_UP_DELAYS_MINUTES, MAX_SCHEDULED_ALERTS, planAlerts, type PlannedAlert } from '../src/lib/alert-plan';
import type { Reminder } from '../src/lib/reminders';

const at = (month: number, day: number, hour = 12, minute = 0, second = 0) =>
  new Date(2026, month - 1, day, hour, minute, second);

const make = (id: string, hour: number | null, minute = 0): Reminder => ({
  id,
  category: 'Medication',
  title: `Reminder ${id}`,
  hour,
  minute,
});

const none = new Set<string>();
const daily = (plan: PlannedAlert[]) => plan.filter((a) => a.kind === 'daily');
const followUps = (plan: PlannedAlert[]) => plan.filter((a) => a.kind === 'follow-up');
const when = (a: PlannedAlert) => (a.trigger.type === 'date' ? a.trigger.date : null)!;

describe('daily alerts', () => {
  it('schedules one repeating alert per reminder that has a time', () => {
    const plan = planAlerts([make('a', 8), make('b', 19, 30), make('c', null)], none, at(12, 23, 6));
    const dailies = daily(plan);

    assert.equal(dailies.length, 2);
    assert.deepEqual(dailies[0].trigger, { type: 'daily', hour: 8, minute: 0 });
    assert.deepEqual(dailies[1].trigger, { type: 'daily', hour: 19, minute: 30 });
    assert.ok(plan.every((a) => a.reminderId !== 'c'), 'untimed reminder gets nothing');
  });

  it('is still scheduled when the reminder was already done today', () => {
    const plan = planAlerts([make('a', 8)], new Set(['a']), at(12, 23, 9));
    assert.equal(daily(plan).length, 1);
  });

  it('says the reminder name and time in plain words', () => {
    const [alert] = daily(planAlerts([make('a', 13, 5)], none, at(12, 23, 6)));
    assert.equal(alert.title, 'Reminder a');
    assert.match(alert.body, /1:05 PM/);
  });
});

describe('follow-ups', () => {
  it('schedules today and tomorrow, skipping times already past', () => {
    // Reminder at 8:00; it is 8:30. The 8:20 follow-up has gone, 9:00 has not.
    const followUpTimes = followUps(planAlerts([make('a', 8)], none, at(12, 23, 8, 30))).map((a) =>
      when(a).toISOString(),
    );

    assert.deepEqual(followUpTimes, [
      at(12, 23, 9, 0).toISOString(),
      at(12, 24, 8, 20).toISOString(),
      at(12, 24, 9, 0).toISOString(),
    ]);
  });

  it('uses the configured delays', () => {
    const times = followUps(planAlerts([make('a', 8)], none, at(12, 23, 6))).map((a) => when(a).getTime());
    const base = at(12, 23, 8).getTime();
    assert.ok(FOLLOW_UP_DELAYS_MINUTES.every((m) => times.includes(base + m * 60_000)));
  });

  it("cancels the rest of today's follow-ups once done, but keeps tomorrow's", () => {
    const plan = planAlerts([make('a', 8)], new Set(['a']), at(12, 23, 8, 5));
    const dates = followUps(plan).map((a) => when(a).getDate());

    assert.ok(dates.length > 0);
    assert.ok(dates.every((d) => d === 24), 'only tomorrow remains');
  });

  it('only cancels for the reminder that was done', () => {
    const plan = planAlerts([make('a', 8), make('b', 8, 30)], new Set(['a']), at(12, 23, 8, 5));
    const todays = followUps(plan).filter((a) => when(a).getDate() === 23);
    assert.ok(todays.length > 0 && todays.every((a) => a.reminderId === 'b'));
  });

  it('skips an alert that would be due in under 30 seconds', () => {
    // 8:19:45 and the first follow-up is at 8:20:00, only 15 seconds away.
    const plan = followUps(planAlerts([make('a', 8)], none, at(12, 23, 8, 19, 45)));
    assert.ok(plan.every((a) => when(a).getTime() - at(12, 23, 8, 19, 45).getTime() >= 30_000));
    assert.ok(!plan.some((a) => when(a).getTime() === at(12, 23, 8, 20).getTime()));
  });

  it('never schedules anything in the past', () => {
    const now = at(12, 23, 23, 0);
    const plan = planAlerts([make('a', 6), make('b', 12), make('c', 22, 45)], none, now);
    assert.ok(followUps(plan).every((a) => when(a).getTime() > now.getTime()));
  });

  it('carries a late-night reminder over midnight to the right day', () => {
    const plan = followUps(planAlerts([make('late', 23, 50)], none, at(12, 23, 23, 0)));
    const first = when(plan[0]);

    assert.equal(first.getDate(), 24);
    assert.equal(first.getHours(), 0);
    assert.equal(first.getMinutes(), 10);
  });
});

describe('the 64-alert limit', () => {
  const many = (count: number) => Array.from({ length: count }, (_, i) => make(`r${i}`, 6 + (i % 14), (i * 7) % 60));

  it('never plans more alerts than the cap', () => {
    for (const count of [1, 5, 12, 25, 40, 80]) {
      const plan = planAlerts(many(count), none, at(12, 23, 5));
      assert.ok(plan.length <= MAX_SCHEDULED_ALERTS, `${count} reminders gave ${plan.length} alerts`);
    }
  });

  it('keeps every daily alert before any follow-up', () => {
    const plan = planAlerts(many(40), none, at(12, 23, 5));
    assert.equal(daily(plan).length, 40);
    assert.equal(followUps(plan).length, MAX_SCHEDULED_ALERTS - 40);
  });

  it('drops the furthest-away follow-ups first', () => {
    const plan = planAlerts(many(40), none, at(12, 23, 5));
    const kept = followUps(plan).map((a) => when(a).getTime());
    assert.deepEqual(kept, [...kept].sort((a, b) => a - b));
    assert.ok(kept.every((t) => new Date(t).getDate() === 23), 'the room goes to today first');
  });
});

describe('ids', () => {
  it('are unique, so one alert never replaces another', () => {
    const plan = planAlerts([make('a', 8), make('b', 8), make('c', 9)], none, at(12, 23, 5));
    assert.equal(new Set(plan.map((a) => a.id)).size, plan.length);
  });
});
