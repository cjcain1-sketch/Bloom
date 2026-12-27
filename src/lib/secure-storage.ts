import * as SecureStore from 'expo-secure-store';

import type { KeyValueStore } from './medical';

/**
 * The phone's encrypted storage: Keychain on iPhone, Keystore on Android.
 * Used for medical details. Contacts and reminders stay in ordinary storage.
 */
export const secureStorage: KeyValueStore = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

/** True when data kept here is really encrypted. */
export const storageIsEncrypted = true;
