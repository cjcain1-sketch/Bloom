import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';

import { PracticeScopeContext } from '@/context/practice-scope';
import type { KeyValueStore } from '@/lib/medical';
import { practiceKey } from '@/lib/practice';

type Options<T> = {
  /**
   * Set to false for things that are the same in Practice Mode, such as the text size.
   * By default, Practice Mode keeps its own separate copy.
   */
  scoped?: boolean;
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
 * - In Practice Mode it reads and writes a separate practice copy, and reads again when that is reset.
 */
export function usePersistentState<T>(key: string, initial: T, options: Options<T> = {}) {
  const storage = options.storage ?? AsyncStorage;
  const scope = useContext(PracticeScopeContext);
  const scoped = options.scoped !== false;
  const practice = scoped && scope.practice;
  const storageKey = practice ? practiceKey(key) : key;
  // Changes whenever we must read again: a different copy (real or practice), or a reset.
  const token = `${storageKey}#${scoped ? scope.version : 0}`;

  const [value, setValue] = useState<T>(initial);
  const [loadedToken, setLoadedToken] = useState<string | null>(null);
  const [failedToken, setFailedToken] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);

  // Until the current copy has been read, nothing is written and nothing is shown as loaded.
  const loaded = loadedToken === token;
  const readFailed = failedToken === token;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // Never leave the other copy's information on screen while this one loads.
      setValue(initial);

      try {
        // Bringing over older data is only for real information, never for the practice copy.
        if (options.prepare && !practice) await options.prepare();
        const stored = await storage.getItem(storageKey);
        let next: T | undefined;

        if (stored !== null) {
          try {
            const raw: unknown = JSON.parse(stored);
            next = options.parse ? options.parse(raw) : (raw as T);
          } catch {
            next = undefined;
          }
        } else if (options.migrate && !practice) {
          next = await options.migrate();
        }

        if (cancelled) return;
        if (next !== undefined) setValue(next);
      } catch (error) {
        console.warn(`Could not read "${storageKey}":`, error);
        if (!cancelled) setFailedToken(token);
      } finally {
        if (!cancelled) setLoadedToken(token);
      }
    })();

    return () => {
      cancelled = true;
    };
    // The options are fixed for the life of a screen; only the copy being read can change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!loaded || readFailed) return;

    storage
      .setItem(storageKey, JSON.stringify(value))
      .then(() => setSaveError(false))
      .catch((error) => {
        console.warn(`Could not save "${storageKey}":`, error);
        setSaveError(true);
      });
  }, [storageKey, value, loaded, readFailed, storage]);

  /** True when the saved value could not be read, so the screen can say so instead of showing it as empty. */
  return { value, setValue, loaded, saveError, loadError: readFailed };
}
