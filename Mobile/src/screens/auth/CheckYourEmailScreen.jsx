import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mail } from "lucide-react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import MobileNavbar from "../../components/MobileNavbar";
import FadeInView from "../../components/FadeInView";

// 1-to-1 match of Frontend/src/Components/CheckYourEmail.jsx
export default function CheckYourEmailScreen({ route, navigation }) {
  const email = route.params?.email || "your email";
  const { horizontalPadding } = useResponsive();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <MobileNavbar navigation={navigation} />
      <ScrollView contentContainerStyle={[styles.container, { paddingHorizontal: horizontalPadding }]}>
        <FadeInView style={styles.wrap}>
          {/* max-w-md text-center bg-paper-raised border border-line rounded-2xl p-8 */}
          <View style={styles.card}>
            <FadeInView delay={150} direction="none" duration={500}>
              <Mail size={40} color={COLORS.violet} style={{ alignSelf: "center", marginBottom: 16 }} />
            </FadeInView>
            <Text style={styles.title}>Check your inbox</Text>
            <Text style={styles.body}>
              We've sent a verification link to <Text style={styles.bold}>{email}</Text>. Click the link
              in the email to activate your account.
            </Text>
            <TouchableOpacity onPress={() => navigation.replace("Login")}>
              <Text style={styles.link}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </FadeInView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, justifyContent: "center", paddingTop: 84, paddingBottom: 24 },
  wrap: { width: "100%", maxWidth: 448, alignSelf: "center" },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 32,
    alignItems: "center",
    ...SHADOWS.sm,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: FONT_SIZE["2xl"],
    color: COLORS.ink,
    marginBottom: 8,
    textAlign: "center",
  },
  body: {
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    lineHeight: 21,
    color: COLORS.inkSoft,
    textAlign: "center",
    marginBottom: 24,
  },
  bold: { fontFamily: FONTS.sansBold, color: COLORS.ink },
  link: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.violet },
});
