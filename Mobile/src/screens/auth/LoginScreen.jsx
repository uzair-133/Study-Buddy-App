import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BookOpen, Eye, EyeOff } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Unable to sign in. Check your internet connection.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brandBox}>
            <View style={styles.logoCircle}>
              <BookOpen color={COLORS.paperRaised} size={28} />
            </View>
            <Text style={styles.brandTitle}>StowRack Study</Text>
            <Text style={styles.brandSub}>Sign in to continue your study workspace</Text>
          </View>

          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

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

            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.inkSoft}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)} style={styles.eyeBtn}>
                {showPassword ? (
                  <EyeOff size={20} color={COLORS.inkSoft} />
                ) : (
                  <Eye size={20} color={COLORS.inkSoft} />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPassword")}
              style={styles.forgotLink}
            >
              <Text style={styles.linkText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryBtn, submitting && styles.disabledBtn]}
              onPress={handleLogin}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.paperRaised} />
              ) : (
                <Text style={styles.primaryBtnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                <Text style={styles.linkText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, justifyContent: "center", padding: SPACING.lg },
  brandBox: { alignItems: "center", marginBottom: SPACING.lg },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  brandTitle: { fontFamily: FONTS.display, fontSize: 26, color: COLORS.ink },
  brandSub: { fontFamily: FONTS.sans, fontSize: 14, color: COLORS.inkSoft, marginTop: 4, textAlign: "center" },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  errorBox: {
    backgroundColor: COLORS.dangerLight,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  errorText: { fontFamily: FONTS.sansSemi, color: COLORS.danger, fontSize: 13 },
  label: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink, marginBottom: 6, marginTop: 10 },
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
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontFamily: FONTS.sans, fontSize: 15, color: COLORS.ink },
  eyeBtn: { paddingHorizontal: 12 },
  forgotLink: { alignSelf: "flex-end", marginTop: 10, marginBottom: 18 },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { fontFamily: FONTS.sansBold, color: COLORS.paperRaised, fontSize: 16 },
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  footerText: { fontFamily: FONTS.sans, color: COLORS.inkSoft, fontSize: 14 },
  linkText: { fontFamily: FONTS.sansBold, color: COLORS.violet, fontSize: 14 },
});
