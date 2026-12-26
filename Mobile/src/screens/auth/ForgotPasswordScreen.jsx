import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../../api/axios";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function ForgotPasswordScreen({ navigation }) {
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
      setMessage(res.data?.message || "Password reset link sent to your email.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset link.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.sub}>Enter your email and we will send you a reset link.</Text>

        <View style={styles.card}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {message ? <Text style={styles.successText}>{message}</Text> : null}

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={COLORS.inkSoft}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <TouchableOpacity
            style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.paperRaised} />
            ) : (
              <Text style={styles.primaryBtnText}>Send Reset Link</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.linkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flex: 1, justifyContent: "center", padding: SPACING.lg },
  title: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink, textAlign: "center" },
  sub: { fontFamily: FONTS.sans, fontSize: 14, color: COLORS.inkSoft, textAlign: "center", marginTop: 6, marginBottom: SPACING.lg },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  errorText: { fontFamily: FONTS.sansSemi, color: COLORS.danger, fontSize: 13, marginBottom: 10 },
  successText: { fontFamily: FONTS.sansBold, color: COLORS.mint, fontSize: 13, marginBottom: 10 },
  label: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.sans,
    fontSize: 15,
    color: COLORS.ink,
  },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: "center",
    marginTop: 18,
  },
  primaryBtnText: { fontFamily: FONTS.sansBold, color: COLORS.paperRaised, fontSize: 15 },
  backBtn: { alignItems: "center", marginTop: 16 },
  linkText: { fontFamily: FONTS.sansBold, color: COLORS.violet, fontSize: 14 },
});
