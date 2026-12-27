export const MEDICAL_PROFILE_STORAGE_KEY = '@bloom:medicalProfile';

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
