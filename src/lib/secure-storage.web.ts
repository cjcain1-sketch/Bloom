import AsyncStorage from '@react-native-async-storage/async-storage';

import type { KeyValueStore } from './medical';

/**
 * Browsers have no encrypted storage, so the web preview falls back to ordinary storage.
 * The web preview is only for developing Bloom, not for real medical information.
 */
export const secureStorage: KeyValueStore = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
};

export const storageIsEncrypted = false;
