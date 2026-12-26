import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import { LogOut, ShieldCheck, User } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";

const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_URL || "https://stowrack-study.netlify.app/privacy-policy";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Profile & Settings</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <User size={28} color={COLORS.violet} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.name || "User"}</Text>
            <Text style={styles.email}>{user?.email || ""}</Text>
            <Text style={styles.role}>{(user?.role || "student").toUpperCase()}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)}
        >
          <ShieldCheck size={20} color={COLORS.violet} />
          <Text style={styles.menuText}>Privacy Policy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuBtn, styles.logoutBtn]} onPress={handleLogout}>
          <LogOut size={20} color={COLORS.danger} />
          <Text style={[styles.menuText, { color: COLORS.danger }]}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>StowRack Study v1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flex: 1, padding: SPACING.lg },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.ink, marginBottom: SPACING.lg },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 14,
    marginBottom: SPACING.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.violetLight,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 18, fontWeight: "800", color: COLORS.ink },
  email: { fontSize: 13, color: COLORS.inkSoft, marginTop: 2 },
  role: { fontSize: 11, fontWeight: "800", color: COLORS.violet, marginTop: 4 },
  menuBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 12,
  },
  logoutBtn: { borderColor: COLORS.dangerLight },
  menuText: { fontSize: 15, fontWeight: "700", color: COLORS.ink },
  version: { textAlign: "center", color: COLORS.inkSoft, fontSize: 12, marginTop: "auto" },
});
