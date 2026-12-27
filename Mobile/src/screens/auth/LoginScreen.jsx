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
import { Eye, EyeOff } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import MobileNavbar from "../../components/MobileNavbar";
import FadeInView from "../../components/FadeInView";

// 1-to-1 match of Frontend/src/Pages/Login.jsx
export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { horizontalPadding, authMaxWidth } = useResponsive();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("All fields are required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Something went wrong";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <MobileNavbar navigation={navigation} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.container, { paddingHorizontal: horizontalPadding }]}
          keyboardShouldPersistTaps="handled"
        >
          <FadeInView style={[styles.wrap, { maxWidth: authMaxWidth }]}>
            <Text style={styles.brand}>StowRack Study</Text>

            <View style={styles.card}>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>Log in to pick up right where you left off.</Text>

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
                  <EyeOff size={18} color={COLORS.inkSoft} />
                ) : (
                  <Eye size={18} color={COLORS.inkSoft} />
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
                <Text style={styles.primaryBtnText}>Log In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                <Text style={styles.linkText}>Sign up</Text>
              </TouchableOpacity>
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
  wrap: { width: "100%", alignSelf: "center" },
  brand: {
    textAlign: "center",
    fontFamily: FONTS.display,
    fontSize: 22,
    color: COLORS.ink,
    marginBottom: 18,
  },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOWS.lg,
  },
  heading: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink },
  subheading: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, marginTop: 4, marginBottom: 14 },
  errorBox: {
    backgroundColor: COLORS.coralTint,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: 10,
  },
  errorText: { fontFamily: FONTS.sansSemi, color: COLORS.coral, fontSize: 13 },
  label: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: "rgba(241, 238, 251, 0.7)",
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: "rgba(241, 238, 251, 0.7)",
    borderRadius: RADIUS.sm,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  eyeBtn: { paddingHorizontal: 12 },
  forgotLink: { alignSelf: "flex-end", marginTop: 10, marginBottom: 18 },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 13,
    borderRadius: RADIUS.sm,
    alignItems: "center",
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { fontFamily: FONTS.sansSemi, color: COLORS.paperRaised, fontSize: 15 },
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  footerText: { fontFamily: FONTS.sans, color: COLORS.inkSoft, fontSize: 13 },
  linkText: { fontFamily: FONTS.sansSemi, color: COLORS.violet, fontSize: 13 },
});
