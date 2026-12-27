import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Space } from '@/constants/theme';
import { useSettings } from '@/context/settings';

/** Shown at the top of every screen while Practice Mode is on, so nobody mistakes it for real information. */
export function PracticeBanner() {
  const { theme, practiceMode } = useSettings();
  const insets = useSafeAreaInsets();

  if (!practiceMode) return null;

  return (
    <View
      accessibilityRole="header"
      style={[styles.banner, { backgroundColor: theme.practiceBackground, paddingTop: insets.top + Space.sm }]}>
      <AppText variant="label" style={{ color: theme.practiceText, textAlign: 'center' }}>
        Practice Mode: made-up information. No calls are placed.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: Space.md,
    paddingBottom: Space.sm,
  },
});
