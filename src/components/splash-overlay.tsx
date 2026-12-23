import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/ui/app-text';
import { Space } from '@/constants/theme';
import { useTheme } from '@/context/settings';

const splashKeyframe = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.96 }] },
  20: { opacity: 1, transform: [{ scale: 1 }] },
  85: { opacity: 1, transform: [{ scale: 1 }] },
  100: { opacity: 0, transform: [{ scale: 0.96 }] },
});

/**
 * Bloom's own opening screen. It sits on top of the app, hands over from the phone's
 * native splash screen, fades the logo in and out, then removes itself.
 */
export function AnimatedSplashOverlay() {
  const theme = useTheme();
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const content = (
    <View style={styles.content}>
      <Image style={styles.logo} source={require('@/assets/images/bloom-leaf-logo.png')} />
      <AppText variant="title">Bloom</AppText>
    </View>
  );

  if (animate) {
    return (
      <Animated.View
        entering={splashKeyframe.duration(1800).withCallback((finished) => {
          'worklet';
          if (finished) {
            scheduleOnRN(setVisible, false);
          }
        })}
        style={[styles.overlay, { backgroundColor: theme.background }]}>
        {content}
      </Animated.View>
    );
  }

  return (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => setAnimate(true));
      }}
      style={[styles.overlay, { backgroundColor: theme.background }]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  content: {
    alignItems: 'center',
    gap: Space.md,
  },
  logo: {
    width: 92,
    height: 92,
  },
});
