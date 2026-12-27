export type Contact = {
  id: string;
  name: string;
  relationship: string;
  phoneNumber: string;
  /**
   * File name (not a full path) of the person's photo inside Bloom's own storage.
   * Only the name is saved because the folder's full path can change when the app updates.
   */
  photo?: string;
  /** Shown on the Emergency screen when true. */
  emergency: boolean;
};

export const CONTACTS_STORAGE_KEY = '@bloom:contacts';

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

/** A photo name is something like "abc123.jpg": no folders, so it can never point outside Bloom's photo folder. */
export function isSafePhotoName(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]+\.(jpg|jpeg|png)$/i.test(value);
}

/** The people to show on the Emergency screen, in the order they are listed. */
export function emergencyContacts(contacts: Contact[]) {
  return contacts.filter((contact) => contact.emergency).sort((a, b) => a.name.localeCompare(b.name));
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
      ...(isSafePhotoName(item.photo) ? { photo: item.photo } : {}),
      emergency: item.emergency === true,
    }))
    .filter((contact) => contact.name.trim() !== '');
}

/** The made-up people the old Family screen started everyone with. They are not real contacts. */
const OLD_SAMPLE_NUMBERS = new Set(['555-0101', '555-0102', '555-0103']);

/** Turns one of the old saved lists into contacts. The old Emergency screen called the name "fullName". */
export function parseLegacyContacts(raw: unknown, nameField: 'name' | 'fullName', emergency: boolean): Contact[] {
  if (!Array.isArray(raw)) return [];

  return (
    parseContacts(
      raw.map((item) =>
        typeof item === 'object' && item !== null
          ? { ...item, name: (item as Record<string, unknown>)[nameField], emergency }
          : item,
      ),
    ) ?? []
  ).filter((contact) => !OLD_SAMPLE_NUMBERS.has(contact.phoneNumber));
}

/** Merges the old Family and Emergency lists into one list without duplicates. */
export function mergeLegacyContacts(family: Contact[], emergency: Contact[]): Contact[] {
  const seen = new Map<string, Contact>();
  const merged: Contact[] = [];

  for (const contact of [...family, ...emergency]) {
    const key = toDialNumber(contact.phoneNumber) || contact.id;
    const existing = seen.get(key);
    if (existing) {
      // The same person on both old lists is still an emergency contact.
      if (contact.emergency) existing.emergency = true;
      continue;
    }
    seen.set(key, contact);
    merged.push(contact);
  }

  return merged;
}
