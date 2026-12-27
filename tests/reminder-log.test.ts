import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { dateKey, doneToday, getTodayItems, markDone, parseLog, undoDone } from '../src/lib/reminder-log';
import type { Reminder } from '../src/lib/reminders';

const at = (month: number, day: number, hour = 12, minute = 0) => new Date(2026, month - 1, day, hour, minute);

const make = (id: string, hour: number | null, minute = 0): Reminder => ({
  id,
  category: 'Medication',
  title: id,
  hour,
  minute,
});

describe('dateKey', () => {
  it('pads month and day', () => {
    assert.equal(dateKey(at(1, 5)), '2026-01-05');
    assert.equal(dateKey(at(12, 23)), '2026-12-23');
  });
});

describe('marking done', () => {
  it('records and removes a completion for today only', () => {
    const now = at(12, 23, 8, 12);
    let log = markDone({}, 'pill', now);
    assert.ok(doneToday(log, now).pill);
    assert.deepEqual(doneToday(log, at(12, 24, 8, 0)), {}, 'tomorrow starts fresh');

    log = undoDone(log, 'pill', now);
    assert.equal(doneToday(log, now).pill, undefined);
  });

  it('forgets days older than two weeks but keeps recent ones', () => {
    // Written on Dec 9: the log is recent enough to keep until Dec 23.
    let log = markDone({}, 'pill', at(12, 9));
    log = markDone(log, 'pill', at(12, 22));
    assert.ok(log['2026-12-09'], '13 days old on Dec 22: kept');

    log = markDone(log, 'pill', at(12, 23));
    assert.ok(log['2026-12-09'], '14 days old on Dec 23: still kept');

    log = markDone(log, 'pill', at(12, 24));
    assert.equal(log['2026-12-09'], undefined, '15 days old on Dec 24: dropped');
    assert.ok(log['2026-12-22'] && log['2026-12-23'] && log['2026-12-24']);
  });

  it('does not change the log it was given', () => {
    const original = {};
    markDone(original, 'pill', at(12, 23));
    assert.deepEqual(original, {});
  });
});

describe('parseLog', () => {
  it('keeps valid entries and drops damage', () => {
    const parsed = parseLog({
      '2026-12-23': { good: '2026-12-23T13:12:00.000Z', bad: 'not a date', worse: 5 },
      '2026-12-22': 'nonsense',
    })!;
    assert.deepEqual(Object.keys(parsed), ['2026-12-23']);
    assert.deepEqual(Object.keys(parsed['2026-12-23']), ['good']);
  });

  it('rejects things that are not a log', () => {
    assert.equal(parseLog([]), undefined);
    assert.equal(parseLog(null), undefined);
    assert.equal(parseLog('x'), undefined);
  });
});

describe('getTodayItems', () => {
  const reminders = [make('evening', 19), make('morning', 8), make('noon', 12, 30), make('untimed', null)];

  it('marks past reminders due, future ones later, and leaves out untimed ones', () => {
    const items = getTodayItems(reminders, {}, at(12, 23, 12, 45));
    const byId = Object.fromEntries(items.map((i) => [i.reminder.id, i.status]));
    assert.deepEqual(byId, { morning: 'due', noon: 'due', evening: 'later' });
  });

  it('is due at the exact minute, not a minute before', () => {
    assert.equal(getTodayItems([make('a', 8)], {}, at(12, 23, 7, 59))[0].status, 'later');
    assert.equal(getTodayItems([make('a', 8)], {}, at(12, 23, 8, 0))[0].status, 'due');
  });

  it('puts what needs doing first, then later, then done', () => {
    const now = at(12, 23, 12, 45);
    const log = markDone({}, 'morning', at(12, 23, 8, 5));
    const order = getTodayItems(reminders, log, now).map((i) => `${i.reminder.id}:${i.status}`);
    assert.deepEqual(order, ['noon:due', 'evening:later', 'morning:done']);
  });

  it('reports when it was done', () => {
    const log = markDone({}, 'morning', at(12, 23, 8, 5));
    const done = getTodayItems(reminders, log, at(12, 23, 9, 0)).find((i) => i.status === 'done')!;
    assert.equal(done.doneAt!.getHours(), 8);
    assert.equal(done.doneAt!.getMinutes(), 5);
  });

  it("does not count yesterday's completion", () => {
    const log = markDone({}, 'morning', at(12, 22, 8, 5));
    assert.equal(getTodayItems(reminders, log, at(12, 23, 9, 0)).find((i) => i.reminder.id === 'morning')!.status, 'due');
  });
});
