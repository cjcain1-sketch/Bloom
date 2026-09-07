import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

export default function EmergencyHelpScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}> 
      <ScrollView
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <SymbolView
              name={{ ios: 'exclamationmark.shield', android: 'warning' }}
              size={24}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[
                styles.title,
                { color: theme.text, fontSize: scaledFont(72, textScale), lineHeight: scaledFont(78, textScale) },
              ]}>
              Emergency Help
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[
              styles.subtitle,
              { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            Get help quickly and safely.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Call Family"
          accessibilityHint="Open emergency contacts to choose someone to call."
          onPress={() => router.push('/emergency-contacts')}
          style={({ pressed }) => [
            styles.callFamilyButton,
            {
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
            pressed && styles.buttonPressed,
          ]}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              styles.callFamilyButtonText,
              { color: theme.buttonText, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) },
            ]}>
            Call Family
          </Text>
        </Pressable>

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
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              styles.backButtonText,
              { color: theme.secondaryButtonText, fontSize: scaledFont(30, textScale), lineHeight: scaledFont(36, textScale) },
            ]}>
            Back
          </Text>
        </Pressable>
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
    justifyContent: 'center',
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
  callFamilyButton: {
    minHeight: 84,
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderWidth: 3,
    shadowColor: '#12312A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  callFamilyButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  backButton: {
    minHeight: 72,
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderWidth: 3,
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
  backButtonText: {
    fontWeight: '800',
    textAlign: 'center',
  },
});
