import { router } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ContentWidth, Space } from '@/constants/theme';
import { useSettings } from '@/context/settings';

import { AppText } from './app-text';
import { Button } from './button';
import { Icon, type IconName } from './icon';

type ScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Show the Back button. Every screen except Home has one, always in the same place. */
  back?: boolean;
  /** Vertically centre the content (used by Home). */
  centered?: boolean;
  /** Use the largest title style (used by Home). */
  hero?: boolean;
}>;

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

/**
 * The frame every screen shares: safe area, scrolling, a readable column width,
 * a Back button in a fixed spot, and the title.
 */
export function Screen({
  title,
  subtitle,
  icon,
  back = true,
  centered = false,
  hero = false,
  children,
}: ScreenProps) {
  const { theme, textScale } = useSettings();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, centered && styles.centered]}
        keyboardShouldPersistTaps="handled"
        bounces={false}>
        <View style={styles.column}>
          {back ? (
            <Button
              label="Back"
              icon="back"
              variant="secondary"
              size="medium"
              fullWidth={false}
              hint="Go back to the previous screen."
              onPress={goBack}
            />
          ) : null}

          <View style={styles.header}>
            <View style={styles.titleRow}>
              {icon ? (
                <Icon name={icon} size={Math.round((hero ? 52 : 36) * textScale)} color={theme.text} />
              ) : null}
              <AppText
                variant={hero ? 'hero' : 'title'}
                align="center"
                accessibilityRole="header"
                style={styles.title}>
                {title}
              </AppText>
            </View>
            {subtitle ? (
              <AppText color="textSecondary" align="center">
                {subtitle}
              </AppText>
            ) : null}
          </View>

          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.xl,
  },
  centered: {
    justifyContent: 'center',
  },
  column: {
    width: '100%',
    maxWidth: ContentWidth,
    gap: Space.lg,
  },
  header: {
    gap: Space.sm,
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.md,
  },
  title: {
    flexShrink: 1,
  },
});
