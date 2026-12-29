import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BookOpen, Menu, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, fs } from "../constants/theme";
import { useResponsive } from "../utils/responsive";
import FadeInView from "./FadeInView";

// Matches Frontend/src/Components/common/Navbar.jsx floating sticky overlay
export default function MobileNavbar({ navigation, onScrollToSection, onLogoPress }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const insets = useSafeAreaInsets();

  const handleSectionPress = (sectionKey) => {
    setMenuOpen(false);
    if (onScrollToSection) {
      onScrollToSection(sectionKey);
    } else {
      // Cross-screen ScrollToHash equivalent (e.g. from Login/SignUp -> Landing#features)
      navigation.navigate("Landing", { scrollTo: sectionKey, _ts: Date.now() });
    }
  };

  const handleLogo = () => {
    setMenuOpen(false);
    if (onLogoPress) {
      onLogoPress();
    } else {
      navigation.navigate("Landing");
    }
  };

  const handleNavigate = (screen) => {
    setMenuOpen(false);
    navigation.navigate(screen);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.headerWrap,
        {
          top: insets.top + 10,
          paddingHorizontal: horizontalPadding,
          maxWidth: maxContentWidth,
        },
      ]}
    >
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.logoRow} onPress={handleLogo} activeOpacity={0.8}>
          <View style={styles.logoBadge}>
            <BookOpen size={17} color={COLORS.paperRaised} />
          </View>
          <Text style={styles.logoText}>StowRack Study</Text>
        </TouchableOpacity>

        {isTablet ? (
          <View style={styles.tabletNav}>
            <TouchableOpacity onPress={() => handleSectionPress("features")}>
              <Text style={styles.tabletLink}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSectionPress("how")}>
              <Text style={styles.tabletLink}>How it works</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabletLoginBtn} onPress={() => handleNavigate("Login")}>
              <Text style={styles.tabletLoginText}>Log in</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabletSignupBtn} onPress={() => handleNavigate("SignUp")}>
              <Text style={styles.tabletSignupText}>Sign Up Free</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Pressable
            onPress={() => setMenuOpen((prev) => !prev)}
            style={({ pressed }) => [styles.menuBtn, pressed && { backgroundColor: COLORS.paper }]}
            accessibilityLabel="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} color={COLORS.ink} /> : <Menu size={20} color={COLORS.ink} />}
          </Pressable>
        )}
      </View>

      {!isTablet && menuOpen ? (
        <FadeInView duration={220} distance={10} style={[styles.menuPanelWrap, { left: horizontalPadding, right: horizontalPadding }]}>
          <View style={styles.menuPanel}>
            <TouchableOpacity onPress={() => handleSectionPress("features")}>
              <Text style={styles.menuLink}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSectionPress("how")}>
              <Text style={styles.menuLink}>How it works</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <View style={styles.menuBtnRow}>
              <TouchableOpacity
                style={styles.menuOutlineBtn}
                onPress={() => handleNavigate("Login")}
                activeOpacity={0.8}
              >
                <Text style={styles.menuOutlineText}>Log in</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuFilledBtn}
                onPress={() => handleNavigate("SignUp")}
                activeOpacity={0.85}
              >
                <Text style={styles.menuFilledText}>Sign Up Free</Text>
              </TouchableOpacity>
            </View>
          </View>
        </FadeInView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignSelf: "center",
    zIndex: 50,
  },
  navBar: {
    height: 60,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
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
  logoText: { fontFamily: FONTS.display, fontSize: fs(17.5), color: COLORS.ink },
  menuBtn: { padding: 8, borderRadius: RADIUS.sm },
  tabletNav: { flexDirection: "row", alignItems: "center", gap: 18 },
  tabletLink: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  tabletLoginBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.full },
  tabletLoginText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  tabletSignupBtn: {
    backgroundColor: COLORS.violet,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    ...SHADOWS.xs,
  },
  tabletSignupText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },
  menuPanelWrap: {
    position: "absolute",
    top: 70,
    zIndex: 60,
  },
  menuPanel: {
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
});
