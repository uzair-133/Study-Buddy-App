import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookOpen, CalendarCheck, Home, Sparkles } from "lucide-react-native";

import { useAuth } from "../context/AuthContext";
import { COLORS, FONTS, SHADOWS } from "../constants/theme";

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
import QuizScreen from "../screens/main/QuizScreen";
import PlannerScreen from "../screens/main/PlannerScreen";
import ProfileScreen from "../screens/main/ProfileScreen";

const AuthStack = createNativeStackNavigator();
const SubjectsStackNav = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function SubjectsStack() {
  return (
    <SubjectsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SubjectsStackNav.Screen name="SubjectsList" component={SubjectsScreen} />
      <SubjectsStackNav.Screen name="SubjectDetail" component={SubjectDetailScreen} />
      <SubjectsStackNav.Screen name="ChapterDetail" component={ChapterDetailScreen} />
    </SubjectsStackNav.Navigator>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 14);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.violet,
        tabBarInactiveTintColor: COLORS.inkSoft,
        tabBarLabelStyle: {
          fontFamily: FONTS.sansSemi,
          fontSize: 11,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: COLORS.paperRaised,
          borderTopWidth: 1,
          borderTopColor: COLORS.line,
          height: 60 + bottomInset,
          paddingTop: 8,
          paddingBottom: bottomInset + 4,
          paddingHorizontal: 8,
          ...SHADOWS.sm,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          tabBarLabel: "Dashboard",
          tabBarIcon: ({ color }) => <Home color={color} size={21} />,
        }}
      />
      <Tab.Screen
        name="Subjects"
        component={SubjectsStack}
        options={{
          tabBarLabel: "Subjects",
          tabBarIcon: ({ color }) => <BookOpen color={color} size={21} />,
        }}
      />
      <Tab.Screen
        name="AI Quiz"
        component={QuizScreen}
        options={{
          tabBarLabel: "AI Quiz",
          tabBarIcon: ({ color }) => <Sparkles color={color} size={21} />,
        }}
      />
      <Tab.Screen
        name="Planner"
        component={PlannerScreen}
        options={{
          tabBarLabel: "Planner",
          tabBarIcon: ({ color }) => <CalendarCheck color={color} size={21} />,
        }}
      />

      {/* Hidden from bottom bar, accessible via Sidebar Drawer */}
      <Tab.Screen
        name="Classes"
        component={ClassesScreen}
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: "none" },
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: "none" },
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.paper }}>
        <ActivityIndicator size="large" color={COLORS.violet} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator initialRouteName="Landing" screenOptions={{ headerShown: false }}>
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
