import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StaggeredCard } from '@/components/animated-card';
import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

const MEDICAL_PROFILE_STORAGE_KEY = '@bloom:medicalProfile';

type MedicalProfile = {
  fullName: string;
  dateOfBirth: string;
  bloodType: string;
  allergies: string;
  currentMedications: string;
  primaryDoctor: string;
  emergencyNotes: string;
};

const defaultMedicalProfile: MedicalProfile = {
  fullName: '',
  dateOfBirth: '',
  bloodType: '',
  allergies: '',
  currentMedications: '',
  primaryDoctor: '',
  emergencyNotes: '',
};

function MedicalProfileCard({
  profile,
  draftProfile,
  isEditing,
  onChange,
  onEdit,
  onSave,
  onCancel,
}: {
  profile: MedicalProfile;
  draftProfile: MedicalProfile;
  isEditing: boolean;
  onChange: (key: keyof MedicalProfile, value: string) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const theme = useTheme();
  const { textScale } = useSettings();

  const renderField = (
    label: string,
    value: string,
    placeholder: string,
    key: keyof MedicalProfile,
    multiline = false,
  ) => {
    if (!isEditing) {
      return (
        <View style={styles.profileRow}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.profileLabel, { color: theme.textSecondary, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}> 
            {label}
          </Text>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.profileValue, { color: value ? theme.text : theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
            {value || placeholder}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.profileRow}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.profileLabel, { color: theme.text, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}> 
          {label}
        </Text>
        <TextInput
          value={value}
          onChangeText={(text) => onChange(key, text)}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.profileInput,
            {
              color: theme.text,
              borderColor: theme.cardBorder,
              fontSize: scaledFont(22, textScale),
              lineHeight: scaledFont(28, textScale),
              minHeight: multiline ? 96 : 72,
            },
          ]}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessible
          accessibilityLabel={label}
        />
      </View>
    );
  };

  return (
    <View style={[styles.profileCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}> 
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.4}
        style={[styles.profileTitle, { color: theme.text, fontSize: scaledFont(32, textScale), lineHeight: scaledFont(38, textScale) }]}> 
        Medical Profile
      </Text>
      {renderField('Full Name', isEditing ? draftProfile.fullName : profile.fullName, 'Enter full name', 'fullName')}
      {renderField('Date of Birth', isEditing ? draftProfile.dateOfBirth : profile.dateOfBirth, 'MM/DD/YYYY', 'dateOfBirth')}
      {renderField('Blood Type', isEditing ? draftProfile.bloodType : profile.bloodType, 'A+, O-, AB+', 'bloodType')}
      {renderField('Allergies', isEditing ? draftProfile.allergies : profile.allergies, 'List allergies', 'allergies', true)}
      {renderField('Current Medications', isEditing ? draftProfile.currentMedications : profile.currentMedications, 'List medications', 'currentMedications', true)}
      {renderField('Primary Doctor', isEditing ? draftProfile.primaryDoctor : profile.primaryDoctor, 'Doctor name', 'primaryDoctor')}
      {renderField('Emergency Notes', isEditing ? draftProfile.emergencyNotes : profile.emergencyNotes, 'Important notes', 'emergencyNotes', true)}
      <View style={styles.profileActionRow}>
        {isEditing ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel medical profile changes"
              accessibilityHint="Discard changes and return to read-only mode."
              onPress={onCancel}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: theme.secondaryButtonBackground, borderColor: theme.secondaryButtonBorder },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.actionButtonText, { color: theme.secondaryButtonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Cancel
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save medical profile"
              accessibilityHint="Save profile information and exit edit mode."
              onPress={onSave}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.actionButtonText, { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Save
              </Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit medical profile"
            accessibilityHint="Edit your medical profile information."
            onPress={onEdit}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
              pressed && styles.buttonPressed,
            ]}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.actionButtonText, { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
              Edit
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function MedicalInformationScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();
  const [profile, setProfile] = useState<MedicalProfile>(defaultMedicalProfile);
  const [draftProfile, setDraftProfile] = useState<MedicalProfile>(defaultMedicalProfile);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(MEDICAL_PROFILE_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as MedicalProfile;
          setProfile(parsed);
          setDraftProfile(parsed);
        }
      } catch (error) {
        console.error('Failed to load medical profile:', error);
      }
    })();
  }, []);

  const updateDraftProfile = (key: keyof MedicalProfile, value: string) => {
    setDraftProfile((current) => ({ ...current, [key]: value }));
  };

  const handleEditProfile = () => {
    setDraftProfile(profile);
    setIsEditing(true);
  };

  const handleCancelProfile = () => {
    setDraftProfile(profile);
    setIsEditing(false);
  };

  const handleSaveProfile = async () => {
    if (!draftProfile.fullName.trim()) {
      alert('Please enter your full name.');
      return;
    }

    if (!draftProfile.dateOfBirth.trim()) {
      alert('Please enter your date of birth.');
      return;
    }

    const dobMatches = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;
    if (!dobMatches.test(draftProfile.dateOfBirth.trim())) {
      alert('Please enter a valid date of birth in MM/DD/YYYY format.');
      return;
    }

    if (!draftProfile.bloodType.trim()) {
      alert('Please enter your blood type.');
      return;
    }

    try {
      await AsyncStorage.setItem(MEDICAL_PROFILE_STORAGE_KEY, JSON.stringify(draftProfile));
      setProfile(draftProfile);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save medical profile:', error);
      alert('Unable to save your profile right now. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}> 
      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            accessibilityHint="Return to the home screen."
            onPress={() => router.push('/')}
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: theme.secondaryButtonBackground,
                borderColor: theme.secondaryButtonBorder,
              },
              pressed && styles.buttonPressed,
            ]}>
            <View style={styles.backButtonContent}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.backButtonText,
                  { color: theme.secondaryButtonText, fontSize: scaledFont(28, textScale), lineHeight: scaledFont(34, textScale) },
                ]}>
                Back
              </Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.header}>
          <View style={styles.titleRow}>
            <SymbolView
              name={{ ios: 'heart', android: 'favorite' }}
              size={24}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[styles.title, { color: theme.text, fontSize: scaledFont(64, textScale), lineHeight: scaledFont(72, textScale) }]}> 
              Medical Information
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[styles.subtitle, { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) }]}> 
            Keep your medical profile up to date.
          </Text>
        </View>

        <StaggeredCard delay={80}>
          <MedicalProfileCard
            profile={profile}
            draftProfile={draftProfile}
            isEditing={isEditing}
            onChange={updateDraftProfile}
            onEdit={handleEditProfile}
            onSave={handleSaveProfile}
            onCancel={handleCancelProfile}
          />
        </StaggeredCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
    gap: 28,
  },
  topRow: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'flex-start',
  },
  backButton: {
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
    shadowColor: '#12312A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  backButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  header: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  title: {
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontWeight: '600',
    textAlign: 'center',
  },
  profileCard: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 24,
    borderWidth: 3,
    padding: 22,
    gap: 20,
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  profileTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  profileRow: {
    width: '100%',
    gap: 10,
  },
  profileLabel: {
    fontWeight: '700',
  },
  profileValue: {
    fontWeight: '600',
  },
  profileInput: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  profileActionRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
    shadowColor: '#12312A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  actionButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
