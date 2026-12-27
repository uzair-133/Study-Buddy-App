import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  CircleQuestionMark,
  FilePenLine,
  Menu,
  Sparkles,
  X,
  Zap,
} from "lucide-react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../../constants/theme";

// Content copied 1:1 from Frontend/src/Components/Feature.jsx
const FEATURES = [
  {
    icon: BookOpen,
    iconColor: COLORS.violet,
    bgColor: COLORS.featureViolet,
    heading: "Subject & chapter folders",
    para: "Lectures, slides, activities and coursework, filed exactly where you'd look for them.",
  },
  {
    icon: Zap,
    iconColor: COLORS.coral,
    bgColor: COLORS.featureCoral,
    heading: "Smart exam prep",
    para: "Pick your chapters — get every related note, slide and question pulled into one view.",
  },
  {
    icon: FilePenLine,
    iconColor: COLORS.mint,
    bgColor: COLORS.featureMint,
    heading: "Handwriting to text",
    para: "Snap a photo of handwritten notes and StowRack Study converts it to searchable text.",
  },
  {
    icon: CircleQuestionMark,
    iconColor: COLORS.violet,
    bgColor: COLORS.featureViolet,
    heading: "Important questions",
    para: "Keep the questions that actually show up on papers, attached to the right chapter.",
  },
];

// Content copied 1:1 from Frontend/src/Components/Work.jsx
const STEPS = [
  {
    no: 1,
    title: "Set up your subjects",
    des: "Create a subject for each course, then chapters underneath — Math, Chapter 2, and so on.",
  },
  {
    no: 2,
    title: "Upload as you go",
    des: "Drop in lecture notes, slides or a photo of your handwriting right after class.",
  },
  {
    no: 3,
    title: "Prep before the exam",
    des: "Select the chapters being tested — StowRack Study gathers everything relevant, instantly.",
  },
];

const HERO_CHECKS = ["AI Quiz from PDFs", "Smart Study Planner", "Teacher & Student Classes"];

// Lined-paper rules: web uses repeating-linear-gradient(#fff, #fff 27px, #EDEAF7 28px)
const RULE_GAP = 28;
const NOTE_MIN_HEIGHT = 170; // min-h-42.5

export default function LandingScreen({ navigation }) {
  const scrollRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sectionY, setSectionY] = useState({ features: 0, how: 0 });

  // Hero animations: sbFadeType (4.5s) + sbBlink (0.9s steps) from index.css
  const typeOpacity = useRef(new Animated.Value(0)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fadeLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(typeOpacity, {
          toValue: 1,
          duration: 810, // 0% -> 18%
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(3015), // hold 18% -> 85%
        Animated.timing(typeOpacity, {
          toValue: 0,
          duration: 675, // 85% -> 100%
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0, duration: 0, delay: 450, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 0, delay: 450, useNativeDriver: true }),
      ])
    );
    fadeLoop.start();
    blinkLoop.start();
    return () => {
      fadeLoop.stop();
      blinkLoop.stop();
    };
  }, [typeOpacity, cursorOpacity]);

  const scrollToSection = (key) => {
    setMenuOpen(false);
    scrollRef.current?.scrollTo({ y: Math.max(sectionY[key] - 16, 0), animated: true });
  };

  const goTo = (screen) => {
    setMenuOpen(false);
    navigation.navigate(screen);
  };

  const ruleLines = Array.from({ length: 8 }, (_, i) => i);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      {/* Navbar.jsx -> sticky mobile header (logo + menu icon) */}
      <View style={styles.headerWrap}>
        <View style={styles.navBar}>
          <View style={styles.logoRow}>
            <View style={styles.logoBadge}>
              <BookOpen size={17} color={COLORS.paperRaised} />
            </View>
            <Text style={styles.logoText}>StowRack Study</Text>
          </View>
          <Pressable
            onPress={() => setMenuOpen((prev) => !prev)}
            style={({ pressed }) => [styles.menuBtn, pressed && { backgroundColor: COLORS.paper }]}
            accessibilityLabel="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} color={COLORS.ink} /> : <Menu size={20} color={COLORS.ink} />}
          </Pressable>
        </View>

        {menuOpen ? (
          <View style={styles.menuPanel}>
            <TouchableOpacity onPress={() => scrollToSection("features")}>
              <Text style={styles.menuLink}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToSection("how")}>
              <Text style={styles.menuLink}>How it works</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <View style={styles.menuBtnRow}>
              <TouchableOpacity style={styles.menuOutlineBtn} onPress={() => goTo("Login")}>
                <Text style={styles.menuOutlineText}>Log in</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuFilledBtn} onPress={() => goTo("SignUp")}>
                <Text style={styles.menuFilledText}>Sign Up Free</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- Hero.jsx ---------- */}
        <View style={styles.hero}>
          <View style={styles.heroGlowViolet} pointerEvents="none" />
          <View style={styles.heroGlowCoral} pointerEvents="none" />

          <View style={styles.heroBadge}>
            <Sparkles size={13} color={COLORS.violet} />
            <Text style={styles.heroBadgeText}>Built for exam season</Text>
          </View>

          <Text style={styles.heroTitle}>
            Every note, slide and scribble <Text style={styles.heroTitleEm}>in one place</Text>.
          </Text>

          <Text style={styles.heroPara}>
            StowRack Study organizes your lectures, slides and handwritten notes by subject and
            chapter — then pulls it all together the moment you tell it what's on the exam.
          </Text>

          <View style={styles.heroBtnRow}>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => goTo("SignUp")}>
              <Text style={styles.primaryBtnText}>Get Started — It's Free</Text>
              <ArrowRight size={16} color={COLORS.paperRaised} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => scrollToSection("how")}>
              <Text style={styles.secondaryBtnText}>See how it works</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.heroChecks}>
            {HERO_CHECKS.map((label) => (
              <View key={label} style={styles.heroCheckItem}>
                <CircleCheck size={14} color={COLORS.mint} />
                <Text style={styles.heroCheckText}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Hero white box: handwriting -> text demo */}
          <View style={styles.whiteBox}>
            <View style={styles.whiteBoxTop}>
              <Text style={styles.whiteBoxLabel}>Chapter 3 · Photo upload</Text>
              <View style={styles.whiteBoxTagWrap}>
                <View style={styles.coralTag}>
                  <Text style={styles.coralTagText}>Handwriting → Text</Text>
                </View>
                <Text style={styles.autoText}>Auto-converted</Text>
              </View>
            </View>

            <View style={styles.whiteBoxBody}>
              <View style={styles.notePaper}>
                {ruleLines.map((i) => (
                  <View
                    key={i}
                    pointerEvents="none"
                    style={[styles.ruleLine, { top: RULE_GAP * (i + 1) - 1 }]}
                  />
                ))}
                <Text style={styles.handNote}>
                  Newton's 2nd Law:{"\n"}F = m·a — force is{"\n"}proportional to mass{"\n"}and
                  acceleration.
                </Text>
              </View>

              <Text style={styles.flowArrow}>→</Text>

              <View style={styles.darkNote}>
                <Animated.Text style={[styles.darkNoteText, { opacity: typeOpacity }]}>
                  Newton's Second Law:{"\n"}F = m × a{"\n\n"}Force equals mass times{"\n"}
                  acceleration.{" "}
                  <Animated.View style={[styles.cursor, { opacity: cursorOpacity }]} />
                </Animated.Text>
              </View>
            </View>
          </View>
        </View>

        {/* <hr className="mt-4 mx-10 border-gray-300" /> */}
        <View style={styles.hr} />

        {/* ---------- ProblemStatement.jsx ---------- */}
        <View style={styles.section}>
          <Text style={[styles.handHeading, { color: COLORS.coral }]}>
            “Where did I even save that chapter 2 handout?”
          </Text>
          <Text style={styles.problemPara}>
            Notes are scattered across notebooks, phone photos and random folders — and the night
            before a quiz is the worst time to go looking.
          </Text>

          <Text style={[styles.handHeading, styles.problemSecond, { color: COLORS.mint }]}>
            Everything, sorted, ready.
          </Text>
          <Text style={styles.problemPara}>
            Upload once under the right subject and chapter. When a quiz or exam comes up, tell
            StowRack Study which chapters — it gathers the notes, slides and important questions
            for you.
          </Text>
        </View>

        {/* ---------- Feature.jsx (grid -> vertical stack) ---------- */}
        <View
          style={styles.section}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionY((prev) => ({ ...prev, features: y }));
          }}
        >
          <Text style={styles.sectionTitle}>Built around how you actually study</Text>
          <Text style={styles.sectionSub}>
            Four pieces that work together — from the first day of class to the night before the
            exam.
          </Text>

          <View style={styles.cardStack}>
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <View key={item.heading} style={styles.card}>
                  <View style={[styles.featureIconBox, { backgroundColor: item.bgColor }]}>
                    <Icon size={20} color={item.iconColor} />
                  </View>
                  <Text style={styles.cardHeading}>{item.heading}</Text>
                  <Text style={styles.cardPara}>{item.para}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* ---------- Work.jsx (id="how") ---------- */}
        <View
          style={[styles.section, styles.howSection]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionY((prev) => ({ ...prev, how: y }));
          }}
        >
          <Text style={styles.sectionTitle}>Three steps, then you're covered</Text>

          <View style={styles.cardStack}>
            {STEPS.map((step) => (
              <View key={step.no} style={styles.card}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNo}>{step.no}</Text>
                </View>
                <Text style={styles.cardHeading}>{step.title}</Text>
                <Text style={styles.cardPara}>{step.des}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ---------- Cta.jsx ---------- */}
        <View style={styles.ctaShadow}>
          <View style={styles.cta}>
            <View style={styles.ctaGlowCoral} pointerEvents="none" />
            <View style={styles.ctaGlowWhite} pointerEvents="none" />
            <View style={styles.ctaContent}>
              <View>
                <Text style={styles.ctaTitle}>Stop hunting for your notes.</Text>
                <Text style={styles.ctaPara}>
                  Set up your first subject in under a minute — no credit card, no clutter.
                </Text>
              </View>
              <TouchableOpacity style={styles.ctaBtn} onPress={() => goTo("SignUp")}>
                <Text style={styles.ctaBtnText}>Sign Up Free</Text>
                <ArrowRight size={16} color={COLORS.violet} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ---------- Footer.jsx ---------- */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 StowRack Study. All rights reserved.</Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={() => scrollToSection("features")}>
              <Text style={styles.footerText}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToSection("how")}>
              <Text style={styles.footerText}>How its Works</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo("Login")}>
              <Text style={styles.footerText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // bg-paper min-h-screen
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 8, overflow: "hidden" },

  // ----- Navbar (sticky top-4, w-[90%], rounded-2xl, h-16, px-5) -----
  headerWrap: {
    width: "90%",
    alignSelf: "center",
    marginTop: 16,
    zIndex: 40,
  },
  navBar: {
    height: 64,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.whiteNav,
    borderWidth: 1,
    borderColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...SHADOWS.sm,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.xs,
  },
  logoText: { fontFamily: FONTS.display, fontSize: FONT_SIZE.xl, color: COLORS.ink },
  menuBtn: { padding: 8, borderRadius: RADIUS.sm },
  menuPanel: {
    position: "absolute",
    top: 72, // h-16 + mt-2
    left: 0,
    right: 0,
    padding: 20,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 12,
    ...SHADOWS.xl,
  },
  menuLink: {
    fontFamily: FONTS.sansSemi,
    fontSize: FONT_SIZE.sm,
    color: COLORS.inkSoft,
    paddingVertical: 4,
  },
  menuDivider: { height: 1, backgroundColor: COLORS.line, marginVertical: 4 },
  menuBtnRow: { flexDirection: "row", gap: 12 },
  menuOutlineBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
  },
  menuOutlineText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  menuFilledBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.violet,
    alignItems: "center",
  },
  menuFilledText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },

  // ----- Hero (w-[90%] pt-12) -----
  hero: { width: "90%", alignSelf: "center", paddingTop: 48 },
  // Web uses blur-3xl; RN core has no blur, so the same translucent colors are used as soft circles
  heroGlowViolet: {
    position: "absolute",
    top: -40,
    left: -64,
    width: 288,
    height: 288,
    borderRadius: 144,
    backgroundColor: COLORS.violetGlow,
  },
  heroGlowCoral: {
    position: "absolute",
    top: 40,
    right: -40,
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: COLORS.coralTint,
  },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.violetTint,
    borderWidth: 1,
    borderColor: COLORS.violetBadgeBorder,
  },
  heroBadgeText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.xs, color: COLORS.violet },
  heroTitle: {
    paddingTop: 16,
    fontFamily: FONTS.display,
    fontSize: FONT_SIZE["4xl"],
    lineHeight: 42, // leading-[1.16]
    color: COLORS.ink,
  },
  heroTitleEm: { fontFamily: FONTS.displayItalic, color: COLORS.coral },
  heroPara: {
    paddingTop: 16,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 23, // leading-relaxed
    color: COLORS.inkSoft,
  },
  heroBtnRow: {
    paddingTop: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    ...SHADOWS.sm,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },
  secondaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paperRaised,
  },
  secondaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  heroChecks: {
    paddingTop: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 20,
    rowGap: 8,
  },
  heroCheckItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroCheckText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.xs, color: COLORS.inkSoft },

  // Hero white box (mt-10 rounded-2xl border shadow-xl)
  whiteBox: {
    marginTop: 40,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOWS.xl,
  },
  whiteBoxTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  whiteBoxLabel: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.inkSoft },
  whiteBoxTagWrap: { alignItems: "flex-end" },
  coralTag: {
    top: -20, // relative -top-5
    transform: [{ rotate: "3deg" }],
    backgroundColor: COLORS.coral,
    borderRadius: RADIUS.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
    ...SHADOWS.sm,
  },
  coralTagText: { fontFamily: FONTS.sansSemi, fontSize: 11, color: COLORS.paperRaised },
  autoText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.xs, color: COLORS.inkSoft, marginTop: -12 },
  whiteBoxBody: { padding: 16, gap: 12, alignItems: "center" },
  notePaper: {
    width: "100%",
    minHeight: NOTE_MIN_HEIGHT,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paperRaised,
    padding: 16,
    justifyContent: "center",
    overflow: "hidden",
  },
  ruleLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.ruledLine,
  },
  handNote: {
    fontFamily: FONTS.hand,
    fontSize: FONT_SIZE.lg,
    lineHeight: 25, // leading-snug
    color: COLORS.violet,
    transform: [{ rotate: "-1deg" }],
  },
  flowArrow: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.violet,
    transform: [{ rotate: "90deg" }],
  },
  darkNote: {
    width: "100%",
    minHeight: NOTE_MIN_HEIGHT,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.ink,
    padding: 16,
    justifyContent: "center",
    overflow: "hidden",
  },
  darkNoteText: {
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.xs,
    lineHeight: 20, // leading-relaxed
    color: COLORS.paper,
  },
  cursor: { width: 6, height: 13, backgroundColor: COLORS.coral },

  // <hr className="mt-4 mx-10 border-gray-300" />
  hr: { height: 1, backgroundColor: COLORS.divider, marginTop: 16, marginHorizontal: 40 },

  // ----- Shared section container (w-[90%] pt-10) -----
  section: { width: "90%", alignSelf: "center", paddingTop: 40 },
  howSection: { paddingTop: 48 },

  // ProblemStatement
  handHeading: { fontFamily: FONTS.hand, fontSize: FONT_SIZE["2xl"], lineHeight: 32 },
  problemPara: {
    paddingTop: 16,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.base,
    lineHeight: 26,
    color: COLORS.inkSoft,
  },
  problemSecond: { marginTop: 24 },

  // Feature + Work headings
  sectionTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: FONT_SIZE["2xl"],
    lineHeight: 32,
    color: COLORS.ink,
  },
  sectionSub: {
    marginTop: 4,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.base,
    lineHeight: 24,
    color: COLORS.inkSoft,
  },
  cardStack: { marginTop: 32, gap: 16 },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 20,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  cardHeading: {
    paddingTop: 4,
    fontFamily: FONTS.display,
    fontSize: 18,
    color: COLORS.ink,
  },
  cardPara: {
    paddingTop: 12,
    paddingBottom: 4,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 23,
    color: COLORS.inkSoft,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  stepNo: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },

  // ----- Cta (rounded-3xl bg-violet mt-14 shadow-lg) -----
  ctaShadow: {
    width: "90%",
    alignSelf: "center",
    marginTop: 56,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.violet,
    ...SHADOWS.lg,
  },
  cta: { borderRadius: RADIUS.lg, overflow: "hidden" },
  ctaGlowCoral: {
    position: "absolute",
    top: -64,
    right: -48,
    width: 224,
    height: 224,
    borderRadius: 112,
    backgroundColor: COLORS.coral,
    opacity: 0.25,
  },
  ctaGlowWhite: {
    position: "absolute",
    bottom: -64,
    left: -48,
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: COLORS.white10,
  },
  ctaContent: { padding: 32, gap: 24 },
  ctaTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: FONT_SIZE["2xl"],
    lineHeight: 32,
    color: COLORS.paperRaised,
  },
  ctaPara: {
    marginTop: 8,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
    color: COLORS.white80,
  },
  ctaBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.paperRaised,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
    ...SHADOWS.sm,
  },
  ctaBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.violet },

  // ----- Footer (pt-10 pb-10) -----
  footer: { width: "90%", alignSelf: "center", paddingTop: 40, paddingBottom: 40 },
  footerText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  footerLinks: { flexDirection: "row", gap: 16, paddingTop: 12 },
});
