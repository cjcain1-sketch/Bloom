import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Radius, Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';

type CardProps = ViewProps & {
  style?: StyleProp<ViewStyle>;
};

/** A bordered surface that groups related content. */
export function Card({ style, ...props }: CardProps) {
  const theme = useTheme();

  return (
    <View
      {...props}
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    borderRadius: Radius.lg,
    borderWidth: 2,
    padding: Space.lg,
    gap: Space.md,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
});
