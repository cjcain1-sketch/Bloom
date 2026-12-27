import {
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_500Medium,
  AtkinsonHyperlegibleNext_700Bold,
  useFonts,
} from '@expo-google-fonts/atkinson-hyperlegible-next';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/splash-overlay';
import { PracticeBanner } from '@/components/practice-banner';
import { CallsProvider } from '@/context/calls';
import { RemindersProvider } from '@/context/reminders';
import { SettingsProvider, useSettings } from '@/context/settings';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  const { appearance, theme } = useSettings();
  const navTheme = appearance === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...navTheme,
        colors: { ...navTheme.colors, background: theme.background, text: theme.text },
      }}>
      <StatusBar style={appearance === 'dark' ? 'light' : 'dark'} />
      <AnimatedSplashOverlay />
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <PracticeBanner />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: Platform.OS === 'ios' ? 'fade' : 'fade_from_bottom',
            animationDuration: 220,
          }}
        />
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_500Medium,
    AtkinsonHyperlegibleNext_700Bold,
  });

  // Keep the splash screen up until the fonts are ready. If they fail to load,
  // carry on with the phone's own font rather than leaving the app stuck.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SettingsProvider>
      <RemindersProvider>
        <CallsProvider>
          <RootLayoutContent />
        </CallsProvider>
      </RemindersProvider>
    </SettingsProvider>
  );
}
