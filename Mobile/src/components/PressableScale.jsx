import React, { useRef } from "react";
import { Animated, Pressable } from "react-native";

// Button press feedback: soft scale-down like web hover/active transitions
// Accepts containerStyle (e.g. { flex: 1 }) so flex sizing works properly inside flex rows!
export default function PressableScale({
  children,
  onPress,
  disabled = false,
  style,
  containerStyle,
  scaleTo = 0.97,
  accessibilityLabel,
  hitSlop,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value) => {
    Animated.spring(scale, {
      toValue: value,
      speed: 40,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hitSlop}
      style={containerStyle}
    >
      <Animated.View style={[style, { transform: [{ scale }] }, disabled && { opacity: 0.6 }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
