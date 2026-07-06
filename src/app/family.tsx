import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Contact = {
  name: string;
  initials: string;
  relationship: string;
};

const contacts: Contact[] = [
  {
    name: 'Grandma',
    initials: 'G',
    relationship: 'Grandmother',
  },
  {
    name: 'Dad',
    initials: 'D',
    relationship: 'Father',
  },
  {
    name: 'Sarah',
    initials: 'S',
    relationship: 'Sister',
  },
];

function ContactCard({ contact }: { contact: Contact }) {
  return (
    <View
      accessibilityLabel={`${contact.name}, ${contact.relationship}`}
      style={styles.card}>
      <View style={styles.identityRow}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.avatar}>
          <Text maxFontSizeMultiplier={1.2} style={styles.avatarText}>
            {contact.initials}
          </Text>
        </View>

        <View style={styles.contactText}>
          <Text maxFontSizeMultiplier={1.4} style={styles.name}>
            {contact.name}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.relationship}>
            {contact.relationship}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Call ${contact.name}`}
        accessibilityHint={`Starts a call with ${contact.name}.`}
        onPress={() => Alert.alert(`Calling ${contact.name}...`)}
        style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}>
        <SymbolView
          name={{ ios: 'phone', android: 'call', web: 'phone' }}
          size={26}
          tintColor="#FFFFFF"
        />
        <Text maxFontSizeMultiplier={1.3} style={styles.callButtonText}>
          Call
        </Text>
      </Pressable>
    </View>
  );
}

export default function FamilyScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.header}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={styles.title}>
            Family
          </Text>
          <Text maxFontSizeMultiplier={1.5} style={styles.subtitle}>
            Choose someone to call.
          </Text>
        </View>

        <View style={styles.contacts} accessibilityLabel="Family contacts">
          {contacts.map((contact) => (
            <ContactCard key={contact.name} contact={contact} />
          ))}
        </View>
      </ScrollView>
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
    gap: 34,
  },
  header: {
    width: '100%',
    maxWidth: 560,
    gap: 10,
  },
  title: {
    color: '#12312A',
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 62,
  },
  subtitle: {
    color: '#254D45',
    fontSize: 25,
    fontWeight: '600',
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
    borderRadius: 22,
    borderWidth: 3,
    borderColor: '#D5E6DE',
    backgroundColor: '#FFFFFF',
    padding: 20,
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
    minHeight: 68,
    borderRadius: 16,
    backgroundColor: '#0C5F4F',
    borderWidth: 3,
    borderColor: '#083D34',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
  },
});
