import AsyncStorage from '@react-native-async-storage/async-storage';

import { mergeLegacyContacts, parseLegacyContacts, type Contact } from './contacts';

/** Where earlier versions of Bloom kept contacts, on two separate screens. */
const LEGACY_FAMILY_KEY = '@bloom:familyContacts';
const LEGACY_EMERGENCY_KEY = '@bloom:emergencyContacts';

async function readLegacy(key: string, nameField: 'name' | 'fullName', emergency: boolean) {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (!stored) return [];
    return parseLegacyContacts(JSON.parse(stored), nameField, emergency);
  } catch {
    return [];
  }
}

/**
 * Brings over contacts saved by the old Family and Emergency Contacts screens,
 * merging them into one list without duplicates.
 */
export async function migrateLegacyContacts(): Promise<Contact[] | undefined> {
  const [family, emergency] = await Promise.all([
    readLegacy(LEGACY_FAMILY_KEY, 'name', false),
    readLegacy(LEGACY_EMERGENCY_KEY, 'fullName', true),
  ]);

  const merged = mergeLegacyContacts(family, emergency);
  return merged.length > 0 ? merged : undefined;
}
