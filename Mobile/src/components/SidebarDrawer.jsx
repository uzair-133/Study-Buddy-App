import React, { useEffect, useRef } from "react";
import {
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
  useWindowDimensions,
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
import { useToast } from "../context/ToastContext";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

// 1-to-1 match of Frontend StudentSideBar / TeacherSideBar mobile drawer (w-64 = 256px)
export default function SidebarDrawer({ visible, onClose, navigation, activeRoute = "Home" }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(256, Math.round(width * 0.78));
  const isTeacher = user?.role === "teacher";

  const slideX = useRef(new Animated.Value(-260)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      slideX.setValue(-drawerWidth);
      Animated.parallel([
        Animated.timing(slideX, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideX.setValue(-drawerWidth);
      backdropOpacity.setValue(0);
    }
  }, [visible, drawerWidth, slideX, backdropOpacity]);

  const navItems = [
    { label: "Dashboard", route: "Home", icon: LayoutGrid },
    { label: "My Subject", route: "Subjects", icon: BookOpen },
    { label: isTeacher ? "My Classes" : "Joined Classes", route: "Classes", icon: Users },
    { label: "Study Planner", route: "Planner", icon: Calendar },
    { label: "Quiz Generator", route: "AI Quiz", icon: CircleQuestionMark },
    { label: "Smart Prep", route: "SmartPrep", icon: Zap },
    { label: "Search", route: "Search", icon: Search },
  ];

  const handleNavigate = (route) => {
    onClose();
    if (navigation && route) {
      if (route === "Subjects") {
        navigation.navigate("Subjects", { screen: "SubjectsList" });
      } else if (route === "Classes") {
        navigation.navigate("Classes", { screen: "ClassesList" });
      } else {
        navigation.navigate(route);
      }
    }
  };

  const handleLogout = () => {
    onClose();
    setTimeout(() => {
      toast.confirm({
        title: "Log Out",
        message: "Are you sure you want to log out of StowRack Study?",
        confirmText: "Log Out",
        cancelText: "Cancel",
        variant: "logout",
        onConfirm: async () => {
          await logout();
          toast.success("Logged out successfully!");
        },
      });
    }, 90);
  };

  const initial = (user?.name || "U").charAt(0).toUpperCase();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlayWrap}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[styles.drawer, { width: drawerWidth, transform: [{ translateX: slideX }] }]}
        >
          <SafeAreaView style={styles.drawerSafe} edges={["top", "bottom"]}>
            {/* Header matching Landing brand logo + StudentSideBar */}
            <View style={styles.header}>
              <View style={styles.logoRow}>
                <View style={styles.logoBadge}>
                  <BookOpen size={15} color={COLORS.paperRaised} />
                </View>
                <Text style={styles.brand}>StowRack Study</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <X size={18} color={COLORS.inkSoft} />
              </TouchableOpacity>
            </View>

            {/* Menu items matching px-3 py-2 gap-2.5 text-sm font-semibold */}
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
                    <Icon size={17} color={isActive ? COLORS.violet : COLORS.inkSoft} />
                    <Text
                      style={[styles.navText, isActive && styles.navTextActive]}
                      numberOfLines={1}
                    >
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
                <Settings size={17} color={activeRoute === "Profile" ? COLORS.violet : COLORS.inkSoft} />
                <Text style={[styles.navText, activeRoute === "Profile" && styles.navTextActive]}>
                  Setting
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.navRow} onPress={handleLogout} activeOpacity={0.75}>
                <LogOut size={17} color={COLORS.inkSoft} />
                <Text style={styles.navText}>Logout</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Bottom user card matching w-9 h-9 avatar + text-sm name + text-xs role */}
            <TouchableOpacity
              style={styles.userFooter}
              onPress={() => handleNavigate("Profile")}
              activeOpacity={0.8}
            >
              {user?.profileImage ? (
                <Image source={{ uri: user.profileImage }} style={styles.avatarImg} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>{initial}</Text>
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
    backgroundColor: "rgba(0, 0, 0, 0.38)",
  },
  drawer: {
    height: "100%",
    backgroundColor: COLORS.paperRaised,
    paddingHorizontal: 14,
    paddingVertical: 6,
    ...SHADOWS.xl,
  },
  drawerSafe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.xs,
  },
  brand: { fontFamily: FONTS.display, fontSize: fs(17), color: COLORS.ink },
  closeBtn: { padding: 4 },
  scroll: { flex: 1 },
  scrollContent: { paddingTop: 12, paddingBottom: 12, gap: 2 },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
  },
  navRowActive: { backgroundColor: COLORS.violetTint },
  navText: { fontFamily: FONTS.sansSemi, fontSize: fs(13.5), color: COLORS.inkSoft },
  navTextActive: { fontFamily: FONTS.sansBold, color: COLORS.violet },
  sectionLabel: {
    fontFamily: FONTS.sansBold,
    fontSize: fs(11),
    letterSpacing: 0.7,
    color: COLORS.inkSoft,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 4,
  },
  userFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  avatarImg: { width: 34, height: 34, borderRadius: 17 },
  avatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.paperRaised },
  userName: { fontFamily: FONTS.display, fontSize: fs(13.5), color: COLORS.ink },
  userRole: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft },
});
