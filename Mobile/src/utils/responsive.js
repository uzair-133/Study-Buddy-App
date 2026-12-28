import { useWindowDimensions } from "react-native";

// Responsive breakpoints matching mobile phones (small/standard/large) and tablets
export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isSmallPhone = width < 360;
  const isTablet = width >= 600;
  const isLargeTablet = width >= 900;

  // Fluid horizontal padding and centered max container width
  const horizontalPadding = isTablet ? 28 : isSmallPhone ? 14 : 20;
  const maxContentWidth = isLargeTablet ? 920 : isTablet ? 680 : width;
  const authMaxWidth = 440;

  // Compact mobile font scaling so RN text matches Web mobile view proportions
  const scaleFont = (size) => {
    if (isSmallPhone) return Math.round(size * 0.82);
    if (isTablet) return Math.round(size * 1.0);
    return Math.round(size * 0.88);
  };

  return {
    width,
    height,
    isSmallPhone,
    isTablet,
    isLargeTablet,
    horizontalPadding,
    maxContentWidth,
    authMaxWidth,
    scaleFont,
  };
}
