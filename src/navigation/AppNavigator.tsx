import React from "react";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useAppStore } from "../store/useAppStore";
import { RootStackParamList } from "../types";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { isAuthenticated, settings } = useAppStore();
  const isDark = settings.theme === "dark";

  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: "#0A0E1A",
          card: "#0F1629",
          text: "#F9FAFB",
          border: "rgba(255,255,255,0.08)",
          primary: "#6366F1",
          notification: "#EF4444",
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: "#F8FAFF",
          card: "#FFFFFF",
          text: "#111827",
          border: "rgba(0,0,0,0.06)",
          primary: "#6366F1",
          notification: "#EF4444",
        },
      };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
