import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

// React Native equivalent of Web AOS (duration: 700, ease-out-cubic).
// - `visible`: animate only once it becomes true (scroll reveal)
// - `trigger`: any changing value (e.g. screen focus count) replays the animation
export default function FadeInView({
  children,
  visible = true,
  trigger,
  delay = 0,
  duration = 700,
  direction = "up", // "up" | "down" | "left" | "right" | "none"
  distance = 24,
  style,
}) {
  const startOffset =
    direction === "none" ? 0 : direction === "down" || direction === "right" ? -distance : distance;

  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(startOffset)).current;
  const lastTrigger = useRef(undefined);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!visible) return;

    const isReplay = trigger !== undefined && trigger !== lastTrigger.current;
    if (hasAnimated.current && !isReplay) return;

    lastTrigger.current = trigger;
    hasAnimated.current = true;

    opacity.setValue(0);
    translate.setValue(startOffset);

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translate, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [visible, trigger, delay, duration, startOffset, opacity, translate]);

  const transform =
    direction === "up" || direction === "down"
      ? [{ translateY: translate }]
      : direction === "left" || direction === "right"
      ? [{ translateX: translate }]
      : [];

  return <Animated.View style={[style, { opacity, transform }]}>{children}</Animated.View>;
}
