import { StyleSheet } from "react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, fs } from "../../constants/theme";

// Shared styles for Login / SignUp (Frontend/src/Pages/Login.jsx + SignUp.jsx)
export const authStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { flexGrow: 1, paddingTop: 78 },
  // main: w-[92%] max-w-[420px] mx-auto mt-8 flex-1
  main: { width: "100%", alignSelf: "center", marginTop: 26, flexGrow: 1 },
  // h1: text-center font-display font-semibold text-xl
  brand: {
    textAlign: "center",
    fontFamily: FONTS.display,
    fontSize: fs(19),
    color: COLORS.ink,
  },
  // section: bg-white border border-line rounded-3xl p-6 mt-5 shadow-lg shadow-violet/5
  card: {
    marginTop: 18,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 22,
    shadowColor: COLORS.violet,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 0,
  },
  heading: { fontFamily: FONTS.display, fontSize: fs(21), color: COLORS.ink },
  subheading: {
    paddingTop: 6,
    fontFamily: FONTS.sans,
    fontSize: fs(13),
    lineHeight: fs(19),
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
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.paperRaised },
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
  roleBtnActive: { backgroundColor: COLORS.violet },
  roleText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  roleTextActive: { color: COLORS.paperRaised },
});
