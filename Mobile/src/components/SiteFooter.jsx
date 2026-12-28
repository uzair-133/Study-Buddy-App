import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS, FONT_SIZE } from "../constants/theme";
import { useResponsive } from "../utils/responsive";

// 1-to-1 match of Frontend/src/Components/common/Footer.jsx
// Used on Landing, Login and SignUp (same as web).
export default function SiteFooter({ navigation, onScrollToSection }) {
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();

  const goToSection = (key) => {
    if (onScrollToSection) {
      onScrollToSection(key);
    } else {
      navigation.navigate("Landing", { scrollTo: key, _ts: Date.now() });
    }
  };

  return (
    <View
      style={[
        styles.footer,
        { paddingHorizontal: horizontalPadding, maxWidth: maxContentWidth },
        isTablet && styles.footerTablet,
      ]}
    >
      <Text style={styles.text}>© 2026 StowRack Study. All rights reserved.</Text>
      <View style={[styles.links, isTablet && { paddingTop: 0 }]}>
        <TouchableOpacity onPress={() => goToSection("features")}>
          <Text style={styles.text}>Features</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => goToSection("how")}>
          <Text style={styles.text}>How its Works</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.text}>Log in</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { width: "100%", alignSelf: "center", paddingTop: 40, paddingBottom: 40 },
  footerTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  text: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.inkSoft },
  links: { flexDirection: "row", gap: 16, paddingTop: 12 },
});
