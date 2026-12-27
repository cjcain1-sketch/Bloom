import { usePersistentState } from '@/hooks/use-persistent-state';
import {
  MEDICAL_PROFILE_STORAGE_KEY,
  emptyMedicalProfile,
  moveLegacyMedicalProfile,
  parseMedicalProfile,
  type MedicalProfile,
} from '@/lib/medical';
import { secureStorage } from '@/lib/secure-storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

let moving: Promise<unknown> | null = null;

/** Moves an old, unencrypted profile into secure storage, once per app launch. A failure is retried next time. */
function moveOldProfileOnce() {
  moving ??= moveLegacyMedicalProfile(AsyncStorage, secureStorage).catch((error) => {
    moving = null;
    throw error;
  });
  return moving;
}

/** The medical profile, kept in the phone's secure storage. Used by the Medical Information and Emergency screens. */
export function useMedicalProfile() {
  return usePersistentState<MedicalProfile>(MEDICAL_PROFILE_STORAGE_KEY, emptyMedicalProfile, {
    parse: parseMedicalProfile,
    storage: secureStorage,
    prepare: moveOldProfileOnce,
  });
}
