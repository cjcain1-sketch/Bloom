import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

type BloomAction = {
  label: string;
  description: string;
  variant: 'primary' | 'secondary' | 'emergency';
  route?: '/family';
};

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
  },
  {
    label: 'Emergency',
    description: 'Get emergency help right away.',
    variant: 'emergency',
  },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 420;

  const handleActionPress = (action: BloomAction) => {
    if (action.route) {
      router.push(action.route);
      return;
    }

    Alert.alert(action.label, action.description);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        style={styles.scrollView}
        bounces={false}
        alwaysBounceVertical={false}>
        <View style={styles.header}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            style={[styles.title, isCompact && styles.titleCompact]}>
            Bloom
          </Text>
          <Text maxFontSizeMultiplier={1.5} style={styles.subtitle}>
            Helping you stay connected.
          </Text>
        </View>

        <View style={styles.actions} accessibilityLabel="Bloom actions">
          {actions.map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              accessibilityHint={action.description}
              onPress={() => handleActionPress(action)}
              style={({ pressed }) => [
                styles.button,
                styles[`${action.variant}Button`],
                pressed && styles.buttonPressed,
              ]}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.buttonText, styles[`${action.variant}ButtonText`]]}>
                {action.label}
              </Text>
            </Pressable>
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
    gap: 44,
  },
  header: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
    gap: 14,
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
  actions: {
    width: '100%',
    maxWidth: 520,
    gap: 18,
  },
  button: {
    minHeight: 88,
    borderRadius: 18,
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
  buttonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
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
