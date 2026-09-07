import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StaggeredCard } from '@/components/animated-card';
import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

type Reminder = {
  category: string;
  title: string;
  time: string;
};

const initialReminders: Reminder[] = [
  { category: 'Medication', title: 'Take Morning Medication', time: '8:00 AM' },
  { category: 'Exercise', title: 'Go for a Walk', time: '10:00 AM' },
  { category: 'Water', title: 'Drink Water', time: 'Every 2 Hours' },
  { category: 'Family', title: 'Call Family', time: '7:00 PM' },
];

const REMINDERS_STORAGE_KEY = '@bloom:reminders';

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Medication':
      return '💊';
    case 'Exercise':
      return '🚶';
    case 'Water':
      return '💧';
    case 'Family':
      return '👨‍👩‍👧';
    default:
      return '📝';
  }
}

async function loadSavedReminders(): Promise<Reminder[] | null> {
  try {
    const stored = await AsyncStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored) as Reminder[];
    if (!Array.isArray(parsed)) return null;

    return sortReminders(parsed);
  } catch (error) {
    console.error('Failed to load reminders:', error);
    return null;
  }
}

async function saveReminders(reminders: Reminder[]) {
  try {
    await AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  } catch (error) {
    console.error('Failed to save reminders:', error);
  }
}

function parseReminderTime(time: string) {
  const normalized = time.trim().toUpperCase();
  const match = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3];

  if (hour === 12) hour = 0;
  if (period === 'PM') hour += 12;

  return hour * 60 + minute;
}

function sortReminders(reminders: Reminder[]) {
  return [...reminders].sort((a, b) => parseReminderTime(a.time) - parseReminderTime(b.time));
}

function AnimatedModalSurface({
  visible,
  onRequestClose,
  children,
  contentStyle,
}: {
  visible: boolean;
  onRequestClose: () => void;
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const [isMounted, setIsMounted] = useState(false);
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
      overlayOpacity.setValue(0);
      modalOpacity.setValue(0);
      modalScale.setValue(0.95);

      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(modalScale, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    if (!isMounted) return;

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0.95,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => setIsMounted(false));
  }, [isMounted, modalOpacity, modalScale, overlayOpacity, visible]);

  if (!isMounted) return null;

  return (
    <Modal visible transparent onRequestClose={onRequestClose} animationType="none">
      <Animated.View style={[styles.modalOverlay, { opacity: overlayOpacity }]}>
        <Animated.View
          style={[
            styles.modalContent,
            contentStyle,
            { opacity: modalOpacity, transform: [{ scale: modalScale }] },
          ]}>
          {children}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

function ReminderCard({ reminder, onEdit, onDelete }: { reminder: Reminder; onEdit: () => void; onDelete: () => void }) {
  const theme = useTheme();
  const { textScale } = useSettings();

  return (
    <View
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }]}
      accessibilityLabel={`${reminder.title}, ${reminder.time}`}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconCircle, { backgroundColor: theme.iconBackground }]}> 
          <Text style={styles.iconText}>{getCategoryIcon(reminder.category)}</Text>
        </View>
        <View style={styles.cardText}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.cardTitle, { color: theme.text, fontSize: scaledFont(28, textScale), lineHeight: scaledFont(34, textScale) }]}> 
            {reminder.title}
          </Text>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.cardTime, { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) }]}> 
            {reminder.time}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: theme.badgeBackground }]}> 
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.statusBadgeText, { color: theme.badgeText, fontSize: scaledFont(18, textScale), lineHeight: scaledFont(24, textScale) }]}> 
            Today
          </Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${reminder.title}`}
          accessibilityHint="Open this reminder in edit mode."
          onPress={onEdit}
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
            style={[
              styles.editButtonText,
              { color: theme.secondaryButtonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) },
            ]}>
            Edit
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${reminder.title}`}
          accessibilityHint="Delete this reminder after confirmation."
          onPress={() => {
            console.log('Delete button pressed for', reminder.title);
            try {
              onDelete();
            } catch (e) {
              console.log('Error calling onDelete from card:', e);
              throw e;
            }
          }}
          style={({ pressed }) => [
            styles.deleteButton,
            {
              backgroundColor: theme.secondaryButtonBackground,
              borderColor: '#E55353',
            },
            pressed && styles.buttonPressed,
          ]}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              styles.editButtonText,
              { color: '#E55353', fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) },
            ]}>
            Delete
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function RemindersScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();
  const [reminders, setReminders] = useState<Reminder[]>(() => sortReminders(initialReminders));
  const [modalVisible, setModalVisible] = useState(false);
  const [reminderName, setReminderName] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderCategory, setReminderCategory] = useState('Medication');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const isEditing = editingIndex !== null;

  useEffect(() => {
    (async () => {
      const saved = await loadSavedReminders();
      if (saved) {
        setReminders(saved);
      }
    })();
  }, []);

  const resetModalForm = () => {
    setEditingIndex(null);
    setReminderName('');
    setReminderTime('');
    setReminderCategory('Medication');
  };

  const handleCancel = () => {
    setModalVisible(false);
    resetModalForm();
  };

  const openAddReminder = () => {
    resetModalForm();
    setModalVisible(true);
  };

  const openEditReminder = (index: number, reminder: Reminder) => {
    setEditingIndex(index);
    setReminderName(reminder.title);
    setReminderTime(reminder.time);
    setReminderCategory(reminder.category);
    setModalVisible(true);
  };

  const confirmDeleteReminder = (index: number) => {
    console.log('confirmDeleteReminder called for index', index);
    // Use an in-app confirmation modal to ensure the prompt is visible
    setPendingDeleteIndex(index);
  };

  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null);

  const cancelPendingDelete = () => {
    console.log('cancelPendingDelete');
    setPendingDeleteIndex(null);
  };

  const performPendingDelete = () => {
    const index = pendingDeleteIndex;
    if (index === null) return;
    console.log("Performing pending delete for index", index);
    setReminders((currentReminders) => {
      console.log('setReminders updater executing, current length:', currentReminders.length);
      const nextReminders = currentReminders.filter((_, reminderIndex) => reminderIndex !== index);
      saveReminders(nextReminders);
      return nextReminders;
    });
    setPendingDeleteIndex(null);
  };

  const handleSaveReminder = () => {
    if (!reminderName.trim()) {
      alert('Please enter a reminder name before saving.');
      return;
    }

    if (!reminderTime.trim()) {
      alert('Please enter a reminder time before saving.');
      return;
    }

    const newReminder: Reminder = {
      category: reminderCategory,
      title: reminderName.trim(),
      time: reminderTime.trim(),
    };

    const nextReminders = sortReminders(
      isEditing
        ? reminders.map((reminder, index) => (index === editingIndex ? newReminder : reminder))
        : [...reminders, newReminder],
    );

    setReminders(nextReminders);
    saveReminders(nextReminders);
    setModalVisible(false);
    resetModalForm();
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
        </View>

        <View style={styles.header}>
          <View style={styles.titleRow}>
            <SymbolView
              name={{ ios: 'calendar', android: 'event' }}
              size={24}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[styles.title, { color: theme.text, fontSize: scaledFont(64, textScale), lineHeight: scaledFont(72, textScale) }]}> 
              Reminders
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[
              styles.subtitle,
              { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            Today&apos;s important reminders.
          </Text>
        </View>

        {reminders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[styles.emptyTitle, { color: theme.text, fontSize: scaledFont(32, textScale), lineHeight: scaledFont(40, textScale) }]}> 
              No reminders yet.
            </Text>
            <Text
              maxFontSizeMultiplier={1.4}
              style={[styles.emptySubtitle, { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(30, textScale) }]}> 
              Tap 'Add Reminder' to create your first reminder.
            </Text>
          </View>
        ) : (
          <View style={styles.cards}>
            {reminders.map((reminder, index) => (
              <StaggeredCard key={`${reminder.title}-${reminder.time}`} delay={index * 70}>
                <ReminderCard
                  reminder={reminder}
                  onEdit={() => openEditReminder(index, reminder)}
                  onDelete={() => confirmDeleteReminder(index)}
                />
              </StaggeredCard>
            ))}
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add Reminder"
          accessibilityHint="Opens a form to add a new reminder."
          onPress={openAddReminder}
          style={({ pressed }) => [
            styles.addButton,
            {
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
            pressed && styles.buttonPressed,
          ]}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              styles.addButtonText,
              { color: theme.buttonText, fontSize: scaledFont(28, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            + Add Reminder
          </Text>
        </Pressable>

        <AnimatedModalSurface
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
          contentStyle={{ backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            style={[styles.modalTitle, { color: theme.text, fontSize: scaledFont(32, textScale), lineHeight: scaledFont(38, textScale) }]}> 
            {isEditing ? 'Edit Reminder' : 'Add Reminder'}
          </Text>

          <Text style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}>Reminder Name</Text>
          <TextInput
            value={reminderName}
            onChangeText={setReminderName}
            placeholder="Morning medication"
            placeholderTextColor={theme.textSecondary}
            style={[styles.textInput, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}
          />

          <Text style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}>Time</Text>
          <TextInput
            value={reminderTime}
            onChangeText={setReminderTime}
            placeholder="8:00 AM"
            placeholderTextColor={theme.textSecondary}
            style={[styles.textInput, { color: theme.text, borderColor: theme.cardBorder, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}
          />

          <Text style={[styles.fieldLabel, { color: theme.text, fontSize: scaledFont(20, textScale), lineHeight: scaledFont(26, textScale) }]}>Category</Text>
          <View style={styles.categoryRow}>
            {['Medication', 'Exercise', 'Water', 'Family', 'Other'].map((category) => (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityLabel={category}
                accessibilityState={{ selected: reminderCategory === category }}
                onPress={() => setReminderCategory(category)}
                style={({ pressed }) => [
                  styles.categoryButton,
                  {
                    backgroundColor: reminderCategory === category ? theme.buttonBackground : theme.backgroundElement,
                    borderColor: theme.cardBorder,
                    opacity: pressed ? 0.86 : 1,
                  },
                ]}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    styles.categoryButtonText,
                    {
                      color: reminderCategory === category ? theme.buttonText : theme.text,
                      fontSize: scaledFont(18, textScale),
                      lineHeight: scaledFont(24, textScale),
                    },
                  ]}>
                  {category}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.modalActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              accessibilityHint="Close the reminder form without saving."
              onPress={() => setModalVisible(false)}
              style={({ pressed }) => [
                styles.modalActionButton,
                {
                  backgroundColor: theme.secondaryButtonBackground,
                  borderColor: theme.secondaryButtonBorder,
                },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.modalActionText,
                  { color: theme.secondaryButtonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) },
                ]}>
                Cancel
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isEditing ? 'Update reminder' : 'Save reminder'}
              accessibilityHint={isEditing ? 'Update the existing reminder.' : 'Save the new reminder.'}
              onPress={handleSaveReminder}
              style={({ pressed }) => [
                styles.modalActionButton,
                {
                  backgroundColor: theme.buttonBackground,
                  borderColor: theme.buttonBorder,
                },
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.modalActionText,
                  { color: theme.buttonText, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) },
                ]}>
                {isEditing ? 'Update' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </AnimatedModalSurface>
        <AnimatedModalSurface
          visible={pendingDeleteIndex !== null}
          onRequestClose={cancelPendingDelete}
          contentStyle={{ backgroundColor: theme.backgroundElement, borderColor: theme.cardBorder }}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            style={[styles.modalTitle, { color: theme.text, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) }]}> 
            Delete Reminder
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[{ color: theme.textSecondary, fontSize: scaledFont(18, textScale), lineHeight: scaledFont(24, textScale), textAlign: 'center' }]}> 
            Are you sure you want to delete this reminder?
          </Text>

          <View style={styles.modalActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel delete"
              onPress={cancelPendingDelete}
              style={({ pressed }) => [
                styles.modalActionButton,
                {
                  backgroundColor: theme.secondaryButtonBackground,
                  borderColor: theme.secondaryButtonBorder,
                },
                pressed && styles.buttonPressed,
              ]}>
              <Text style={[styles.modalActionText, { color: theme.secondaryButtonText, fontSize: scaledFont(20, textScale) }]}>Cancel</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Confirm delete"
              onPress={performPendingDelete}
              style={({ pressed }) => [
                styles.modalActionButton,
                {
                  backgroundColor: theme.buttonBackground,
                  borderColor: theme.buttonBackground,
                },
                pressed && styles.buttonPressed,
              ]}>
              <Text style={[styles.modalActionText, { color: '#FFFFFF', fontSize: scaledFont(20, textScale) }]}>Delete</Text>
            </Pressable>
          </View>
        </AnimatedModalSurface>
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
    color: '#12312A',
    fontSize: 64,
    fontWeight: '800',
    lineHeight: 72,
    textAlign: 'center',
  },
  subtitle: {
    color: '#254D45',
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 34,
    textAlign: 'center',
  },
  cards: {
    width: '100%',
    maxWidth: 560,
    gap: 18,
  },
  emptyState: {
    width: '100%',
    maxWidth: 560,
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    width: '100%',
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  cardActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  editButton: {
    flex: 1,
    minHeight: 60,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  deleteButton: {
    flex: 1,
    minHeight: 60,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E2F1EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 34,
  },
  cardText: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  cardTitle: {
    color: '#12312A',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  cardTime: {
    color: '#41675F',
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 28,
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#D5E6DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadgeText: {
    color: '#0C5F4F',
    fontSize: 18,
    fontWeight: '700',
  },
  addButton: {
    width: '100%',
    maxWidth: 560,
    minHeight: 72,
    borderRadius: 24,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    marginTop: 24,
    shadowColor: '#12312A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
  addButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 24,
    borderWidth: 3,
    padding: 24,
    gap: 18,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  modalTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  editButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  fieldLabel: {
    fontWeight: '700',
    marginBottom: 8,
  },
  textInput: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 16,
  },
  categoryRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 18,
  },
  categoryButton: {
    minHeight: 54,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryButtonText: {
    fontWeight: '700',
    textAlign: 'center',
  },
  modalActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
    marginTop: 8,
  },
  modalActionButton: {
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
  modalActionText: {
    fontWeight: '800',
    textAlign: 'center',
  },
});
