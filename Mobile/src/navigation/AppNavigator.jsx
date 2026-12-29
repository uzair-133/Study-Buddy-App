import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookOpen, CalendarCheck, Home, Sparkles } from "lucide-react-native";

import { useAuth } from "../context/AuthContext";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

import LandingScreen from "../screens/auth/LandingScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import SignUpScreen from "../screens/auth/SignUpScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
import CheckYourEmailScreen from "../screens/auth/CheckYourEmailScreen";

import DashboardScreen from "../screens/main/DashboardScreen";
import SubjectsScreen from "../screens/main/SubjectsScreen";
import SubjectDetailScreen from "../screens/main/SubjectDetailScreen";
import ChapterDetailScreen from "../screens/main/ChapterDetailScreen";
import ClassesScreen from "../screens/main/ClassesScreen";
import ClassDetailScreen from "../screens/main/ClassDetailScreen";
import QuizScreen from "../screens/main/QuizScreen";
import PlannerScreen from "../screens/main/PlannerScreen";
import ProfileScreen from "../screens/main/ProfileScreen";
import SearchScreen from "../screens/main/SearchScreen";
import SmartPrepScreen from "../screens/main/SmartPrepScreen";

const AuthStack = createNativeStackNavigator();
const SubjectsStackNav = createNativeStackNavigator();
const ClassesStackNav = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const VISIBLE_TABS = [
  { name: "Home", label: "Dashboard", icon: Home },
  { name: "Subjects", label: "Subjects", icon: BookOpen },
  { name: "AI Quiz", label: "AI Quiz", icon: Sparkles },
  { name: "Planner", label: "Planner", icon: CalendarCheck },
];

// Custom bottom tab bar: auto-adapts to Android 3-button nav, gesture bar, and iOS home indicator without clipping text
function CustomTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const activeRouteName = state.routes[state.index]?.name;

  return (
    <View
      style={[
        styles.tabBarWrap,
        {
          paddingBottom: insets.bottom > 0 ? insets.bottom + 6 : 12,
        },
      ]}
    >
      <View style={styles.tabRow}>
        {VISIBLE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isFocused = activeRouteName === tab.name;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: state.routes.find((r) => r.name === tab.name)?.key,
              canPreventDefault: true,
            });
            if (!event.defaultPrevented) {
              if (tab.name === "Subjects") {
                navigation.navigate("Subjects", { screen: "SubjectsList" });
              } else if (!isFocused) {
                navigation.navigate(tab.name);
              }
            }
          };

          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tabItem}
              onPress={onPress}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
            >
              <View style={[styles.iconPill, isFocused && styles.iconPillActive]}>
                <Icon
                  size={20}
                  color={isFocused ? COLORS.violet : COLORS.inkSoft}
                  strokeWidth={isFocused ? 2.2 : 1.9}
                />
              </View>
              <Text
                style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function SubjectsStack() {
  return (
    <SubjectsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SubjectsStackNav.Screen name="SubjectsList" component={SubjectsScreen} />
      <SubjectsStackNav.Screen name="SubjectDetail" component={SubjectDetailScreen} />
      <SubjectsStackNav.Screen name="ChapterDetail" component={ChapterDetailScreen} />
    </SubjectsStackNav.Navigator>
  );
}

function ClassesStack() {
  return (
    <ClassesStackNav.Navigator screenOptions={{ headerShown: false }}>
      <ClassesStackNav.Screen name="ClassesList" component={ClassesScreen} />
      <ClassesStackNav.Screen name="ClassDetail" component={ClassDetailScreen} />
    </ClassesStackNav.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Subjects" component={SubjectsStack} />
      <Tab.Screen name="AI Quiz" component={QuizScreen} />
      <Tab.Screen name="Planner" component={PlannerScreen} />
      {/* Accessible via Sidebar Drawer */}
      <Tab.Screen name="Classes" component={ClassesStack} />
      <Tab.Screen name="SmartPrep" component={SmartPrepScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.violet} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator
          initialRouteName="Landing"
          screenOptions={{ headerShown: false, animation: "none" }}
        >
          <AuthStack.Screen name="Landing" component={LandingScreen} />
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="SignUp" component={SignUpScreen} />
          <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <AuthStack.Screen name="CheckYourEmail" component={CheckYourEmailScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.paper,
  },
  tabBarWrap: {
    backgroundColor: COLORS.paperRaised,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 8,
    paddingHorizontal: 8,
    ...SHADOWS.sm,
  },
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: 3,
  },
  iconPillActive: {
    backgroundColor: COLORS.violetTint,
  },
  tabLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: fs(11),
    lineHeight: fs(15),
    includeFontPadding: false,
    color: COLORS.inkSoft,
  },
  tabLabelActive: {
    fontFamily: FONTS.sansBold,
    color: COLORS.violet,
  },
});
