import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../store/useAppStore";
import { MainTabParamList, MainStackParamList } from "../types";
import { COLORS, BORDER_RADIUS } from "../utils/theme";
import DashboardScreen from "../screens/main/DashboardScreen";
import InvoiceListScreen from "../screens/main/InvoiceListScreen";
import CustomersScreen from "../screens/main/CustomersScreen";
import ProductsScreen from "../screens/main/ProductsScreen";
import SettingsScreen from "../screens/main/SettingsScreen";

const Tab = createBottomTabNavigator<MainTabParamList>();
const { width } = Dimensions.get("window");

function FABButton() {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>();
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate("CreateInvoice", {})}
      activeOpacity={0.85}
      style={styles.fabOuter}
    >
      <LinearGradient
        colors={COLORS.gradients.primary as [string, string]}
        style={styles.fab}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function TabNavigator() {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const insets = useSafeAreaInsets();
  const theme = isDark ? COLORS.dark : COLORS.light;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.cardBorder,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 4,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          letterSpacing: 0.3,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, [string, string]> = {
            Dashboard: ["grid", "grid-outline"],
            Invoices: ["document-text", "document-text-outline"],
            Customers: ["people", "people-outline"],
            Products: ["cube", "cube-outline"],
            Settings: ["settings", "settings-outline"],
          };
          const [active, inactive] = icons[route.name] ?? [
            "help-circle",
            "help-circle-outline",
          ];
          return (
            <View
              style={
                focused
                  ? [styles.activeTab, { backgroundColor: COLORS.primaryGlow }]
                  : styles.inactiveTab
              }
            >
              <Ionicons
                name={(focused ? active : inactive) as any}
                size={focused ? 22 : 20}
                color={color}
              />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Invoices" component={InvoiceListScreen} />
      <Tab.Screen
        name="Customers"
        component={CustomersScreen}
        options={{
          tabBarButton: (props) => (
            <>
              {/* @ts-ignore */}
              <View style={{ flex: 1 }} {...props} />
            </>
          ),
        }}
      />
      <Tab.Screen name="Products" component={ProductsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  activeTab: {
    borderRadius: 10,
    padding: 4,
    paddingHorizontal: 8,
  },
  inactiveTab: {
    padding: 4,
  },
  fabOuter: {
    position: "absolute",
    bottom: 28,
    alignSelf: "center",
    zIndex: 100,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
});
