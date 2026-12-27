import { usePersistentState } from '@/hooks/use-persistent-state';
import { CONTACTS_STORAGE_KEY, parseContacts, type Contact } from '@/lib/contacts';
import { migrateLegacyContacts } from '@/lib/contacts-migration';

/**
 * The saved contacts. Used by every screen that shows people, so each one brings over contacts
 * saved by older versions of Bloom, no matter which screen is opened first.
 */
export function useContacts() {
  return usePersistentState<Contact[]>(CONTACTS_STORAGE_KEY, [], {
    parse: parseContacts,
    migrate: migrateLegacyContacts,
  });
}
