import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { Space } from '@/constants/theme';
import { useMedicalProfile } from '@/hooks/use-medical-profile';
import { emptyMedicalProfile, type MedicalProfile } from '@/lib/medical';

type FieldConfig = {
  key: keyof MedicalProfile;
  label: string;
  placeholder: string;
  helper?: string;
  multiline?: boolean;
};

// Nothing here is required. Someone may not know their blood type, and that should
// never stop them saving the rest.
const fields: FieldConfig[] = [
  { key: 'fullName', label: 'Full name', placeholder: 'Your full name' },
  { key: 'dateOfBirth', label: 'Date of birth', placeholder: 'March 4, 1948', helper: 'Any format is fine.' },
  { key: 'bloodType', label: 'Blood type', placeholder: 'O+', helper: 'Only if you know it.' },
  { key: 'allergies', label: 'Allergies', placeholder: 'For example: penicillin, peanuts', multiline: true },
  {
    key: 'currentMedications',
    label: 'Medications you take',
    placeholder: 'Name and how often',
    multiline: true,
  },
  { key: 'primaryDoctor', label: 'Family doctor', placeholder: 'Doctor name and phone number' },
  {
    key: 'emergencyNotes',
    label: 'Anything else helpers should know',
    placeholder: 'For example: I wear a hearing aid.',
    multiline: true,
  },
];

export default function MedicalInformationScreen() {
  const { value: profile, setValue: setProfile, saveError, loadError } = useMedicalProfile();

  const [draft, setDraft] = useState<MedicalProfile>(emptyMedicalProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const startEditing = () => {
    setDraft(profile);
    setJustSaved(false);
    setIsEditing(true);
  };

  const cancelEditing = () => setIsEditing(false);

  const save = () => {
    const trimmed = Object.fromEntries(
      Object.entries(draft).map(([key, value]) => [key, value.trim()]),
    ) as MedicalProfile;

    setProfile(trimmed);
    setIsEditing(false);
    setJustSaved(true);
  };

  return (
    <Screen title="Medical Information" subtitle="Keep your details up to date." icon="heart">
      {saveError ? (
        <AppText color="dangerText" accessibilityLiveRegion="polite">
          Bloom could not save your changes. Please try again.
        </AppText>
      ) : null}

      {loadError ? (
        <AppText color="dangerText" accessibilityLiveRegion="polite">
          Bloom could not open your saved information, so changes cannot be saved right now. Please close
          Bloom and open it again.
        </AppText>
      ) : null}

      {justSaved && !saveError ? (
        <AppText color="primaryBorder" weight="bold" accessibilityLiveRegion="polite">
          Saved.
        </AppText>
      ) : null}

      <StaggeredCard>
        <Card>
          {isEditing ? (
            <>
              {fields.map((field) => (
                <Field
                  key={field.key}
                  label={field.label}
                  value={draft[field.key]}
                  placeholder={field.placeholder}
                  helper={field.helper}
                  multiline={field.multiline}
                  onChangeText={(text) => setDraft((current) => ({ ...current, [field.key]: text }))}
                />
              ))}
              <Button label="Save" icon="check" onPress={save} />
              <Button label="Cancel" variant="secondary" onPress={cancelEditing} />
            </>
          ) : (
            <>
              {fields.map((field) => (
                <View key={field.key} style={styles.row} accessible accessibilityLabel={`${field.label}: ${profile[field.key] || 'not added yet'}`}>
                  <AppText variant="label" color="textSecondary">
                    {field.label}
                  </AppText>
                  <AppText color={profile[field.key] ? 'text' : 'textSecondary'}>
                    {profile[field.key] || 'Not added yet'}
                  </AppText>
                </View>
              ))}
              <Button label="Edit" icon="edit" onPress={startEditing} disabled={loadError} />
            </>
          )}
        </Card>
      </StaggeredCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Space.xs,
  },
});
