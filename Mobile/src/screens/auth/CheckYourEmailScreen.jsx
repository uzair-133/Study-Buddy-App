import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mail } from "lucide-react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function CheckYourEmailScreen({ route, navigation }) {
  const email = route.params?.email || "your email";

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Mail size={32} color={COLORS.violet} />
          </View>
          <Text style={styles.title}>Check Your Inbox</Text>
          <Text style={styles.body}>
            We sent a verification link to <Text style={styles.bold}>{email}</Text>. Open the email
            and tap the link to activate your account, then sign in here.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.replace("Login")}
          >
            <Text style={styles.primaryBtnText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flex: 1, justifyContent: "center", padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.violetLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  title: { fontFamily: FONTS.display, fontSize: 22, color: COLORS.ink, marginBottom: 8 },
  body: { fontFamily: FONTS.sans, fontSize: 14, color: COLORS.inkSoft, textAlign: "center", lineHeight: 22, marginBottom: 22 },
  bold: { fontFamily: FONTS.sansBold, color: COLORS.ink },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: { fontFamily: FONTS.sansBold, color: COLORS.paperRaised, fontSize: 15 },
});
