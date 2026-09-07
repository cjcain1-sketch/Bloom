import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StaggeredCard } from '@/components/animated-card';
import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

type SettingItem = {
  icon: string;
  title: string;
  subtitle: string;
  value?: string;
  onPress?: () => void;
};

function SettingCard({ setting }: { setting: SettingItem }) {
  const theme = useTheme();
  const { textScale } = useSettings();

  return (
    <Pressable
      accessibilityRole={setting.onPress ? 'button' : undefined}
      accessibilityHint={setting.onPress ? `Tap to change ${setting.title}` : undefined}
      onPress={setting.onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.cardBorder,
        },
        pressed && setting.onPress && styles.cardPressed,
      ]}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconCircle, { backgroundColor: theme.iconBackground }]}> 
          <Text style={styles.iconText}>
            {setting.icon === 'person'
              ? '👤'
              : setting.icon === 'textformat'
              ? '🔤'
              : setting.icon === 'moon'
              ? '🌙'
              : setting.icon === 'notifications'
              ? '🔔'
              : 'ℹ️'}
          </Text>
        </View>
        <View style={styles.cardText}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[
              styles.cardTitle,
              { color: theme.text, fontSize: scaledFont(28, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            {setting.title}
          </Text>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[
              styles.cardSubtitle,
              { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(28, textScale) },
            ]}>
            {setting.subtitle}
          </Text>
        </View>
        {setting.value ? (
          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              styles.cardValue,
              { color: theme.text, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) },
            ]}>
            {setting.value}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { appearanceLabel, textSizeLabel, cycleAppearance, cycleTextSize, textScale } = useSettings();

  const settings: SettingItem[] = [
    {
      icon: 'textformat',
      title: 'Text Size',
      subtitle: 'Adjust text size for easier reading.',
      value: textSizeLabel,
      onPress: cycleTextSize,
    },
    {
      icon: 'moon',
      title: 'Appearance',
      subtitle: 'Choose between Light or Dark Mode.',
      value: appearanceLabel,
      onPress: cycleAppearance,
    },
    {
      icon: 'notifications',
      title: 'Notifications',
      subtitle: 'Manage reminder notifications.',
      value: 'Enabled',
    },
    {
      icon: 'information',
      title: 'About Bloom',
      subtitle: 'Version 1.0',
    },
  ];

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
              name={{ ios: 'gearshape', android: 'settings' }}
              size={24}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[
                styles.title,
                { color: theme.text, fontSize: scaledFont(64, textScale), lineHeight: scaledFont(72, textScale) },
              ]}>
              Settings
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[
              styles.subtitle,
              { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            Manage Bloom preferences.
          </Text>
        </View>

        <View style={styles.cards}>
          {settings.map((setting, index) => (
            <StaggeredCard key={setting.title} delay={index * 70}>
              <SettingCard setting={setting} />
            </StaggeredCard>
          ))}
        </View>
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
  cards: {
    width: '100%',
    maxWidth: 560,
    gap: 18,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 3,
    padding: 22,
    shadowColor: '#12312A',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.995 }],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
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
    fontWeight: '800',
  },
  cardSubtitle: {
    fontWeight: '600',
  },
  cardValue: {
    fontWeight: '800',
  },
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
