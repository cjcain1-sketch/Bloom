import AsyncStorage from '@react-native-async-storage/async-storage';

export type Contact = {
  id: string;
  name: string;
  relationship: string;
  phoneNumber: string;
};

export const CONTACTS_STORAGE_KEY = '@bloom:contacts';

/** Where earlier versions of Bloom kept contacts, on two separate screens. */
const LEGACY_FAMILY_KEY = '@bloom:familyContacts';
const LEGACY_EMERGENCY_KEY = '@bloom:emergencyContacts';

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Keeps digits and the few symbols a dialler understands. */
export function toDialNumber(phoneNumber: string) {
  return phoneNumber.replace(/[^\d+*#]/g, '');
}

export function parseContacts(raw: unknown): Contact[] | undefined {
  if (!Array.isArray(raw)) return undefined;

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : createId(),
      name: typeof item.name === 'string' ? item.name : '',
      relationship: typeof item.relationship === 'string' ? item.relationship : '',
      phoneNumber: typeof item.phoneNumber === 'string' ? item.phoneNumber : '',
    }))
    .filter((contact) => contact.name.trim() !== '');
}

/** The made-up people the old Family screen started everyone with. They are not real contacts. */
const OLD_SAMPLE_NUMBERS = new Set(['555-0101', '555-0102', '555-0103']);

async function readLegacy(key: string, nameField: 'name' | 'fullName'): Promise<Contact[]> {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (!stored) return [];

    const raw: unknown = JSON.parse(stored);
    if (!Array.isArray(raw)) return [];

    return (
      parseContacts(
        raw.map((item) =>
          typeof item === 'object' && item !== null
            ? { ...item, name: (item as Record<string, unknown>)[nameField] }
            : item,
        ),
      ) ?? []
    ).filter((contact) => !OLD_SAMPLE_NUMBERS.has(contact.phoneNumber));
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
    readLegacy(LEGACY_FAMILY_KEY, 'name'),
    readLegacy(LEGACY_EMERGENCY_KEY, 'fullName'),
  ]);

  const seen = new Set<string>();
  const merged: Contact[] = [];

  for (const contact of [...family, ...emergency]) {
    const key = toDialNumber(contact.phoneNumber) || contact.id;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(contact);
  }

  return merged.length > 0 ? merged : undefined;
}
