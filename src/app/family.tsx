import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StaggeredCard } from '@/components/animated-card';
import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

const FAMILY_CONTACTS_STORAGE_KEY = '@bloom:familyContacts';

type Contact = {
  name: string;
  initials: string;
  relationship: string;
  phoneNumber: string;
};

const defaultContacts: Contact[] = [
  {
    name: 'Grandma',
    initials: 'G',
    relationship: 'Grandmother',
    phoneNumber: '555-0101',
  },
  {
    name: 'Dad',
    initials: 'D',
    relationship: 'Father',
    phoneNumber: '555-0102',
  },
  {
    name: 'Sarah',
    initials: 'S',
    relationship: 'Sister',
    phoneNumber: '555-0103',
  },
];

function ContactCard({
  contact,
  contactIndex,
  onEdit,
  onDelete,
}: {
  contact: Contact;
  contactIndex: number;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact, contactIndex: number) => void;
}) {
  const theme = useTheme();
  const { textScale } = useSettings();

  return (
    <View
      accessibilityLabel={`${contact.name}, ${contact.relationship}`}
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}>
      <View style={styles.identityRow}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.avatar, { backgroundColor: theme.iconBackground, borderColor: theme.buttonBorder }]}> 
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.avatarText, { color: theme.text }]}> 
            {contact.initials}
          </Text>
        </View>

        <View style={styles.contactText}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.name, { color: theme.text, fontSize: scaledFont(32, textScale), lineHeight: scaledFont(38, textScale) }]}>
            {contact.name}
          </Text>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.relationship, { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(30, textScale) }]}>
            {contact.relationship}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Call ${contact.name}`}
        accessibilityHint={`Starts a call with ${contact.name}.`}
        onPress={() => {
          const phoneNumber = contact.phoneNumber.trim();

          if (!phoneNumber) {
            Alert.alert('Phone number needed', `${contact.name} needs a valid phone number before you can call.`);
            return;
          }

          Linking.openURL(`tel:${phoneNumber}`).catch(() => {
            Alert.alert('Unable to make call', 'The phone dialer could not be opened. Please try again.');
          });
        }}
        style={({ pressed }) => [
          styles.callButton,
          {
            backgroundColor: theme.buttonBackground,
            borderColor: theme.buttonBorder,
          },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'phone', android: 'call', web: 'phone' }}
          size={26}
          tintColor={theme.buttonText}
        />
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.callButtonText, { color: theme.buttonText, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(32, textScale) }]}>
          Call
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${contact.name}`}
        accessibilityHint={`Edit ${contact.name}.`}
        onPress={() => onEdit(contact)}
        style={({ pressed }) => [
          styles.editButton,
          {
            backgroundColor: theme.secondaryButtonBackground,
            borderColor: theme.secondaryButtonBorder,
          },
          pressed && styles.buttonPressed,
        ]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.editButtonText, { color: theme.secondaryButtonText, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) }]}> 
          Edit
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${contact.name}`}
        accessibilityHint={`Delete ${contact.name}.`}
        onPress={() => onDelete(contact, contactIndex)}
        style={({ pressed }) => [
          styles.deleteButton,
          { backgroundColor: theme.emergencyButtonBackground, borderColor: theme.emergencyButtonBorder },
          pressed && styles.buttonPressed,
        ]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.deleteButtonText, { color: theme.emergencyButtonText, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) }]}> 
          Delete Contact
        </Text>
      </Pressable>
    </View>
  );
}

export default function FamilyScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();
  const [contacts, setContacts] = useState<Contact[]>(defaultContacts);
  const [isAddContactModalVisible, setIsAddContactModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(FAMILY_CONTACTS_STORAGE_KEY);

        if (stored) {
          try {
            const parsed = JSON.parse(stored) as Contact[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setContacts(parsed);
              return;
            }
          } catch (parseError) {
            console.error('Failed to parse saved family contacts:', parseError);
          }
        }

        setContacts(defaultContacts);
        await AsyncStorage.setItem(FAMILY_CONTACTS_STORAGE_KEY, JSON.stringify(defaultContacts));
      } catch (error) {
        console.error('Failed to load family contacts:', error);
        setContacts(defaultContacts);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(FAMILY_CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
      } catch (error) {
        console.error('Failed to save family contacts:', error);
      }
    })();
  }, [contacts]);

  const handleSaveContact = () => {
    if (editingContact) {
      Alert.alert('Edit Contact', 'Editing is not available yet.');
      return;
    }

    const trimmedName = name.trim();
    const trimmedRelationship = relationship.trim();
    const trimmedPhoneNumber = phoneNumber.trim();

    if (!trimmedName) {
      Alert.alert('Name needed', 'Please enter a name for this contact.');
      return;
    }

    if (!trimmedPhoneNumber) {
      Alert.alert('Phone number needed', 'Please enter a phone number for this contact.');
      return;
    }

    const nameParts = trimmedName.split(/\s+/);
    const initials = nameParts.length === 1
      ? nameParts[0][0].toUpperCase()
      : `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();

    setContacts((currentContacts) => [
      ...currentContacts,
      {
        name: trimmedName,
        initials,
        relationship: trimmedRelationship,
        phoneNumber: trimmedPhoneNumber,
      },
    ]);
    setName('');
    setRelationship('');
    setPhoneNumber('');
    setIsAddContactModalVisible(false);
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setName(contact.name);
    setRelationship(contact.relationship);
    setPhoneNumber(contact.phoneNumber);
    setIsAddContactModalVisible(true);
  };

  const handleDeleteContact = (_contactToDelete: Contact, contactIndex: number) => {
    setContacts((currentContacts) => currentContacts.filter((_, index) => index !== contactIndex));
  };

  const handleOpenAddContact = () => {
    setEditingContact(null);
    setName('');
    setRelationship('');
    setPhoneNumber('');
    setIsAddContactModalVisible(true);
  };

  const handleCloseContactModal = () => {
    setEditingContact(null);
    setIsAddContactModalVisible(false);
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
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_left' }}
                size={28}
                tintColor={theme.secondaryButtonText}
              />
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

          <View style={styles.titleRow}>
            <SymbolView
              name={{ ios: 'person.2', android: 'group', web: 'people' }}
              size={24}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[styles.title, { color: theme.text, fontSize: scaledFont(56, textScale), lineHeight: scaledFont(62, textScale) }]}> 
              Family
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[styles.subtitle, { color: theme.textSecondary, fontSize: scaledFont(25, textScale), lineHeight: scaledFont(34, textScale) }]}>
            Choose someone to call.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add Family Contact"
          accessibilityHint="Open the Add Family Contact flow."
          onPress={handleOpenAddContact}
          style={({ pressed }) => [
            styles.addContactButton,
            {
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
            pressed && styles.buttonPressed,
          ]}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.addContactButtonText, { color: theme.buttonText, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) }]}> 
            + Add Family Contact
          </Text>
        </Pressable>

        <View style={styles.contacts} accessibilityLabel="Family contacts">
          {contacts.map((contact, index) => (
            <StaggeredCard key={contact.name} delay={index * 70}>
              <ContactCard
                contact={contact}
                contactIndex={index}
                onEdit={handleEditContact}
                onDelete={handleDeleteContact}
              />
            </StaggeredCard>
          ))}
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={isAddContactModalVisible}
        onRequestClose={handleCloseContactModal}>
        <View style={styles.modalOverlay}>
          <View
            accessibilityViewIsModal
            style={[styles.modalCard, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}> 
            <Text
              accessibilityRole="header"
              style={[styles.modalTitle, { color: theme.text, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) }]}> 
              {editingContact ? 'Edit Family Contact' : 'Add Family Contact'}
            </Text>
            <View style={styles.modalField}>
              <Text
                style={[styles.modalFieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Name
              </Text>
              <TextInput
                accessibilityLabel="Name"
                placeholder="Enter name"
                placeholderTextColor={theme.textSecondary}
                value={name}
                onChangeText={setName}
                style={[styles.modalInput, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>
            <View style={styles.modalField}>
              <Text
                style={[styles.modalFieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Relationship
              </Text>
              <TextInput
                accessibilityLabel="Relationship"
                placeholder="e.g. Daughter, Son, Sister"
                placeholderTextColor={theme.textSecondary}
                value={relationship}
                onChangeText={setRelationship}
                style={[styles.modalInput, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>
            <View style={styles.modalField}>
              <Text
                style={[styles.modalFieldLabel, { color: theme.text, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Phone Number
              </Text>
              <TextInput
                accessibilityLabel="Phone Number"
                placeholder="Enter phone number"
                placeholderTextColor={theme.textSecondary}
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                style={[styles.modalInput, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save Contact"
              accessibilityHint="Save this Family contact."
              onPress={handleSaveContact}
              style={({ pressed }) => [
                styles.modalSaveButton,
                { backgroundColor: theme.buttonBackground, borderColor: theme.buttonBorder },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                style={[styles.modalSaveText, { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Save Contact
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close Add Family Contact"
              accessibilityHint="Close the Add Family Contact modal."
              onPress={handleCloseContactModal}
              style={({ pressed }) => [
                styles.modalCloseButton,
                { backgroundColor: theme.secondaryButtonBackground, borderColor: theme.secondaryButtonBorder },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                style={[styles.modalCloseText, { color: theme.secondaryButtonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
                Close / Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7FAF7',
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
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  title: {
    color: '#12312A',
    fontSize: 64,
    fontWeight: '800',
    lineHeight: 72,
  },
  subtitle: {
    color: '#254D45',
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 34,
  },
  addContactButton: {
    width: '100%',
    maxWidth: 560,
    minHeight: 68,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  addContactButtonText: {
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 49, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 24,
    borderWidth: 3,
    padding: 24,
    gap: 24,
  },
  modalTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  modalField: {
    gap: 8,
  },
  modalFieldLabel: {
    fontWeight: '700',
  },
  modalInput: {
    minHeight: 60,
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalSaveButton: {
    minHeight: 64,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  modalSaveText: {
    fontWeight: '800',
  },
  modalCloseButton: {
    minHeight: 64,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  modalCloseText: {
    fontWeight: '800',
  },
  backButton: {
    minHeight: 72,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#0C5F4F',
    backgroundColor: '#FFFFFF',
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
    color: '#0A3F35',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  contacts: {
    width: '100%',
    maxWidth: 560,
    gap: 18,
  },
  card: {
    width: '100%',
    minHeight: 150,
    gap: 20,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#D5E6DE',
    backgroundColor: '#FFFFFF',
    padding: 22,
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2F1EA',
    borderWidth: 3,
    borderColor: '#0C5F4F',
  },
  avatarText: {
    color: '#0A3F35',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
  },
  contactText: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  name: {
    color: '#12312A',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
  },
  relationship: {
    color: '#41675F',
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 30,
  },
  callButton: {
    minHeight: 72,
    borderRadius: 20,
    backgroundColor: '#0C5F4F',
    borderWidth: 3,
    borderColor: '#083D34',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 22,
    paddingVertical: 18,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
  },
  editButton: {
    minHeight: 64,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  editButtonText: {
    fontWeight: '800',
  },
  deleteButton: {
    minHeight: 64,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  deleteButtonText: {
    fontWeight: '800',
  },
});
