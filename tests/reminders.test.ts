import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  describeTime,
  formatTime,
  parseLegacyTime,
  parseReminders,
  sortReminders,
  to12Hour,
  to24Hour,
  type Reminder,
} from '../src/lib/reminders';

describe('12 and 24 hour clocks', () => {
  it('round-trips every hour of the day', () => {
    for (let hour = 0; hour < 24; hour++) {
      const { hour12, period } = to12Hour(hour);
      assert.equal(to24Hour(hour12, period), hour, `hour ${hour}`);
    }
  });

  it('treats 12 AM as midnight and 12 PM as noon', () => {
    assert.equal(to24Hour(12, 'AM'), 0);
    assert.equal(to24Hour(12, 'PM'), 12);
    assert.deepEqual(to12Hour(0), { hour12: 12, period: 'AM' });
    assert.deepEqual(to12Hour(12), { hour12: 12, period: 'PM' });
  });

  it('formats times the way people say them', () => {
    assert.equal(formatTime(0, 5), '12:05 AM');
    assert.equal(formatTime(8, 0), '8:00 AM');
    assert.equal(formatTime(13, 30), '1:30 PM');
    assert.equal(formatTime(23, 59), '11:59 PM');
  });
});

describe('parseLegacyTime', () => {
  it('reads times typed by older versions', () => {
    assert.deepEqual(parseLegacyTime('8:00 AM'), { hour: 8, minute: 0 });
    assert.deepEqual(parseLegacyTime('7:30pm'), { hour: 19, minute: 30 });
    assert.deepEqual(parseLegacyTime(' 12:00 AM '), { hour: 0, minute: 0 });
    assert.deepEqual(parseLegacyTime('12:30 PM'), { hour: 12, minute: 30 });
  });

  it('rejects anything that is not a clock time', () => {
    assert.equal(parseLegacyTime('Every 2 Hours'), null);
    assert.equal(parseLegacyTime('13:00 PM'), null);
    assert.equal(parseLegacyTime('0:30 AM'), null);
    assert.equal(parseLegacyTime('8:75 AM'), null);
    assert.equal(parseLegacyTime(''), null);
  });
});

describe('parseReminders', () => {
  it('upgrades reminders saved by the first version (no id, text time)', () => {
    const result = parseReminders([
      { category: 'Medication', title: 'Take Morning Medication', time: '8:00 AM' },
      { category: 'Water', title: 'Drink Water', time: 'Every 2 Hours' },
    ])!;

    assert.equal(result.length, 2);
    assert.ok(result[0].id && result[1].id && result[0].id !== result[1].id);
    assert.equal(result[0].hour, 8);
    assert.equal(result[0].minute, 0);
    assert.equal(result[1].hour, null);
    assert.equal(result[1].legacyTime, 'Every 2 Hours');
  });

  it('keeps reminders saved in the new format unchanged', () => {
    const saved = [{ id: 'a1', category: 'Family', title: 'Call Maria', hour: 19, minute: 15 }];
    assert.deepEqual(parseReminders(saved), saved);
  });

  it('falls back to the text time if the numbers are damaged', () => {
    const [reminder] = parseReminders([{ id: 'x', title: 'Walk', hour: 99, minute: 'soon', time: '10:00 AM' }])!;
    assert.equal(reminder.hour, 10);
  });

  it('drops reminders with no title and fixes unknown categories', () => {
    const result = parseReminders([
      { id: 'a', title: '   ', hour: 8, minute: 0 },
      { id: 'b', title: 'Stretch', category: 'Yoga', hour: 8, minute: 0 },
    ])!;
    assert.equal(result.length, 1);
    assert.equal(result[0].category, 'Other');
  });

  it('ignores data that is not a list', () => {
    assert.equal(parseReminders({}), undefined);
    assert.equal(parseReminders('nope'), undefined);
    assert.equal(parseReminders(null), undefined);
  });
});

describe('sorting and describing', () => {
  const make = (id: string, hour: number | null, minute = 0): Reminder => ({
    id,
    category: 'Other',
    title: id,
    hour,
    minute,
  });

  it('sorts earliest first with untimed reminders last', () => {
    const sorted = sortReminders([make('c', null), make('b', 19, 30), make('a', 8), make('d', 19, 5)]);
    assert.deepEqual(
      sorted.map((r) => r.id),
      ['a', 'd', 'b', 'c'],
    );
  });

  it('describes the time shown on a card', () => {
    assert.equal(describeTime(make('a', 8)), '8:00 AM');
    assert.equal(describeTime(make('a', null)), 'No time chosen yet');
    assert.match(describeTime({ ...make('a', null), legacyTime: 'Every 2 Hours' }), /Every 2 Hours/);
  });
});
