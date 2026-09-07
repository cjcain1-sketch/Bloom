import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { SettingsProvider, useSettings } from '@/context/settings';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  const { appearance, theme } = useSettings();
  const navTheme = appearance === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider value={{ ...navTheme, colors: { ...navTheme.colors, background: theme.background, text: theme.text } }}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: Platform.OS === 'ios' ? 'fade' : 'fade_from_bottom',
          animationDuration: 220,
        }}
      />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <RootLayoutContent />
    </SettingsProvider>
  );
}
