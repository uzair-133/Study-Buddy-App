import React, { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

// React Native 1-to-1 equivalent of Web AOS (duration: 700, once: true, easing: ease-out-cubic).
// - `visible`: animates once it becomes true (scroll reveal)
// - `trigger`: changing value (e.g. screen focus count) replays the animation cleanly
export default function FadeInView({
  children,
  visible = true,
  trigger,
  delay = 0,
  duration = 700,
  direction = "up", // "up" | "down" | "left" | "right" | "none"
  distance = 44,
  style,
}) {
  const startOffset =
    direction === "none" ? 0 : direction === "down" || direction === "right" ? -distance : distance;

  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(startOffset)).current;
  const lastTrigger = useRef(undefined);
  const hasAnimated = useRef(false);
  const runningAnim = useRef(null);

  useEffect(() => {
    if (!visible) return;

    const isReplay = trigger !== undefined && trigger !== lastTrigger.current;
    if (hasAnimated.current && !isReplay) return;

    lastTrigger.current = trigger;
    hasAnimated.current = true;

    runningAnim.current?.stop();
    opacity.setValue(0);
    translate.setValue(startOffset);

    const anim = Animated.parallel([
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

    runningAnim.current = anim;
    anim.start();
  }, [visible, trigger, delay, duration, startOffset, opacity, translate]);

  const transform =
    direction === "up" || direction === "down"
      ? [{ translateY: translate }]
      : direction === "left" || direction === "right"
      ? [{ translateX: translate }]
      : [];

  return (
    <Animated.View
      collapsable={false}
      needsOffscreenAlphaCompositing
      renderToHardwareTextureAndroid
      style={[style, { opacity, transform }]}
    >
      {children}
    </Animated.View>
  );
}
