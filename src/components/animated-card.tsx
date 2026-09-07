import React, { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type StaggeredCardProps = {
  children: React.ReactNode;
  delay?: number;
};

export function StaggeredCard({ children, delay = 0 }: StaggeredCardProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(8);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.quad) });
      translateY.value = withTiming(0, { duration: 320, easing: Easing.out(Easing.quad) });
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
