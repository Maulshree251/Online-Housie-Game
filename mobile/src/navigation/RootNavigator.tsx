import React, { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { VerifyEmailScreen } from "../screens/auth/VerifyEmailScreen";
import { GameScreen } from "../screens/game/GameScreen";
import { HistoryDetailScreen } from "../screens/history/HistoryDetailScreen";
import { HistoryScreen } from "../screens/history/HistoryScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { NewPasswordScreen } from "../screens/settings/NewPasswordScreen";
import { SettingsScreen } from "../screens/settings/SettingsScreen";
import { VerifyPasswordScreen } from "../screens/settings/VerifyPasswordScreen";

const AuthStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HistoryStackNavigator() {
  const { colors } = useTheme();
  return (
    <HistoryStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
      }}
    >
      <HistoryStack.Screen
        name="HistoryList"
        component={HistoryScreen}
        options={{ headerShown: false }}
      />
      <HistoryStack.Screen
        name="HistoryDetail"
        component={HistoryDetailScreen}
        options={{ title: "Game Details" }}
      />
    </HistoryStack.Navigator>
  );
}

function SettingsStackNavigator() {
  const { colors } = useTheme();
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
      }}
    >
      <SettingsStack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ title: "Settings" }}
      />
      <SettingsStack.Screen
        name="VerifyPassword"
        component={VerifyPasswordScreen}
        options={{ title: "Change Password" }}
      />
      <SettingsStack.Screen
        name="NewPassword"
        component={NewPasswordScreen}
        options={{ title: "New Password" }}
      />
    </SettingsStack.Navigator>
  );
}

function MainTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.electric,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const icon =
            route.name === "Play"
              ? "ticket"
              : route.name === "History"
                ? "book"
                : route.name === "Profile"
                  ? "person"
                  : "settings";
          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Play"
        component={GameScreen}
        options={{ title: "TambolaNight" }}
      />
      <Tab.Screen
        name="History"
        component={HistoryStackNavigator}
        options={{ title: "History Book", headerShown: false }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStackNavigator}
        options={{ title: "Settings", headerShown: false }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { user, isLoading } = useAuth();
  const { mode, colors } = useTheme();

  const navTheme = useMemo(() => {
    const base = mode === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.bg,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.primary,
      },
    };
  }, [mode, colors]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {user ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
          }}
        >
          <AuthStack.Screen
            name="Login"
            options={{ headerShown: false }}
          >
            {(props) => {
              const params = (props.route.params ?? {}) as {
                email?: string;
                verified?: boolean;
              };
              return (
                <LoginScreen
                  {...props}
                  key={`${params.email ?? ""}:${params.verified ? "1" : "0"}`}
                />
              );
            }}
          </AuthStack.Screen>
          <AuthStack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: "Create Account" }}
          />
          <AuthStack.Screen
            name="VerifyEmail"
            component={VerifyEmailScreen}
            options={{ title: "Verify Email" }}
          />
          <AuthStack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ title: "Reset Password" }}
          />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
