import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft } from "lucide-react-native";
import api from "../../api/axios";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import useFocusReplay from "../../utils/useFocusReplay";
import FadeInView from "../../components/FadeInView";
import FormInput from "../../components/FormInput";
import PressableScale from "../../components/PressableScale";

// 1-to-1 match of Frontend/src/Pages/Forget.jsx
export default function ForgotPasswordScreen({ navigation }) {
  const { horizontalPadding } = useResponsive();
  const replay = useFocusReplay(navigation);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    setMessage("");
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/api/auth/forgot-password", { email: email.trim() });
      setMessage(res.data?.message || "Password reset link sent to your email");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={[styles.container, { paddingHorizontal: horizontalPadding }]}
          keyboardShouldPersistTaps="handled"
        >
          <FadeInView trigger={replay} style={styles.wrap}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
              <ArrowLeft size={16} color={COLORS.violet} />
              <Text style={styles.backText}>Back to Log in</Text>
            </TouchableOpacity>

            {/* w-full max-w-md bg-paper-raised border border-line rounded-2xl p-8 */}
            <View style={styles.card}>
              <Text style={styles.title}>Forgot Password?</Text>
              <Text style={styles.sub}>Enter your email and we'll send you a reset link.</Text>

              <View style={{ gap: 16 }}>
                <FadeInView trigger={replay} delay={150} distance={14}>
                  <FormInput
                    placeholder="you@example.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />
                </FadeInView>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}
                {message ? <Text style={styles.successText}>{message}</Text> : null}

                <FadeInView trigger={replay} delay={230} distance={14}>
                  <PressableScale style={styles.primaryBtn} onPress={handleSubmit} disabled={submitting}>
                    {submitting ? (
                      <>
                        <ActivityIndicator color={COLORS.paperRaised} size="small" />
                        <Text style={styles.primaryBtnText}>Sending...</Text>
                      </>
                    ) : (
                      <Text style={styles.primaryBtnText}>Send Reset Link</Text>
                    )}
                  </PressableScale>
                </FadeInView>
              </View>
            </View>
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  wrap: { width: "100%", maxWidth: 448, alignSelf: "center" },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 14 },
  backText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.violet },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 32,
    ...SHADOWS.sm,
  },
  title: { fontFamily: FONTS.display, fontSize: FONT_SIZE["2xl"], color: COLORS.ink, marginBottom: 8 },
  sub: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, lineHeight: 20, color: COLORS.inkSoft, marginBottom: 24 },
  errorText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.coral },
  successText: { fontFamily: FONTS.sans, fontSize: FONT_SIZE.sm, color: COLORS.mint },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 13,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    ...SHADOWS.sm,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.base, color: COLORS.paperRaised },
});
