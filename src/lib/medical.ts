/** Where earlier versions kept the profile: ordinary, unencrypted storage. */
export const LEGACY_MEDICAL_KEY = '@bloom:medicalProfile';

/**
 * Where it lives now: the phone's secure storage (Keychain on iPhone, Keystore on Android).
 * Secure storage only allows letters, digits, "." "-" and "_" in a key.
 */
export const MEDICAL_PROFILE_STORAGE_KEY = 'bloom.medicalProfile';

export type MedicalProfile = {
  fullName: string;
  dateOfBirth: string;
  bloodType: string;
  allergies: string;
  currentMedications: string;
  primaryDoctor: string;
  emergencyNotes: string;
};

export const emptyMedicalProfile: MedicalProfile = {
  fullName: '',
  dateOfBirth: '',
  bloodType: '',
  allergies: '',
  currentMedications: '',
  primaryDoctor: '',
  emergencyNotes: '',
};

/** Keeps only the text fields we know about, so older or damaged saves still load. */
export function parseMedicalProfile(raw: unknown): MedicalProfile | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined;

  const stored = raw as Record<string, unknown>;
  const profile = { ...emptyMedicalProfile };

  for (const key of Object.keys(emptyMedicalProfile) as (keyof MedicalProfile)[]) {
    const value = stored[key];
    if (typeof value === 'string') profile[key] = value;
  }

  return profile;
}

/** The one-line summary rows shown to a helper: only the details that have been filled in. */
export const medicalLabels: Record<keyof MedicalProfile, string> = {
  fullName: 'Name',
  dateOfBirth: 'Date of birth',
  bloodType: 'Blood type',
  allergies: 'Allergies',
  currentMedications: 'Medications',
  primaryDoctor: 'Family doctor',
  emergencyNotes: 'Other notes',
};

export function filledMedicalRows(profile: MedicalProfile) {
  return (Object.keys(medicalLabels) as (keyof MedicalProfile)[])
    .filter((key) => profile[key].trim() !== '')
    .map((key) => ({ key, label: medicalLabels[key], value: profile[key].trim() }));
}

/** The small part of a key-value store that this code needs. Both AsyncStorage and SecureStore fit it. */
export type KeyValueStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type MoveResult = 'nothing-to-do' | 'moved' | 'removed-old-copy';

/**
 * Moves a medical profile saved by an older version of Bloom out of plain storage and into
 * secure storage.
 *
 * Safety rules, because this is someone's health information:
 * - the old copy is deleted only after the new copy has been read back and matches;
 * - if reading or writing fails, it throws and the old copy stays where it is;
 * - a damaged old copy is left alone rather than guessed at;
 * - if secure storage already holds a valid profile, it wins, and only the old copy is deleted.
 */
export async function moveLegacyMedicalProfile(
  legacy: KeyValueStore,
  secure: KeyValueStore,
  legacyKey: string = LEGACY_MEDICAL_KEY,
  secureKey: string = MEDICAL_PROFILE_STORAGE_KEY,
): Promise<MoveResult> {
  const oldText = await legacy.getItem(legacyKey);
  if (oldText === null) return 'nothing-to-do';

  const existing = await secure.getItem(secureKey);
  if (existing !== null) {
    let valid = false;
    try {
      valid = parseMedicalProfile(JSON.parse(existing)) !== undefined;
    } catch {
      valid = false;
    }
    if (valid) {
      await legacy.removeItem(legacyKey);
      return 'removed-old-copy';
    }
  }

  let profile: MedicalProfile | undefined;
  try {
    profile = parseMedicalProfile(JSON.parse(oldText));
  } catch {
    profile = undefined;
  }
  if (!profile) return 'nothing-to-do';

  const text = JSON.stringify(profile);
  await secure.setItem(secureKey, text);

  if ((await secure.getItem(secureKey)) !== text) {
    throw new Error('Secure storage did not keep the medical profile, so the old copy was left in place.');
  }

  await legacy.removeItem(legacyKey);
  return 'moved';
}
