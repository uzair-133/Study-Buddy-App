import React, { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import { LogOut, ShieldCheck, Trash2, User } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import TopBar from "../../components/TopBar";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_URL || "https://stowrack-study.netlify.app/privacy-policy";

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  // Mandatory for Google Play Console compliance
  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your StowRack Study account and cannot be undone. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Permanently",
          style: "destructive",
          onPress: async () => {
            const userId = user?._id || user?.id;
            if (!userId) return;
            setDeleting(true);
            try {
              await api.delete(`/api/user/delete/${userId}`);
              await logout();
              Alert.alert("Account Deleted", "Your account has been permanently removed.");
            } catch (err) {
              Alert.alert("Error", err.response?.data?.message || "Could not delete account.");
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Profile" />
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

        <TouchableOpacity style={styles.menuBtn} onPress={handleLogout}>
          <LogOut size={20} color={COLORS.ink} />
          <Text style={styles.menuText}>Sign Out</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuBtn, styles.dangerBtn]}
          onPress={handleDeleteAccount}
          disabled={deleting}
        >
          {deleting ? (
            <ActivityIndicator size="small" color={COLORS.danger} />
          ) : (
            <Trash2 size={20} color={COLORS.danger} />
          )}
          <Text style={[styles.menuText, { color: COLORS.danger }]}>Delete Account</Text>
        </TouchableOpacity>

        <Text style={styles.version}>StowRack Study v1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flex: 1, padding: SPACING.lg },
  title: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink, marginBottom: SPACING.lg },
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
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  email: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, marginTop: 2 },
  role: { fontFamily: FONTS.sansBold, fontSize: 11, color: COLORS.violet, marginTop: 4 },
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
  dangerBtn: { borderColor: COLORS.dangerTint, backgroundColor: "#FFF5F5" },
  menuText: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  version: { fontFamily: FONTS.sans, textAlign: "center", color: COLORS.inkSoft, fontSize: 12, marginTop: "auto" },
});
