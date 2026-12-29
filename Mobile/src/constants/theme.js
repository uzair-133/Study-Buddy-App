import { PixelRatio } from "react-native";

// Normalizes font sizes against Android system fontScale so Mobile matches Web CSS px 1:1
const systemScale = Math.max(1, Math.min(PixelRatio.getFontScale(), 1.35));
export const fs = (size) => Math.round((size * 1.06) / systemScale);

// Exact design tokens from Frontend/src/index.css + Tailwind classes used in Frontend
export const COLORS = {
  paper: "#F1EEFB",
  paperRaised: "#FFFFFF",
  ink: "#241B3A",
  inkSoft: "#5B5270",
  violet: "#6C4FD6",
  violetTint: "rgba(108, 79, 214, 0.10)",
  violetBorder: "rgba(108, 79, 214, 0.35)",
  violetBadgeBorder: "rgba(108, 79, 214, 0.15)",
  violetGlow: "rgba(108, 79, 214, 0.08)",
  coral: "#FF7A5C",
  coralTint: "rgba(255, 122, 92, 0.10)",
  coralGlow: "rgba(255, 122, 92, 0.35)",
  mint: "#35B78C",
  mintTint: "rgba(53, 183, 140, 0.10)",
  line: "#DCD5F0",
  ruledLine: "#EDEAF7",
  divider: "#D1D5DB",
  whiteNav: "rgba(255, 255, 255, 0.85)",
  white10: "rgba(255, 255, 255, 0.10)",
  white15: "rgba(255, 255, 255, 0.16)",
  white80: "rgba(255, 255, 255, 0.80)",
  featureViolet: "#E7E1FA",
  featureCoral: "#FFE4DC",
  featureMint: "#DCF3E9",
  sky: "#0284C7",
  skyTint: "#E0F2FE",
  amber: "#D97706",
  amberTint: "#FEF3C7",
  emerald: "#059669",
  emeraldTint: "#D1FAE5",
  danger: "#DC2626",
  dangerTint: "#FEE2E2",
};

// Calibrated weights so Android Skia matches Web antialiased CSS font-semibold / font-bold
export const FONTS = {
  display: "Fraunces_600SemiBold",
  displayItalic: "Fraunces_600SemiBold_Italic",
  displayBold: "Fraunces_600SemiBold",
  sans: "Manrope_400Regular",
  sansMedium: "Manrope_400Regular",
  sansSemi: "Manrope_500Medium",
  sansBold: "Manrope_600SemiBold",
  hand: "Kalam_400Regular",
};

// Mobile-proportioned type scale matching Web mobile visual density
export const FONT_SIZE = {
  xs: fs(11.5),
  sm: fs(13.5),
  base: fs(15),
  lg: fs(17),
  xl: fs(19),
  "2xl": fs(22),
  "4xl": fs(34),
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
};

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 24,
  full: 999,
};

export const SHADOWS = {
  xs: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  sm: {
    shadowColor: COLORS.violet,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  lg: {
    shadowColor: COLORS.violet,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 6,
  },
  xl: {
    shadowColor: COLORS.violet,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 8,
  },
};
