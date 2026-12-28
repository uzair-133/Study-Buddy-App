import { StyleSheet } from "react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../../constants/theme";

// Shared styles for Login / SignUp (Frontend/src/Pages/Login.jsx + SignUp.jsx)
export const authStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { flexGrow: 1 },
  // main: w-[92%] max-w-[420px] mx-auto mt-8 flex-1
  main: { width: "100%", alignSelf: "center", marginTop: 32, flexGrow: 1 },
  // h1: text-center font-display font-semibold text-xl
  brand: {
    textAlign: "center",
    fontFamily: FONTS.display,
    fontSize: FONT_SIZE.xl,
    color: COLORS.ink,
  },
  // section: bg-white border border-line rounded-3xl p-6 mt-5 shadow-lg shadow-violet/5
  card: {
    marginTop: 20,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 24,
    ...SHADOWS.lg,
    shadowOpacity: 0.06,
  },
  heading: { fontFamily: FONTS.display, fontSize: FONT_SIZE["2xl"], color: COLORS.ink },
  subheading: {
    paddingTop: 6,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.inkSoft,
  },
  form: { paddingTop: 20 },
  forgotLink: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.xs, color: COLORS.violet },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 8 },
  // bg-coral/10 border border-coral/30 text-coral text-xs font-medium px-3.5 py-2.5 rounded-xl
  errorBox: {
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.30)",
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.coral },
  // bg-violet px-4 py-3 rounded-full text-white font-semibold
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    ...SHADOWS.sm,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.base, color: COLORS.paperRaised },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    paddingTop: 4,
  },
  switchText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  switchLink: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.violet },
  // SignUp role toggle: flex bg-paper rounded-xl p-1 border border-line/60
  roleTrack: {
    flexDirection: "row",
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    padding: 4,
    borderWidth: 1,
    borderColor: "rgba(220, 213, 240, 0.6)",
  },
  roleBtn: { flex: 1, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignItems: "center" },
  roleBtnActive: { backgroundColor: COLORS.violet, ...SHADOWS.xs },
  roleText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  roleTextActive: { color: COLORS.paperRaised },
});
