import React, { useEffect, useRef } from "react";
import {
  Alert,
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BookOpen,
  Calendar,
  CircleQuestionMark,
  LayoutGrid,
  LogOut,
  Search,
  Settings,
  Users,
  X,
  Zap,
} from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { COLORS, FONTS, RADIUS, SHADOWS } from "../constants/theme";

const DRAWER_WIDTH = 285;

// 1-to-1 match of Frontend StudentSideBar / TeacherSideBar mobile drawer
export default function SidebarDrawer({ visible, onClose, navigation, activeRoute = "Home" }) {
  const { user, logout } = useAuth();
  const isTeacher = user?.role === "teacher";

  const slideX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideX, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideX.setValue(-DRAWER_WIDTH);
      backdropOpacity.setValue(0);
    }
  }, [visible, slideX, backdropOpacity]);

  const navItems = [
    { label: "Dashboard", route: "Home", icon: LayoutGrid },
    { label: "My Subject", route: "Subjects", icon: BookOpen },
    { label: isTeacher ? "My Classes" : "Joined Classes", route: "Classes", icon: Users },
    { label: "Study Planner", route: "Planner", icon: Calendar },
    { label: "Quiz Generator", route: "AI Quiz", icon: CircleQuestionMark },
    { label: "Smart Prep", route: "AI Quiz", icon: Zap, key: "smart-prep" },
    { label: "Search", route: "Home", icon: Search, key: "search" },
  ];

  const handleNavigate = (route) => {
    onClose();
    if (navigation && route) {
      navigation.navigate(route);
    }
  };

  const handleLogout = () => {
    onClose();
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: logout },
    ]);
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlayWrap}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View style={[styles.drawer, { transform: [{ translateX: slideX }] }]}>
          <SafeAreaView style={styles.drawerSafe} edges={["top", "bottom"]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.brand}>StowRack Study</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <X size={20} color={COLORS.inkSoft} />
              </TouchableOpacity>
            </View>

            {/* Menu items */}
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = !item.key && activeRoute === item.route;
                return (
                  <TouchableOpacity
                    key={item.key || item.label}
                    style={[styles.navRow, isActive && styles.navRowActive]}
                    onPress={() => handleNavigate(item.route)}
                    activeOpacity={0.75}
                  >
                    <Icon size={19} color={isActive ? COLORS.violet : COLORS.inkSoft} />
                    <Text style={[styles.navText, isActive && styles.navTextActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <Text style={styles.sectionLabel}>ACCOUNT</Text>

              <TouchableOpacity
                style={[styles.navRow, activeRoute === "Profile" && styles.navRowActive]}
                onPress={() => handleNavigate("Profile")}
                activeOpacity={0.75}
              >
                <Settings size={19} color={activeRoute === "Profile" ? COLORS.violet : COLORS.inkSoft} />
                <Text style={[styles.navText, activeRoute === "Profile" && styles.navTextActive]}>
                  Setting
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.navRow} onPress={handleLogout} activeOpacity={0.75}>
                <LogOut size={19} color={COLORS.inkSoft} />
                <Text style={styles.navText}>Logout</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Bottom user card */}
            <TouchableOpacity
              style={styles.userFooter}
              onPress={() => handleNavigate("Profile")}
              activeOpacity={0.8}
            >
              {user?.profileImage ? (
                <Image source={{ uri: user.profileImage }} style={styles.avatarImg} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name || "Student"}
                </Text>
                <Text style={styles.userRole}>
                  {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Student"}
                </Text>
              </View>
            </TouchableOpacity>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayWrap: { flex: 1, flexDirection: "row" },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(36, 27, 58, 0.38)",
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: "100%",
    backgroundColor: COLORS.paperRaised,
    ...SHADOWS.xl,
  },
  drawerSafe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  brand: { fontFamily: FONTS.display, fontSize: 20, color: COLORS.ink },
  closeBtn: { padding: 4 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 14, paddingVertical: 14, gap: 4 },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  navRowActive: { backgroundColor: COLORS.violetTint },
  navText: { fontFamily: FONTS.sansMedium, fontSize: 15, color: COLORS.inkSoft },
  navTextActive: { fontFamily: FONTS.sansSemi, color: COLORS.violet },
  sectionLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.inkSoft,
    paddingHorizontal: 14,
    marginTop: 16,
    marginBottom: 6,
  },
  userFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  avatarImg: { width: 42, height: 42, borderRadius: 21 },
  avatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.violet },
  userName: { fontFamily: FONTS.display, fontSize: 15, color: COLORS.ink },
  userRole: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft, marginTop: 1 },
});
