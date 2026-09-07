import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '@/context/settings';
import { scaledFont } from '@/hooks/use-styles';
import { useTheme } from '@/hooks/use-theme';

type BloomAction = {
  label: string;
  description: string;
  variant: 'primary' | 'secondary' | 'emergency';
  route?: '/family' | '/reminders' | '/medical-information' | '/settings' | '/emergency-help';
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function HomeActionButton({ action, onPress }: { action: BloomAction; onPress: () => void }) {
  const theme = useTheme();
  const { textScale } = useSettings();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={action.label}
      accessibilityHint={action.description}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(0.97, { duration: 120, easing: Easing.out(Easing.quad) });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) });
      }}
      style={[
        styles.button,
        {
          backgroundColor: theme[`${action.variant}ButtonBackground`],
          borderColor: theme[`${action.variant}ButtonBorder`],
        },
        animatedStyle,
      ]}>
      <View style={styles.buttonContent}>
        <SymbolView
          name={
            action.label === 'Call Family'
              ? { ios: 'phone', android: 'call' }
              : action.label === 'Reminders'
              ? { ios: 'calendar', android: 'event' }
              : action.label === 'Medical Information'
              ? { ios: 'heart', android: 'favorite' }
              : action.label === 'Settings'
              ? { ios: 'gearshape', android: 'settings' }
              : { ios: 'exclamationmark.shield', android: 'warning' }
          }
          size={24}
          tintColor={theme[`${action.variant}ButtonText`]}
        />
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            styles.buttonText,
            {
              color: theme[`${action.variant}ButtonText`],
              fontSize: scaledFont(30, textScale),
              lineHeight: scaledFont(36, textScale),
            },
          ]}>
          {action.label}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const actions: BloomAction[] = [
  {
    label: 'Call Family',
    description: 'Start a call with your saved family contact.',
    variant: 'primary',
    route: '/family',
  },
  {
    label: 'Reminders',
    description: 'Review important reminders for today.',
    variant: 'secondary',
    route: '/reminders',
  },
  {
    label: 'Medical Information',
    description: 'View and edit your medical profile.',
    variant: 'secondary',
    route: '/medical-information',
  },
  {
    label: 'Settings',
    description: 'Adjust app preferences and view Bloom settings.',
    variant: 'secondary',
    route: '/settings',
  },
  {
    label: 'Emergency',
    description: 'Get emergency help right away.',
    variant: 'emergency',
    route: '/emergency-help',
  },
];

export default function HomeScreen() {
  const theme = useTheme();
  const { textScale } = useSettings();
  const { width } = useWindowDimensions();
  const isCompact = width < 420;

  const [welcomeMessage] = useState(() => {
    const welcomeMessages = [
      '🌸 Have a wonderful day.',
      '💙 Remember to stay hydrated.',
      '🌼 One step at a time.',
      "🌿 You're doing great today.",
    ];
    return welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
  });

  const now = new Date();
  const currentHour = now.getHours();
  const greeting =
    currentHour >= 5 && currentHour < 12
      ? 'Good Morning'
      : currentHour >= 12 && currentHour < 18
      ? 'Good Afternoon'
      : 'Good Evening';

  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleActionPress = (action: BloomAction) => {
    if (action.route) {
      router.push(action.route);
      return;
    }

    Alert.alert(action.label, action.description);
  };

  const titleFontSize = isCompact ? 60 : 72;
  const titleLineHeight = isCompact ? 66 : 78;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}> 
      <ScrollView
        contentContainerStyle={styles.content}
        style={[styles.scrollView, { backgroundColor: theme.background }]}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <SymbolView
              name={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
              size={56}
              tintColor={theme.text}
            />
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.4}
              style={[
                styles.title,
                {
                  color: theme.text,
                  fontSize: scaledFont(titleFontSize, textScale),
                  lineHeight: scaledFont(titleLineHeight, textScale),
                },
              ]}>
              Bloom
            </Text>
          </View>
          <Text
            maxFontSizeMultiplier={1.5}
            style={[
              styles.subtitle,
              { color: theme.textSecondary, fontSize: scaledFont(26, textScale), lineHeight: scaledFont(34, textScale) },
            ]}>
            Helping you stay connected.
          </Text>
          <View style={styles.welcomeSection}>
            <Text
              accessibilityRole="text"
              maxFontSizeMultiplier={1.4}
              style={[styles.greetingText, { color: theme.text, fontSize: scaledFont(34, textScale), lineHeight: scaledFont(40, textScale) }]}>
              {greeting}
            </Text>
            <Text
              accessibilityRole="text"
              maxFontSizeMultiplier={1.4}
              style={[styles.dateText, { color: theme.textSecondary, fontSize: scaledFont(24, textScale), lineHeight: scaledFont(30, textScale) }]}>
              {dateLabel}
            </Text>
            <Text
              accessibilityRole="text"
              maxFontSizeMultiplier={1.4}
              style={[styles.messageText, { color: theme.textSecondary, fontSize: scaledFont(22, textScale), lineHeight: scaledFont(30, textScale) }]}>
              {welcomeMessage}
            </Text>
          </View>
        </View>

        <View style={styles.actions} accessibilityLabel="Bloom actions">
          {actions.map((action) => (
            <HomeActionButton key={action.label} action={action} onPress={() => handleActionPress(action)} />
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
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
    gap: 36,
  },
  header: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 18,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: '#12312A',
    fontSize: 72,
    fontWeight: '800',
    lineHeight: 78,
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 60,
    lineHeight: 66,
  },
  subtitle: {
    color: '#254D45',
    fontSize: 26,
    fontWeight: '600',
    lineHeight: 34,
    textAlign: 'center',
  },
  welcomeSection: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    paddingBottom: 10,
  },
  greetingText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  dateText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  messageText: {
    fontWeight: '600',
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 520,
    gap: 18,
  },
  button: {
    minHeight: 88,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderWidth: 3,
    shadowColor: '#12312A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryButton: {
    backgroundColor: '#0C5F4F',
    borderColor: '#083D34',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderColor: '#0C5F4F',
  },
  emergencyButton: {
    backgroundColor: '#B42318',
    borderColor: '#7A1A13',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttonText: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
    textAlign: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#0A3F35',
  },
  emergencyButtonText: {
    color: '#FFFFFF',
  },
});
