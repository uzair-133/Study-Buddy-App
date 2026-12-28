import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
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
import { COLORS } from "../../constants/theme";
import { useResponsive } from "../../utils/responsive";
import useFocusReplay from "../../utils/useFocusReplay";
import MobileNavbar from "../../components/MobileNavbar";
import SiteFooter from "../../components/SiteFooter";
import FadeInView from "../../components/FadeInView";
import FormInput from "../../components/FormInput";
import PressableScale from "../../components/PressableScale";
import { authStyles as styles } from "./authStyles";

// 1-to-1 match of Frontend/src/Pages/SignUp.jsx (Navbar + card + Footer, data-aos="fade-up")
export default function SignUpScreen({ navigation }) {
  const { signup } = useAuth();
  const { horizontalPadding } = useResponsive();
  const replay = useFocusReplay(navigation);

  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Sliding pill animation for the Student / Teacher toggle
  const [trackWidth, setTrackWidth] = useState(0);
  const pillX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(pillX, {
      toValue: role === "student" ? 0 : 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [role, pillX]);

  const pillWidth = trackWidth > 0 ? (trackWidth - 8) / 2 : 0;

  const handleSignUp = async () => {
    setError("");
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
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
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), password, role });
      navigation.replace("CheckYourEmail", { email: email.trim() });
    } catch (err) {
      setError(
        err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Something went wrong"
      );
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
          <View style={[styles.main, { maxWidth: 440 + horizontalPadding * 2, paddingHorizontal: horizontalPadding }]}>
            <FadeInView trigger={replay}>
              <Text style={styles.brand}>StowRack Study</Text>
            </FadeInView>

            <FadeInView trigger={replay} delay={120}>
              <View style={styles.card}>
                <Text style={styles.heading}>Create your account</Text>
                <Text style={styles.subheading}>Get started — it only takes a minute.</Text>

                <View style={[styles.form, { gap: 14 }]}>
                  {/* Role toggle with sliding pill */}
                  <FadeInView trigger={replay} delay={200} distance={14}>
                    <View style={styles.roleTrack} onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>
                      {pillWidth > 0 ? (
                        <Animated.View
                          pointerEvents="none"
                          style={[
                            styles.roleBtnActive,
                            {
                              position: "absolute",
                              top: 4,
                              bottom: 4,
                              left: 4,
                              width: pillWidth,
                              borderRadius: 8,
                              transform: [
                                {
                                  translateX: pillX.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, pillWidth],
                                  }),
                                },
                              ],
                            },
                          ]}
                        />
                      ) : null}
                      {[
                        { key: "student", label: "I am Student" },
                        { key: "teacher", label: "I am Teacher" },
                      ].map((item) => (
                        <TouchableOpacity
                          key={item.key}
                          style={styles.roleBtn}
                          onPress={() => setRole(item.key)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.roleText, role === item.key && styles.roleTextActive]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </FadeInView>

                  <FadeInView trigger={replay} delay={260} distance={14}>
                    <FormInput label="Full Name" placeholder="Enter your name" value={name} onChangeText={setName} />
                  </FadeInView>

                  <FadeInView trigger={replay} delay={320} distance={14}>
                    <FormInput
                      label="Email"
                      placeholder="you@example.com"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      value={email}
                      onChangeText={setEmail}
                    />
                  </FadeInView>

                  <FadeInView trigger={replay} delay={380} distance={14}>
                    <FormInput
                      label="Password"
                      placeholder="At least 6 characters"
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
                  </FadeInView>

                  <FadeInView trigger={replay} delay={440} distance={14}>
                    <FormInput
                      label="Confirm Password"
                      placeholder="Re-enter password"
                      secureTextEntry={!showPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                  </FadeInView>

                  {error ? (
                    <FadeInView trigger={error} duration={300} distance={8}>
                      <View style={styles.errorBox}>
                        <Text style={styles.errorText}>{error}</Text>
                      </View>
                    </FadeInView>
                  ) : null}

                  <FadeInView trigger={replay} delay={500} distance={14} style={{ marginTop: 4 }}>
                    <PressableScale style={styles.primaryBtn} onPress={handleSignUp} disabled={submitting}>
                      {submitting ? (
                        <>
                          <ActivityIndicator color={COLORS.paperRaised} size="small" />
                          <Text style={styles.primaryBtnText}>Creating account...</Text>
                        </>
                      ) : (
                        <Text style={styles.primaryBtnText}>Sign Up</Text>
                      )}
                    </PressableScale>
                  </FadeInView>

                  <View style={styles.switchRow}>
                    <Text style={styles.switchText}>Already have an account?</Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                      <Text style={styles.switchLink}>Log In</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </FadeInView>
          </View>

          <FadeInView trigger={replay} delay={560}>
            <SiteFooter navigation={navigation} />
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
