import { CONTACTS_STORAGE_KEY, type Contact } from './contacts';
import { MEDICAL_PROFILE_STORAGE_KEY, type KeyValueStore, type MedicalProfile } from './medical';
import { REMINDER_LOG_STORAGE_KEY } from './reminder-log';
import { REMINDERS_STORAGE_KEY, type Reminder } from './reminders';

/**
 * Practice Mode: a safe way to try Bloom, for example while showing it to residents.
 * It keeps its own copy of everything under keys that start with "practice.", so real
 * information is never read, changed or shown, and it never places a real phone call.
 */
export const PRACTICE_PREFIX = 'practice.';

export function practiceKey(key: string) {
  return `${PRACTICE_PREFIX}${key}`;
}

/** Numbers 555-0100 to 555-0199 are set aside for fiction, so they never reach a real person. */
export const practiceContacts: Contact[] = [
  { id: 'practice-anna', name: 'Anna', relationship: 'Daughter', phoneNumber: '416-555-0101', emergency: true },
  { id: 'practice-sam', name: 'Sam', relationship: 'Grandson', phoneNumber: '416-555-0102', emergency: true },
  { id: 'practice-dr-lee', name: 'Dr. Lee', relationship: 'Family doctor', phoneNumber: '416-555-0103', emergency: false },
  { id: 'practice-margaret', name: 'Margaret', relationship: 'Friend', phoneNumber: '416-555-0104', emergency: false },
];

/** Spread across the day, so Today has something due and something coming up at almost any hour. */
export const practiceReminders: Reminder[] = [
  { id: 'practice-morning', category: 'Medication', title: 'Morning medication', hour: 8, minute: 0 },
  { id: 'practice-water', category: 'Water', title: 'Drink a glass of water', hour: 11, minute: 0 },
  { id: 'practice-call', category: 'Family', title: 'Phone Anna', hour: 17, minute: 0 },
  { id: 'practice-evening', category: 'Medication', title: 'Evening medication', hour: 20, minute: 0 },
];

export const practiceMedicalProfile: MedicalProfile = {
  fullName: 'Pat Practice',
  dateOfBirth: 'January 1, 1940',
  bloodType: 'O+',
  allergies: 'Penicillin',
  currentMedications: 'Practice pill, once a day',
  primaryDoctor: 'Dr. Lee',
  emergencyNotes: 'This is made-up practice information.',
};

/**
 * Replaces Practice Mode's information with a fresh sample, and forgets what was ticked off.
 * Only ever touches "practice." keys.
 */
export async function seedPracticeData(plain: KeyValueStore, secure: KeyValueStore) {
  await plain.setItem(practiceKey(CONTACTS_STORAGE_KEY), JSON.stringify(practiceContacts));
  await plain.setItem(practiceKey(REMINDERS_STORAGE_KEY), JSON.stringify(practiceReminders));
  await plain.removeItem(practiceKey(REMINDER_LOG_STORAGE_KEY));
  await secure.setItem(practiceKey(MEDICAL_PROFILE_STORAGE_KEY), JSON.stringify(practiceMedicalProfile));
}
