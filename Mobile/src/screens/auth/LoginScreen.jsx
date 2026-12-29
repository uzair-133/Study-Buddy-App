import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Eye, EyeOff } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { COLORS } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import useFocusReplay from "../../utils/useFocusReplay";
import MobileNavbar from "../../components/MobileNavbar";
import SiteFooter from "../../components/SiteFooter";
import FadeInView from "../../components/FadeInView";
import FormInput from "../../components/FormInput";
import PressableScale from "../../components/PressableScale";
import { authStyles as styles } from "./authStyles";

// 1-to-1 match of Frontend/src/Pages/Login.jsx (Navbar + card + Footer, data-aos="fade-up")
export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const toast = useToast();
  const { horizontalPadding } = useResponsive();
  const replay = useFocusReplay(navigation);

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
      toast.success("Login successfully!");
    } catch (err) {
      const msg =
        err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Something went wrong";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <MobileNavbar navigation={navigation} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.main, { maxWidth: 420 + horizontalPadding * 2, paddingHorizontal: horizontalPadding }]}>
            <FadeInView trigger={replay} delay={70} duration={700} distance={44}>
              <Text style={styles.brand}>StowRack Study</Text>

              <View style={styles.card}>
                <Text style={styles.heading}>Welcome back</Text>
                <Text style={styles.subheading}>Log in to pick up right where you left off.</Text>

                <View style={[styles.form, { gap: 16 }]}>
                  <FormInput
                    label="Email"
                    placeholder="you@example.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />

                  <FormInput
                    label="Password"
                    labelRight={
                      <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
                        <Text style={styles.forgotLink}>Forgot password?</Text>
                      </TouchableOpacity>
                    }
                    placeholder="Enter password"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    rightAccessory={
                      <TouchableOpacity
                        onPress={() => setShowPassword((v) => !v)}
                        style={styles.eyeBtn}
                        accessibilityLabel="Toggle password visibility"
                      >
                        {showPassword ? (
                          <EyeOff size={18} color={COLORS.inkSoft} />
                        ) : (
                          <Eye size={18} color={COLORS.inkSoft} />
                        )}
                      </TouchableOpacity>
                    }
                  />

                  {error ? (
                    <FadeInView trigger={error} duration={260} distance={8}>
                      <View style={styles.errorBox}>
                        <Text style={styles.errorText}>{error}</Text>
                      </View>
                    </FadeInView>
                  ) : null}

                  <PressableScale style={styles.primaryBtn} onPress={handleLogin} disabled={submitting}>
                    {submitting ? (
                      <>
                        <ActivityIndicator color={COLORS.paperRaised} size="small" />
                        <Text style={styles.primaryBtnText}>Logging in...</Text>
                      </>
                    ) : (
                      <Text style={styles.primaryBtnText}>Log In</Text>
                    )}
                  </PressableScale>

                  <View style={styles.switchRow}>
                    <Text style={styles.switchText}>Don't have an account?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                      <Text style={styles.switchLink}>Sign Up</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </FadeInView>
          </View>

          <SiteFooter navigation={navigation} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
