// Exact design tokens from Frontend/src/index.css + Tailwind classes used in Frontend
export const COLORS = {
  paper: "#F1EEFB",
  paperRaised: "#FFFFFF",
  ink: "#241B3A",
  inkSoft: "#5B5270",
  violet: "#6C4FD6",
  violetTint: "rgba(108, 79, 214, 0.10)", // bg-violet/10
  violetBorder: "rgba(108, 79, 214, 0.35)",
  violetBadgeBorder: "rgba(108, 79, 214, 0.15)", // border-violet/15
  violetGlow: "rgba(108, 79, 214, 0.08)", // bg-violet/8
  coral: "#FF7A5C",
  coralTint: "rgba(255, 122, 92, 0.10)", // bg-coral/10
  coralGlow: "rgba(255, 122, 92, 0.35)",
  mint: "#35B78C",
  mintTint: "rgba(53, 183, 140, 0.10)",
  line: "#DCD5F0",
  ruledLine: "#EDEAF7", // Hero lined-paper rule color
  divider: "#D1D5DB", // border-gray-300
  whiteNav: "rgba(255, 255, 255, 0.85)", // bg-white/85
  white10: "rgba(255, 255, 255, 0.10)", // bg-white/10
  white15: "rgba(255, 255, 255, 0.16)",
  white80: "rgba(255, 255, 255, 0.80)", // text-white/80
  // Feature card icon tints (Frontend/src/Components/Feature.jsx)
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

export const FONTS = {
  display: "Fraunces_600SemiBold", // font-display font-semibold
  displayItalic: "Fraunces_600SemiBold_Italic", // <em className="font-display">
  displayBold: "Fraunces_700Bold",
  sans: "Manrope_400Regular", // font-sans
  sansMedium: "Manrope_500Medium",
  sansSemi: "Manrope_600SemiBold",
  sansBold: "Manrope_700Bold",
  hand: "Kalam_400Regular", // font-hand
};

// Mobile-proportioned type scale matching Web mobile visual density
export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  base: 14,
  lg: 16,
  xl: 18,
  "2xl": 20,
  "4xl": 30,
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
};

export const RADIUS = {
  sm: 12, // rounded-xl
  md: 16, // rounded-2xl
  lg: 24, // rounded-3xl
  full: 999,
};

// Tailwind shadow-* converted to iOS shadow + Android elevation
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
