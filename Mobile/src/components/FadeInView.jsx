import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

// React Native equivalent of Web AOS (duration: 700, once: true, ease-out-cubic)
export default function FadeInView({
  children,
  visible = true,
  delay = 0,
  duration = 650,
  direction = "up", // "up" | "left" | "none"
  distance = 22,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(direction === "none" ? 0 : distance)).current;
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!visible || hasAnimated.current) return;
    hasAnimated.current = true;

    Animated.parallel([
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
    ]).start();
  }, [visible, delay, duration, opacity, translate]);

  const transform =
    direction === "up"
      ? [{ translateY: translate }]
      : direction === "left"
      ? [{ translateX: translate }]
      : [];

  return (
    <Animated.View style={[style, { opacity, transform }]}>
      {children}
    </Animated.View>
  );
}
