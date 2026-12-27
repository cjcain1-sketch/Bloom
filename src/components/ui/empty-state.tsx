import { StyleSheet, View } from 'react-native';

import { Space } from '@/constants/theme';

import { AppText } from './app-text';

/** Shown when a list has nothing in it yet. Says what the list is for and what to do next. */
export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.container}>
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText color="textSecondary" align="center">
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Space.sm,
    paddingVertical: Space.lg,
  },
});
