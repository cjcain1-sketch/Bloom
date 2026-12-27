import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/context/settings';
import { photoUri } from '@/lib/contact-photos';
import { getInitials } from '@/lib/contacts';

import { AppText } from './app-text';

type AvatarProps = {
  name: string;
  /** Saved photo file name, if the person has one. */
  photo?: string;
  size?: number;
};

/**
 * A round picture of a person, or their initials when there is no photo.
 * Hidden from screen readers because the name is always written next to it.
 */
export function Avatar({ name, photo, size = 64 }: AvatarProps) {
  const theme = useTheme();
  const uri = photoUri(photo);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.iconBackground,
          borderColor: theme.primaryBorder,
        },
      ]}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" />
      ) : (
        <AppText variant={size >= 80 ? 'title' : 'heading'}>{getInitials(name)}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
