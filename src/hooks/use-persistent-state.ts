import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { KeyValueStore } from '@/lib/medical';

type Options<T> = {
  /** Where to keep the value. Defaults to AsyncStorage; medical details use secure storage. */
  storage?: Pick<KeyValueStore, 'getItem' | 'setItem'>;
  /** Runs once before the first read, e.g. to move data out of an older, less safe place. If it throws, saving is switched off. */
  prepare?: () => Promise<unknown>;
  /** Turns whatever was stored (already JSON-parsed) into a valid value, or undefined if unusable. */
  parse?: (raw: unknown) => T | undefined;
  /** Called when nothing is stored yet, e.g. to bring over data saved by an older version of the app. */
  migrate?: () => Promise<T | undefined>;
};

/**
 * Like useState, but the value is kept on the device (AsyncStorage unless another `storage` is given).
 *
 * - Nothing is written until the stored value has been read, so a slow read can never
 *   be overwritten by the initial value.
 * - If the read itself fails, saving is switched off so existing data is never wiped.
 * - `saveError` turns true if a write fails, so screens can tell the person.
 */
export function usePersistentState<T>(key: string, initial: T, options: Options<T> = {}) {
  const storage = options.storage ?? AsyncStorage;
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const [readFailed, setReadFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (options.prepare) await options.prepare();
        const stored = await storage.getItem(key);
        let next: T | undefined;

        if (stored !== null) {
          try {
            const raw: unknown = JSON.parse(stored);
            next = options.parse ? options.parse(raw) : (raw as T);
          } catch {
            next = undefined;
          }
        } else if (options.migrate) {
          next = await options.migrate();
        }

        if (cancelled) return;
        if (next !== undefined) setValue(next);
      } catch (error) {
        console.warn(`Could not read "${key}":`, error);
        if (!cancelled) setReadFailed(true);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // The key and options are fixed for the life of a screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded || readFailed) return;

    storage
      .setItem(key, JSON.stringify(value))
      .then(() => setSaveError(false))
      .catch((error) => {
        console.warn(`Could not save "${key}":`, error);
        setSaveError(true);
      });
  }, [key, value, loaded, readFailed, storage]);

  /** True when the saved value could not be read, so the screen can say so instead of showing it as empty. */
  return { value, setValue, loaded, saveError, loadError: readFailed };
}
