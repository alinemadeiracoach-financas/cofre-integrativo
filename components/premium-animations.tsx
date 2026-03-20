/**
 * Premium Animations for Cofre Integrativo
 * Microanimações elegantes e transições suaves
 */

import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutUp,
} from 'react-native-reanimated';
import { View } from 'react-native';

/**
 * Fade In animation - suave e elegante
 */
export function PremiumFadeIn({ children, delay = 0 }: any) {
  return (
    <Animated.View
      entering={FadeIn.delay(delay).duration(600).easing(Easing.inOut(Easing.cubic))}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Slide In animation - transição suave de cima para baixo
 */
export function PremiumSlideIn({ children, delay = 0 }: any) {
  return (
    <Animated.View
      entering={SlideInDown.delay(delay).duration(500).easing(Easing.inOut(Easing.cubic))}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Scale animation - abertura tipo "cofre"
 */
export function VaultOpenAnimation({ children }: any) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withTiming(1, {
      duration: 600,
      easing: Easing.inOut(Easing.cubic),
    });
    opacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.inOut(Easing.cubic),
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
}

/**
 * Pulse animation - efeito de respiração sutil
 */
export function PulseAnimation({ children, duration = 2000 }: any) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    const pulse = () => {
      opacity.value = withTiming(0.6, {
        duration: duration / 2,
        easing: Easing.inOut(Easing.sine),
      });
      setTimeout(() => {
        opacity.value = withTiming(1, {
          duration: duration / 2,
          easing: Easing.inOut(Easing.sine),
        });
      }, duration / 2);
    };

    const interval = setInterval(pulse, duration);
    return () => clearInterval(interval);
  }, [duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
}

/**
 * Shimmer animation - efeito de brilho premium
 */
export function ShimmerAnimation({ children }: any) {
  const translateX = useSharedValue(-100);

  useEffect(() => {
    translateX.value = withTiming(400, {
      duration: 2000,
      easing: Easing.inOut(Easing.cubic),
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={animatedStyle}>
        {children}
      </Animated.View>
    </View>
  );
}

/**
 * Bounce animation - feedback elegante ao toque
 */
export function BounceAnimation({ children, onPress }: any) {
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withTiming(0.95, {
      duration: 100,
      easing: Easing.inOut(Easing.cubic),
    });
    setTimeout(() => {
      scale.value = withTiming(1, {
        duration: 200,
        easing: Easing.inOut(Easing.cubic),
      });
    }, 100);
    onPress?.();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
}

/**
 * Stagger animation - múltiplos elementos com delay
 */
export function StaggerAnimation({ children, itemCount = 3, delay = 100 }: any) {
  return (
    <View>
      {Array.isArray(children) ? (
        children.map((child, index) => (
          <PremiumFadeIn key={index} delay={index * delay}>
            {child}
          </PremiumFadeIn>
        ))
      ) : (
        <PremiumFadeIn delay={0}>{children}</PremiumFadeIn>
      )}
    </View>
  );
}
