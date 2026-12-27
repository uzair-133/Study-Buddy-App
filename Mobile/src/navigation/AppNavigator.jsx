import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BookOpen, CalendarCheck, Home, Sparkles, User, Users } from "lucide-react-native";

import { useAuth } from "../context/AuthContext";
import { COLORS, FONTS } from "../constants/theme";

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
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.violet,
        tabBarInactiveTintColor: COLORS.inkSoft,
        tabBarLabelStyle: { fontFamily: FONTS.sansSemi, fontSize: 10 },
        tabBarStyle: {
          backgroundColor: COLORS.paperRaised,
          borderTopColor: COLORS.line,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Subjects"
        component={SubjectsStack}
        options={{ tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Classes"
        component={ClassesScreen}
        options={{ tabBarIcon: ({ color, size }) => <Users color={color} size={size} /> }}
      />
      <Tab.Screen
        name="AI Quiz"
        component={QuizScreen}
        options={{ tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Planner"
        component={PlannerScreen}
        options={{ tabBarIcon: ({ color, size }) => <CalendarCheck color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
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
