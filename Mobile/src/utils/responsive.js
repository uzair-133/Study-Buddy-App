import { useWindowDimensions } from "react-native";
import { fs } from "../constants/theme";

// Responsive breakpoints matching mobile phones (small/standard/large) and tablets
export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isSmallPhone = width < 360;
  const isTablet = width >= 600;
  const isLargeTablet = width >= 900;

  // Fluid horizontal padding and centered max container width
  const horizontalPadding = isTablet ? 28 : isSmallPhone ? 12 : 16;
  const maxContentWidth = isLargeTablet ? 920 : isTablet ? 680 : width;
  const authMaxWidth = 420;

  // Responsive font scaling normalized for Web mobile parity
  const scaleFont = (size) => {
    if (isSmallPhone) return fs(Math.round(size * 0.88));
    if (isTablet) return fs(Math.round(size * 1.05));
    return fs(size);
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
