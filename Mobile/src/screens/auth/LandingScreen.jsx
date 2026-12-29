import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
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
  Sparkles,
  Zap,
} from "lucide-react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, fs } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import MobileNavbar from "../../components/MobileNavbar";
import SiteFooter from "../../components/SiteFooter";
import FadeInView from "../../components/FadeInView";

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

const RULE_GAP = 28;
const NOTE_MIN_HEIGHT = 170;

export default function LandingScreen({ navigation, route }) {
  const scrollRef = useRef(null);
  const { horizontalPadding, maxContentWidth, isTablet, isSmallPhone, height, scaleFont } =
    useResponsive();

  const [sectionY, setSectionY] = useState({
    problem: null,
    features: null,
    how: null,
    cta: null,
  });
  // Per-block layout positions stored in refs so scrolling NEVER triggers 60fps React re-renders
  const sectionYRef = useRef({ problem: null, features: null, how: null, cta: null });
  const itemYRef = useRef({});
  const stackOffsetRef = useRef({ problem: 0, features: 0, how: 0 });
  const maxScrollBottomRef = useRef(height);
  const currentScrollYRef = useRef(0);
  const scrollRafRef = useRef(null);
  const isAutoScrollingRef = useRef(false);
  const lastHandledScrollTsRef = useRef(null);
  const [revealed, setRevealed] = useState({});

  // Hero animations: sbFadeType (4.5s) + sbBlink (0.9s steps) from index.css
  const typeOpacity = useRef(new Animated.Value(0)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fadeLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(typeOpacity, {
          toValue: 1,
          duration: 810,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(3015),
        Animated.timing(typeOpacity, {
          toValue: 0,
          duration: 675,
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

  const stopSmoothScroll = useCallback(() => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
    isAutoScrollingRef.current = false;
  }, []);

  useEffect(() => stopSmoothScroll, [stopSmoothScroll]);

  // Check which AOS blocks have entered the viewport (+60px) — only calls setRevealed when a new block unlocks
  const checkReveal = useCallback((bottom, contentHeight = 0) => {
    if (bottom > maxScrollBottomRef.current) {
      maxScrollBottomRef.current = bottom;
    }
    const maxB = maxScrollBottomRef.current;
    const sY = sectionYRef.current;
    const iY = itemYRef.current;
    const st = stackOffsetRef.current;

    const reachedEnd = contentHeight > 0 && bottom >= contentHeight - 24;

    const positions = {
      problem1: typeof sY.problem === "number" ? sY.problem + (iY.problem1 || 0) : null,
      problem2: typeof sY.problem === "number" ? sY.problem + (iY.problem2 || 0) : null,
      featuresHead: typeof sY.features === "number" ? sY.features : null,
      "feat-0":
        typeof sY.features === "number" && typeof iY["feat-0"] === "number"
          ? sY.features + st.features + iY["feat-0"]
          : null,
      "feat-1":
        typeof sY.features === "number" && typeof iY["feat-1"] === "number"
          ? sY.features + st.features + iY["feat-1"]
          : null,
      "feat-2":
        typeof sY.features === "number" && typeof iY["feat-2"] === "number"
          ? sY.features + st.features + iY["feat-2"]
          : null,
      "feat-3":
        typeof sY.features === "number" && typeof iY["feat-3"] === "number"
          ? sY.features + st.features + iY["feat-3"]
          : null,
      howHead: typeof sY.how === "number" ? sY.how : null,
      "step-0":
        typeof sY.how === "number" && typeof iY["step-0"] === "number"
          ? sY.how + st.how + iY["step-0"]
          : null,
      "step-1":
        typeof sY.how === "number" && typeof iY["step-1"] === "number"
          ? sY.how + st.how + iY["step-1"]
          : null,
      "step-2":
        typeof sY.how === "number" && typeof iY["step-2"] === "number"
          ? sY.how + st.how + iY["step-2"]
          : null,
      cta: typeof sY.cta === "number" ? sY.cta : null,
    };

    setRevealed((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const [key, y] of Object.entries(positions)) {
        if (!next[key] && (reachedEnd || (typeof y === "number" && maxB >= y + 60))) {
          next[key] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  // Smooth slower cubic-eased scroll (~650-900ms, 0 React re-renders during the glide)
  const smoothScrollTo = useCallback(
    (targetY) => {
      stopSmoothScroll();
      const startY = currentScrollYRef.current;
      const clampedTarget = Math.max(targetY, 0);
      const diff = clampedTarget - startY;
      if (Math.abs(diff) < 2) {
        checkReveal(clampedTarget + height);
        return;
      }

      isAutoScrollingRef.current = true;
      const duration = Math.min(900, Math.max(600, Math.abs(diff) * 0.45));
      const startTime = Date.now();

      const step = () => {
        const elapsed = Date.now() - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const nextY = startY + diff * eased;
        currentScrollYRef.current = nextY;
        scrollRef.current?.scrollTo({ y: nextY, animated: false });
        if (t < 1) {
          scrollRafRef.current = requestAnimationFrame(step);
        } else {
          scrollRafRef.current = null;
          isAutoScrollingRef.current = false;
          checkReveal(clampedTarget + height);
        }
      };

      scrollRafRef.current = requestAnimationFrame(step);
    },
    [stopSmoothScroll, checkReveal, height]
  );

  // ScrollToHash equivalent (in-screen & cross-screen via route.params.scrollTo)
  const scrollToSection = useCallback(
    (key) => {
      const targetY = sectionYRef.current[key] ?? sectionY[key];
      if (typeof targetY !== "number") return;

      // Pre-reveal intermediate sections above target in ONE batch so there are no blank gaps or mid-glide re-renders
      const preRevealKeys =
        key === "how"
          ? ["problem1", "problem2", "featuresHead", "feat-0", "feat-1", "feat-2", "feat-3"]
          : key === "features"
          ? ["problem1", "problem2"]
          : [];
      if (preRevealKeys.length > 0) {
        setRevealed((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const k of preRevealKeys) {
            if (!next[k]) {
              next[k] = true;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      }

      smoothScrollTo(targetY - 78);
    },
    [sectionY, smoothScrollTo]
  );

  // Cross-screen ScrollToHash (e.g. Login/SignUp -> Landing #features or #how), runs smoothly after transition settles
  useEffect(() => {
    const target = route?.params?.scrollTo;
    const ts = route?.params?._ts || target;
    if (!target || lastHandledScrollTsRef.current === ts) return;
    if (typeof sectionY[target] !== "number") return;

    lastHandledScrollTsRef.current = ts;

    // Reset to top on arrival (like Web loading /#features) before gliding smoothly down
    stopSmoothScroll();
    currentScrollYRef.current = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: false });

    let timer = null;
    const raf = requestAnimationFrame(() => {
      timer = setTimeout(() => {
        scrollToSection(target);
      }, 120);
    });

    return () => {
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
    };
  }, [route?.params?.scrollTo, route?.params?._ts, sectionY, scrollToSection, stopSmoothScroll]);

  const handleScroll = useCallback(
    (e) => {
      const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
      currentScrollYRef.current = contentOffset.y;
      if (!isAutoScrollingRef.current) {
        checkReveal(contentOffset.y + layoutMeasurement.height, contentSize.height);
      }
    },
    [checkReveal]
  );

  const isVisible = (key) => Boolean(revealed[key]);
  const containerStyle = {
    width: "100%",
    maxWidth: maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: horizontalPadding,
  };

  const ruleLines = Array.from({ length: 8 }, (_, i) => i);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <MobileNavbar
        navigation={navigation}
        onScrollToSection={scrollToSection}
        onLogoPress={() => smoothScrollTo(0)}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={stopSmoothScroll}
        scrollEventThrottle={32}
      >
        {/* ---------- Hero.jsx ---------- */}
        <View style={[styles.hero, containerStyle]}>
          <View style={styles.heroGlowViolet} pointerEvents="none" />
          <View style={styles.heroGlowCoral} pointerEvents="none" />

          <FadeInView visible direction="up" delay={60} distance={44}>
            <View style={styles.heroBadge}>
              <Sparkles size={13} color={COLORS.violet} />
              <Text style={styles.heroBadgeText}>Built for exam season</Text>
            </View>

            <Text
              style={[
                styles.heroTitle,
                {
                  fontSize: scaleFont(isTablet ? 44 : 33),
                  lineHeight: Math.round(scaleFont(isTablet ? 44 : 33) * 1.18),
                },
              ]}
            >
              Every note, slide and scribble <Text style={styles.heroTitleEm}>in one place</Text>.
            </Text>

            <Text style={styles.heroPara}>
              StowRack Study organizes your lectures, slides and handwritten notes by subject and
              chapter — then pulls it all together the moment you tell it what's on the exam.
            </Text>

            <View style={styles.heroBtnRow}>
              <TouchableOpacity
                style={[styles.primaryBtn, isSmallPhone && { width: "100%", justifyContent: "center" }]}
                onPress={() => navigation.navigate("SignUp")}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Get Started — It's Free</Text>
                <ArrowRight size={16} color={COLORS.paperRaised} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.secondaryBtn, isSmallPhone && { width: "100%", alignItems: "center" }]}
                onPress={() => scrollToSection("how")}
                activeOpacity={0.8}
              >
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
          </FadeInView>

          {/* Hero white box: handwriting -> text demo (data-aos="fade-left" delay 120) */}
          <FadeInView visible direction="left" delay={180} distance={40}>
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

              <View style={[styles.whiteBoxBody, isTablet && { flexDirection: "row" }]}>
                <View style={[styles.notePaper, isTablet && { flex: 1 }]}>
                  {ruleLines.map((i) => (
                    <View
                      key={i}
                      pointerEvents="none"
                      style={[styles.ruleLine, { top: RULE_GAP * (i + 1) - 1 }]}
                    />
                  ))}
                  <Text style={[styles.handNote, { fontSize: scaleFont(18) }]}>
                    Newton's 2nd Law:{"\n"}F = m·a — force is{"\n"}proportional to mass{"\n"}and
                    acceleration.
                  </Text>
                </View>

                <Text
                  style={[
                    styles.flowArrow,
                    { transform: [{ rotate: isTablet ? "0deg" : "90deg" }] },
                  ]}
                >
                  →
                </Text>

                <View style={[styles.darkNote, isTablet && { flex: 1 }]}>
                  <Animated.Text style={[styles.darkNoteText, { opacity: typeOpacity }]}>
                    Newton's Second Law:{"\n"}F = m × a{"\n\n"}Force equals mass times{"\n"}
                    acceleration.{" "}
                    <Animated.View style={[styles.cursor, { opacity: cursorOpacity }]} />
                  </Animated.Text>
                </View>
              </View>
            </View>
          </FadeInView>
        </View>

        <View style={[styles.hr, { marginHorizontal: horizontalPadding + 16 }]} />

        {/* ---------- ProblemStatement.jsx ---------- */}
        <View
          style={[styles.section, containerStyle]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            sectionYRef.current.problem = y;
            setSectionY((prev) => (prev.problem === y ? prev : { ...prev, problem: y }));
            checkReveal(maxScrollBottomRef.current);
          }}
        >
          <View style={isTablet ? styles.twoColRow : undefined}>
            <View
              style={isTablet && { flex: 1 }}
              onLayout={(e) => {
                itemYRef.current.problem1 = e.nativeEvent.layout.y;
                checkReveal(maxScrollBottomRef.current);
              }}
            >
              <FadeInView visible={isVisible("problem1")} direction="up" distance={44}>
                <Text style={[styles.handHeading, { color: COLORS.coral, fontSize: scaleFont(24) }]}>
                  “Where did I even save that chapter 2 handout?”
                </Text>
                <Text style={styles.problemPara}>
                  Notes are scattered across notebooks, phone photos and random folders — and the
                  night before a quiz is the worst time to go looking.
                </Text>
              </FadeInView>
            </View>

            <View
              style={isTablet ? { flex: 1 } : styles.problemSecond}
              onLayout={(e) => {
                itemYRef.current.problem2 = e.nativeEvent.layout.y;
                checkReveal(maxScrollBottomRef.current);
              }}
            >
              <FadeInView visible={isVisible("problem2")} direction="up" delay={120} distance={44}>
                <Text style={[styles.handHeading, { color: COLORS.mint, fontSize: scaleFont(24) }]}>
                  Everything, sorted, ready.
                </Text>
                <Text style={styles.problemPara}>
                  Upload once under the right subject and chapter. When a quiz or exam comes up, tell
                  StowRack Study which chapters — it gathers the notes, slides and important
                  questions for you.
                </Text>
              </FadeInView>
            </View>
          </View>
        </View>

        {/* ---------- Feature.jsx ---------- */}
        <View
          style={[styles.section, containerStyle]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            sectionYRef.current.features = y;
            setSectionY((prev) => (prev.features === y ? prev : { ...prev, features: y }));
            checkReveal(maxScrollBottomRef.current);
          }}
        >
          <FadeInView visible={isVisible("featuresHead")} direction="up" distance={44}>
            <Text style={[styles.sectionTitle, { fontSize: scaleFont(24) }]}>
              Built around how you actually study
            </Text>
            <Text style={styles.sectionSub}>
              Four pieces that work together — from the first day of class to the night before the
              exam.
            </Text>
          </FadeInView>

          <View
            style={[styles.cardStack, isTablet && styles.cardGridTablet]}
            onLayout={(e) => {
              stackOffsetRef.current.features = e.nativeEvent.layout.y;
              checkReveal(maxScrollBottomRef.current);
            }}
          >
            {FEATURES.map((item, idx) => {
              const Icon = item.icon;
              const key = `feat-${idx}`;
              return (
                <View
                  key={item.heading}
                  style={isTablet ? styles.gridHalf : undefined}
                  onLayout={(e) => {
                    itemYRef.current[key] = e.nativeEvent.layout.y;
                    checkReveal(maxScrollBottomRef.current);
                  }}
                >
                  <FadeInView
                    visible={isVisible(key)}
                    direction="up"
                    delay={isTablet ? idx * 90 : 0}
                    distance={44}
                  >
                    <View style={styles.card}>
                      <View style={[styles.featureIconBox, { backgroundColor: item.bgColor }]}>
                        <Icon size={20} color={item.iconColor} />
                      </View>
                      <Text style={styles.cardHeading}>{item.heading}</Text>
                      <Text style={styles.cardPara}>{item.para}</Text>
                    </View>
                  </FadeInView>
                </View>
              );
            })}
          </View>
        </View>

        {/* ---------- Work.jsx (id="how") ---------- */}
        <View
          style={[styles.section, styles.howSection, containerStyle]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            sectionYRef.current.how = y;
            setSectionY((prev) => (prev.how === y ? prev : { ...prev, how: y }));
            checkReveal(maxScrollBottomRef.current);
          }}
        >
          <FadeInView visible={isVisible("howHead")} direction="up" distance={44}>
            <Text style={[styles.sectionTitle, { fontSize: scaleFont(24) }]}>
              Three steps, then you're covered
            </Text>
          </FadeInView>

          <View
            style={[styles.cardStack, isTablet && styles.cardGridTablet]}
            onLayout={(e) => {
              stackOffsetRef.current.how = e.nativeEvent.layout.y;
              checkReveal(maxScrollBottomRef.current);
            }}
          >
            {STEPS.map((step, idx) => {
              const key = `step-${idx}`;
              return (
                <View
                  key={step.no}
                  style={isTablet ? styles.gridThird : undefined}
                  onLayout={(e) => {
                    itemYRef.current[key] = e.nativeEvent.layout.y;
                    checkReveal(maxScrollBottomRef.current);
                  }}
                >
                  <FadeInView
                    visible={isVisible(key)}
                    direction="up"
                    delay={isTablet ? idx * 100 : 0}
                    distance={44}
                  >
                    <View style={styles.card}>
                      <View style={styles.stepCircle}>
                        <Text style={styles.stepNo}>{step.no}</Text>
                      </View>
                      <Text style={styles.cardHeading}>{step.title}</Text>
                      <Text style={styles.cardPara}>{step.des}</Text>
                    </View>
                  </FadeInView>
                </View>
              );
            })}
          </View>
        </View>

        {/* ---------- Cta.jsx ---------- */}
        <View
          style={containerStyle}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            sectionYRef.current.cta = y;
            setSectionY((prev) => (prev.cta === y ? prev : { ...prev, cta: y }));
            checkReveal(maxScrollBottomRef.current);
          }}
        >
          <FadeInView visible={isVisible("cta")} direction="up" distance={44}>
            <View style={styles.ctaShadow}>
              <View style={styles.cta}>
                <View style={styles.ctaGlowCoral} pointerEvents="none" />
                <View style={styles.ctaGlowWhite} pointerEvents="none" />
                <View style={[styles.ctaContent, isTablet && styles.ctaContentTablet]}>
                  <View style={isTablet && { flex: 1 }}>
                    <Text style={[styles.ctaTitle, { fontSize: scaleFont(24) }]}>
                      Stop hunting for your notes.
                    </Text>
                    <Text style={styles.ctaPara}>
                      Set up your first subject in under a minute — no credit card, no clutter.
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.ctaBtn}
                    onPress={() => navigation.navigate("SignUp")}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.ctaBtnText}>Sign Up Free</Text>
                    <ArrowRight size={16} color={COLORS.violet} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </FadeInView>
        </View>

        {/* ---------- Footer.jsx ---------- */}
        <SiteFooter navigation={navigation} onScrollToSection={scrollToSection} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: 74, paddingBottom: 16, overflow: "hidden" },

  // Hero
  hero: { paddingTop: 28 },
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
    paddingVertical: 5,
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
    color: COLORS.ink,
  },
  heroTitleEm: { fontFamily: FONTS.displayItalic, color: COLORS.coral },
  heroPara: {
    paddingTop: 14,
    fontFamily: FONTS.sans,
    fontSize: fs(13.5),
    lineHeight: fs(21),
    color: COLORS.inkSoft,
  },
  heroBtnRow: {
    paddingTop: 22,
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
    paddingVertical: 13,
    borderRadius: RADIUS.full,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },
  secondaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paperRaised,
  },
  secondaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  heroChecks: {
    paddingTop: 22,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 18,
    rowGap: 8,
  },
  heroCheckItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroCheckText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.xs, color: COLORS.inkSoft },

  // Hero white box
  whiteBox: {
    marginTop: 36,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    shadowColor: COLORS.violet,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 0,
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
    top: -20,
    transform: [{ rotate: "3deg" }],
    backgroundColor: COLORS.coral,
    borderRadius: RADIUS.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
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
    lineHeight: 26,
    color: COLORS.violet,
    transform: [{ rotate: "-1deg" }],
  },
  flowArrow: { fontSize: FONT_SIZE.xl, color: COLORS.violet },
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
    lineHeight: 20,
    color: COLORS.paper,
  },
  cursor: { width: 6, height: 13, backgroundColor: COLORS.coral },

  hr: { height: 1, backgroundColor: COLORS.divider, marginTop: 24 },

  // Sections
  section: { paddingTop: 38 },
  howSection: { paddingTop: 46 },
  twoColRow: { flexDirection: "row", gap: 32 },
  handHeading: { fontFamily: FONTS.hand, lineHeight: 32 },
  problemPara: {
    paddingTop: 12,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.base,
    lineHeight: 25,
    color: COLORS.inkSoft,
  },
  problemSecond: { marginTop: 26 },
  sectionTitle: {
    fontFamily: FONTS.sansSemi,
    lineHeight: 32,
    color: COLORS.ink,
  },
  sectionSub: {
    marginTop: 6,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
    color: COLORS.inkSoft,
  },
  cardStack: { marginTop: 24, gap: 14 },
  cardGridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.5%" },
  gridThird: { width: "31.5%" },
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
    marginBottom: 14,
  },
  cardHeading: {
    paddingTop: 2,
    fontFamily: FONTS.display,
    fontSize: fs(17),
    color: COLORS.ink,
  },
  cardPara: {
    paddingTop: 10,
    paddingBottom: 2,
    fontFamily: FONTS.sans,
    fontSize: fs(13),
    lineHeight: fs(20),
    color: COLORS.inkSoft,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  stepNo: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },

  // CTA
  ctaShadow: {
    marginTop: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.violet,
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
  ctaContent: { padding: 28, gap: 22 },
  ctaContentTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 36 },
  ctaTitle: {
    fontFamily: FONTS.sansSemi,
    lineHeight: 32,
    color: COLORS.paperRaised,
  },
  ctaPara: {
    marginTop: 8,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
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
  },
  ctaBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.violet },

  // Footer
  footer: { paddingTop: 36, paddingBottom: 36 },
  footerTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  footerText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  footerLinks: { flexDirection: "row", gap: 16, paddingTop: 12 },
});
