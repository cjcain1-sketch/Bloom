import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StaggeredCard } from '@/components/animated-card';
import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

const EMERGENCY_CONTACTS_STORAGE_KEY = '@bloom:emergencyContacts';

type EmergencyContact = {
  id: string;
  fullName: string;
  relationship: string;
  phoneNumber: string;
};

const emptyContact: EmergencyContact = {
  id: '',
  fullName: '',
  relationship: '',
  phoneNumber: '',
};

const createContactId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function EmergencyContactsScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [draftContact, setDraftContact] = useState<EmergencyContact>(emptyContact);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(EMERGENCY_CONTACTS_STORAGE_KEY);
        const parsed = stored ? (JSON.parse(stored) as EmergencyContact[]) : [];
        setContacts(parsed);
      } catch (error) {
        console.error('Failed to load emergency contacts:', error);
      }
    })();
  }, []);

  const saveContacts = async (nextContacts: EmergencyContact[]) => {
    try {
      await AsyncStorage.setItem(EMERGENCY_CONTACTS_STORAGE_KEY, JSON.stringify(nextContacts));
      setContacts(nextContacts);
    } catch (error) {
      console.error('Failed to save emergency contacts:', error);
      Alert.alert('Unable to save contacts right now. Please try again.');
    }
  };

  const openAddContact = () => {
    setDraftContact({ ...emptyContact, id: createContactId() });
    setEditingId(null);
    setIsFormOpen(true);
  };

  const openEditContact = (contact: EmergencyContact) => {
    setDraftContact(contact);
    setEditingId(contact.id);
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setDraftContact(emptyContact);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleSave = async () => {
    const trimmedName = draftContact.fullName.trim();
    const trimmedRelationship = draftContact.relationship.trim();
    const trimmedPhone = draftContact.phoneNumber.trim();

    if (!trimmedName) {
      Alert.alert('Please enter a full name.');
      return;
    }

    if (!trimmedRelationship) {
      Alert.alert('Please enter a relationship.');
      return;
    }

    if (!trimmedPhone) {
      Alert.alert('Please enter a phone number.');
      return;
    }

    const nextContact: EmergencyContact = {
      ...draftContact,
      fullName: trimmedName,
      relationship: trimmedRelationship,
      phoneNumber: trimmedPhone,
    };

    const nextContacts = editingId
      ? contacts.map((item) => (item.id === editingId ? nextContact : item))
      : [nextContact, ...contacts];

    await saveContacts(nextContacts);
    setIsFormOpen(false);
    setEditingId(null);
    setDraftContact(emptyContact);
  };

  const handleDelete = async (contactId: string) => {
    const nextContacts = contacts.filter((contact) => contact.id !== contactId);
    await saveContacts(nextContacts);
  };

  const handleCall = (contact: EmergencyContact) => {
    const phoneNumber = contact.phoneNumber.trim();

    if (!phoneNumber) {
      Alert.alert('Phone number needed', `${contact.fullName} needs a valid phone number before you can call.`);
      return;
    }

    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert('Unable to make call', 'The phone dialer could not be opened. Please try again.');
    });
  };

  const updateDraft = (key: keyof EmergencyContact, value: string) => {
    setDraftContact((current) => ({ ...current, [key]: value }));
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}> 
      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            accessibilityHint="Return to the previous screen."
            onPress={() => router.back()}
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

          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            style={[styles.title, { color: theme.text, fontSize: scaledFont(64, textScale), lineHeight: scaledFont(72, textScale) }]}> 
            Emergency Contacts
          </Text>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[styles.subtitle, { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) }]}> 
            Keep people you trust close at hand.
          </Text>
        </View>

        {isFormOpen ? (
          <StaggeredCard delay={80}>
            <View style={[styles.formCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}> 
              <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.formTitle, { color: theme.text, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) }]}> 
              {editingId ? 'Edit Contact' : 'Add Contact'}
            </Text>
            <View style={styles.fieldRow}>
              <Text
                maxFontSizeMultiplier={1.4}
                style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}>
                Full Name
              </Text>
              <TextInput
                value={draftContact.fullName}
                onChangeText={(text) => updateDraft('fullName', text)}
                placeholder="John Smith"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>
            <View style={styles.fieldRow}>
              <Text
                maxFontSizeMultiplier={1.4}
                style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}>
                Relationship
              </Text>
              <TextInput
                value={draftContact.relationship}
                onChangeText={(text) => updateDraft('relationship', text)}
                placeholder="Family, Friend, Caregiver"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>
            <View style={styles.fieldRow}>
              <Text
                maxFontSizeMultiplier={1.4}
                style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}>
                Phone Number
              </Text>
              <TextInput
                value={draftContact.phoneNumber}
                onChangeText={(text) => updateDraft('phoneNumber', text)}
                placeholder="555-123-4567"
                placeholderTextColor={theme.textSecondary}
                keyboardType="phone-pad"
                style={[styles.input, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>

            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel contact"
                accessibilityHint="Discard contact changes."
                onPress={handleCancel}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  { backgroundColor: theme.secondaryButtonBackground, borderColor: theme.secondaryButtonBorder },
                  pressed && styles.buttonPressed,
                ]}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.formButtonText, { color: theme.secondaryButtonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save contact"
                accessibilityHint="Save the emergency contact."
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                  pressed && styles.buttonPressed,
                ]}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.formButtonText, { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                  Save
                </Text>
              </Pressable>
            </View>
            </View>
          </StaggeredCard>
        ) : null}

        {contacts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              accessibilityRole="text"
              maxFontSizeMultiplier={1.4}
              style={[styles.emptyTitle, { color: theme.text, fontSize: scaledFont(32, textScale), lineHeight: scaledFont(38, textScale) }]}> 
              No emergency contacts yet.
            </Text>
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.emptySubtitle, { color: theme.textSecondary, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(32, textScale) }]}> 
              Add someone you trust so you can reach them fast.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add Contact"
              accessibilityHint="Add a new emergency contact."
              onPress={openAddContact}
              style={({ pressed }) => [
                styles.addContactButton,
                { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.addContactButtonText, { color: theme.buttonText, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(32, textScale) }]}> 
                Add Contact
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.contactsList} accessibilityLabel="Emergency contacts list">
            <View style={styles.listHeader}>
              <Text
                maxFontSizeMultiplier={1.4}
                style={[styles.sectionTitle, { color: theme.text, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) }]}> 
                Your Emergency Contacts
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add contact"
                accessibilityHint="Add a new emergency contact."
                onPress={openAddContact}
                style={({ pressed }) => [
                  styles.addSmallButton,
                  { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                  pressed && styles.buttonPressed,
                ]}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.addSmallButtonText, { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                  Add Contact
                </Text>
              </Pressable>
            </View>
            {contacts.map((contact, index) => (
              <StaggeredCard key={contact.id} delay={index * 70}>
                <View style={[styles.contactCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}> 
                  <View style={styles.contactDetails}>
                  <Text
                    maxFontSizeMultiplier={1.4}
                    style={[styles.contactName, { color: theme.text, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) }]}>
                    {contact.fullName}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.4}
                    style={[styles.contactRelationship, { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(30, textScale) }]}>
                    {contact.relationship}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.4}
                    style={[styles.contactPhone, { color: theme.textSecondary, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(32, textScale) }]}>
                    {contact.phoneNumber}
                  </Text>
                </View>
                <View style={styles.contactActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Call ${contact.fullName}`}
                    accessibilityHint={`Show calling message for ${contact.fullName}.`}
                    onPress={() => handleCall(contact)}
                    style={({ pressed }) => [
                      styles.callButton,
                      { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                      pressed && styles.buttonPressed,
                    ]}>
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[styles.callButtonText, { color: theme.buttonText, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(32, textScale) }]}> 
                      Call
                    </Text>
                  </Pressable>
                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${contact.fullName}`}
                      accessibilityHint="Edit this emergency contact."
                      onPress={() => openEditContact(contact)}
                      style={({ pressed }) => [
                        styles.smallButton,
                        { backgroundColor: theme.secondaryButtonBackground, borderColor: theme.secondaryButtonBorder },
                        pressed && styles.buttonPressed,
                      ]}>
                      <Text
                        maxFontSizeMultiplier={1.3}
                        style={[styles.smallButtonText, { color: theme.secondaryButtonText, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(24, textScale) }]}> 
                        Edit
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${contact.fullName}`}
                      accessibilityHint="Delete this emergency contact."
                      onPress={() => handleDelete(contact.id)}
                      style={({ pressed }) => [
                        styles.smallButton,
                        { backgroundColor: theme.emergencyButtonBackground, borderColor: theme.emergencyButtonBorder },
                        pressed && styles.buttonPressed,
                      ]}>
                      <Text
                        maxFontSizeMultiplier={1.3}
                        style={[styles.smallButtonText, { color: theme.emergencyButtonText, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(24, textScale) }]}> 
                        Delete
                      </Text>
                    </Pressable>
                  </View>
                </View>
                </View>
              </StaggeredCard>
            ))}
          </View>
        )}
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
  header: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontWeight: '600',
    textAlign: 'center',
  },
  backButton: {
    minHeight: 72,
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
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
  formCard: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 24,
    borderWidth: 3,
    padding: 24,
    gap: 18,
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  formTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  fieldRow: {
    width: '100%',
    gap: 10,
  },
  fieldLabel: {
    fontWeight: '700',
  },
  input: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 3,
    paddingHorizontal: 18,
    paddingVertical: 18,
    backgroundColor: 'transparent',
  },
  formActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
  },
  primaryButton: {
    flex: 1,
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  formButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyState: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 18,
    padding: 32,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#D5E6DE',
    backgroundColor: '#FFFFFF',
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  emptyTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
    fontWeight: '600',
  },
  addContactButton: {
    minHeight: 84,
    width: '100%',
    borderRadius: 24,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    shadowColor: '#12312A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  addContactButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  contactsList: {
    width: '100%',
    maxWidth: 560,
    gap: 18,
  },
  listHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  addSmallButton: {
    minHeight: 58,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  addSmallButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  contactCard: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 3,
    padding: 24,
    gap: 18,
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  contactDetails: {
    gap: 8,
  },
  contactName: {
    fontWeight: '800',
  },
  contactRelationship: {
    fontWeight: '700',
  },
  contactPhone: {
    fontWeight: '600',
  },
  contactActions: {
    width: '100%',
    gap: 14,
  },
  callButton: {
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  callButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  actionRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
  },
  smallButton: {
    flex: 1,
    minHeight: 64,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  smallButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
