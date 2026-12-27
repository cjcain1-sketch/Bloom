import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CONTACTS_STORAGE_KEY, parseContacts } from '../src/lib/contacts';
import { MEDICAL_PROFILE_STORAGE_KEY, parseMedicalProfile, type KeyValueStore } from '../src/lib/medical';
import {
  PRACTICE_PREFIX,
  practiceContacts,
  practiceKey,
  practiceReminders,
  seedPracticeData,
} from '../src/lib/practice';
import { REMINDER_LOG_STORAGE_KEY } from '../src/lib/reminder-log';
import { REMINDERS_STORAGE_KEY, parseReminders } from '../src/lib/reminders';

function recordingStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const touched: string[] = [];
  const store: KeyValueStore & { data: Map<string, string>; touched: string[] } = {
    data,
    touched,
    async getItem(key) {
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      touched.push(key);
      data.set(key, value);
    },
    async removeItem(key) {
      touched.push(key);
      data.delete(key);
    },
  };
  return store;
}

describe('practice keys', () => {
  it('keep storage key characters that secure storage allows', () => {
    assert.match(practiceKey(MEDICAL_PROFILE_STORAGE_KEY), /^[A-Za-z0-9._-]+$/);
    assert.equal(practiceKey('x'), `${PRACTICE_PREFIX}x`);
  });
});

describe('practice sample data', () => {
  it('is valid, so the app reads it back unchanged', () => {
    assert.deepEqual(parseContacts(JSON.parse(JSON.stringify(practiceContacts))), practiceContacts);
    assert.deepEqual(parseReminders(JSON.parse(JSON.stringify(practiceReminders))), practiceReminders);
  });

  it('uses only reserved fictional phone numbers, so a call can never reach a real person', () => {
    for (const contact of practiceContacts) {
      assert.match(contact.phoneNumber, /^416-555-01\d\d$/, contact.name);
    }
  });

  it('has someone to call in an emergency and a spread of reminder times', () => {
    assert.ok(practiceContacts.some((c) => c.emergency));
    assert.ok(practiceContacts.some((c) => !c.emergency));
    const hours = practiceReminders.map((r) => r.hour);
    assert.ok(Math.min(...(hours as number[])) <= 9 && Math.max(...(hours as number[])) >= 18);
  });
});

describe('seedPracticeData', () => {
  it('writes the sample under practice keys only, and never touches real keys', async () => {
    const plain = recordingStore({
      [CONTACTS_STORAGE_KEY]: 'REAL CONTACTS',
      [REMINDERS_STORAGE_KEY]: 'REAL REMINDERS',
      [REMINDER_LOG_STORAGE_KEY]: 'REAL LOG',
    });
    const secure = recordingStore({ [MEDICAL_PROFILE_STORAGE_KEY]: 'REAL MEDICAL' });

    await seedPracticeData(plain, secure);

    for (const key of [...plain.touched, ...secure.touched]) {
      assert.ok(key.startsWith(PRACTICE_PREFIX), `touched a real key: ${key}`);
    }
    assert.equal(plain.data.get(CONTACTS_STORAGE_KEY), 'REAL CONTACTS');
    assert.equal(plain.data.get(REMINDERS_STORAGE_KEY), 'REAL REMINDERS');
    assert.equal(plain.data.get(REMINDER_LOG_STORAGE_KEY), 'REAL LOG');
    assert.equal(secure.data.get(MEDICAL_PROFILE_STORAGE_KEY), 'REAL MEDICAL');
  });

  it('stores a readable sample of each kind', async () => {
    const plain = recordingStore();
    const secure = recordingStore();
    await seedPracticeData(plain, secure);

    assert.equal(parseContacts(JSON.parse(plain.data.get(practiceKey(CONTACTS_STORAGE_KEY))!))?.length, practiceContacts.length);
    assert.equal(parseReminders(JSON.parse(plain.data.get(practiceKey(REMINDERS_STORAGE_KEY))!))?.length, practiceReminders.length);
    const medical = parseMedicalProfile(JSON.parse(secure.data.get(practiceKey(MEDICAL_PROFILE_STORAGE_KEY))!));
    assert.equal(medical?.fullName, 'Pat Practice');
  });

  it('resets: clears edits, and forgets what was ticked off', async () => {
    const plain = recordingStore({
      [practiceKey(CONTACTS_STORAGE_KEY)]: JSON.stringify([{ id: 'x', name: 'Someone added', phoneNumber: '1', emergency: false }]),
      [practiceKey(REMINDER_LOG_STORAGE_KEY)]: '{"2026-12-27":{"practice-morning":"2026-12-27T13:00:00.000Z"}}',
    });
    await seedPracticeData(plain, recordingStore());

    const contacts = parseContacts(JSON.parse(plain.data.get(practiceKey(CONTACTS_STORAGE_KEY))!))!;
    assert.deepEqual(contacts.map((c) => c.name), practiceContacts.map((c) => c.name));
    assert.equal(plain.data.has(practiceKey(REMINDER_LOG_STORAGE_KEY)), false);
  });
});
