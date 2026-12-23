import { useEffect, type PropsWithChildren } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type StaggeredCardProps = PropsWithChildren<{
  /** Milliseconds to wait before fading in, so a list appears one item after another. */
  delay?: number;
}>;

/** Gently fades content in. Skipped entirely if the person has turned on "reduce motion". */
export function StaggeredCard({ children, delay = 0 }: StaggeredCardProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const translateY = useSharedValue(reduceMotion ? 0 : 8);

  useEffect(() => {
    if (reduceMotion) return;

    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.quad) });
      translateY.value = withTiming(0, { duration: 320, easing: Easing.out(Easing.quad) });
    }, delay);

    return () => clearTimeout(timeout);
  }, [delay, reduceMotion, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
