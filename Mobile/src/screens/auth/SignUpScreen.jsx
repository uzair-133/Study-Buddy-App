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
import { useAuth } from "../../context/AuthContext";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function SignUpScreen({ navigation }) {
  const { signup } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async () => {
    setError("");
    if (name.trim().length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }
    if (!email.trim() || password.length < 6) {
      setError("Enter a valid email and a password (min 6 characters).");
      return;
    }

    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), password, role });
      navigation.replace("CheckYourEmail", { email: email.trim() });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Sign up failed. Please try again.";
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.sub}>Join StowRack Study as a Student or Teacher</Text>

          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>I am a</Text>
            <View style={styles.roleRow}>
              {["student", "teacher"].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.roleBtn, role === item && styles.roleBtnActive]}
                  onPress={() => setRole(item)}
                >
                  <Text style={[styles.roleText, role === item && styles.roleTextActive]}>
                    {item === "student" ? "Student" : "Teacher"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ali Khan"
              placeholderTextColor={COLORS.inkSoft}
              value={name}
              onChangeText={setName}
            />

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
            <TextInput
              style={styles.input}
              placeholder="Minimum 6 characters"
              placeholderTextColor={COLORS.inkSoft}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity
              style={[styles.primaryBtn, submitting && styles.disabledBtn]}
              onPress={handleSignUp}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.paperRaised} />
              ) : (
                <Text style={styles.primaryBtnText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.linkText}>Sign In</Text>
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
  title: { fontFamily: FONTS.display, fontSize: 26, color: COLORS.ink, textAlign: "center" },
  sub: { fontFamily: FONTS.sans, fontSize: 14, color: COLORS.inkSoft, textAlign: "center", marginTop: 4, marginBottom: SPACING.lg },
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
  roleRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
  roleBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    backgroundColor: COLORS.paper,
  },
  roleBtnActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  roleText: { fontFamily: FONTS.sansBold, color: COLORS.inkSoft },
  roleTextActive: { color: COLORS.paperRaised },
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
    marginTop: 20,
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { fontFamily: FONTS.sansBold, color: COLORS.paperRaised, fontSize: 16 },
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  footerText: { fontFamily: FONTS.sans, color: COLORS.inkSoft, fontSize: 14 },
  linkText: { fontFamily: FONTS.sansBold, color: COLORS.violet, fontSize: 14 },
});
