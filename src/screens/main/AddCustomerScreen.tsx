import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList } from "../../types";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import AppTextInput from "../../components/common/AppTextInput";
import GradientButton from "../../components/common/GradientButton";
import Header from "../../components/common/Header";

type Route = RouteProp<MainStackParamList, "AddCustomer">;

export default function AddCustomerScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { customers, addCustomer, updateCustomer } = useAppStore();

  const existingCustomer = route.params?.customerId
    ? customers.find((c) => c.id === route.params.customerId)
    : null;

  const [form, setForm] = useState({
    name: existingCustomer?.name ?? "",
    email: existingCustomer?.email ?? "",
    phone: existingCustomer?.phone ?? "",
    address: existingCustomer?.address ?? "",
    city: existingCustomer?.city ?? "",
    state: existingCustomer?.state ?? "",
    pincode: existingCustomer?.pincode ?? "",
    gstin: existingCustomer?.gstin ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    else if (!/^\d{10}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = "Enter valid 10-digit phone";
    if (
      form.gstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        form.gstin,
      )
    )
      e.gstin = "Invalid GSTIN format";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      if (existingCustomer) {
        updateCustomer(existingCustomer.id, form);
      } else {
        addCustomer({
          ...form,
          totalPurchases: 0,
          totalAmount: 0,
          avatar: form.name.slice(0, 2).toUpperCase(),
        } as any);
      }
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const isEdit = !!existingCustomer;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />
      <Header title={isEdit ? "Edit Customer" : "New Customer"} showBack />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Basic info */}
        <Animated.View entering={FadeInDown.springify()} style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <View style={styles.card}>
            <AppTextInput
              label="Full Name / Company"
              placeholder="e.g. Aryan Industries"
              value={form.name}
              onChangeText={set("name")}
              error={errors.name}
              leftIcon={
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
            <AppTextInput
              label="Email Address"
              placeholder="contact@company.com"
              value={form.email}
              onChangeText={set("email")}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={
                <Ionicons
                  name="mail-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
            <AppTextInput
              label="Phone Number"
              placeholder="9876543210"
              value={form.phone}
              onChangeText={set("phone")}
              error={errors.phone}
              keyboardType="phone-pad"
              leftIcon={
                <Ionicons
                  name="call-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
          </View>
        </Animated.View>

        {/* Address */}
        <Animated.View
          entering={FadeInDown.delay(80).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Address</Text>
          <View style={styles.card}>
            <AppTextInput
              label="Street Address"
              placeholder="123 Main Street"
              value={form.address}
              onChangeText={set("address")}
              leftIcon={
                <Ionicons
                  name="home-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <AppTextInput
                  label="City"
                  placeholder="Mumbai"
                  value={form.city}
                  onChangeText={set("city")}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppTextInput
                  label="Pincode"
                  placeholder="400001"
                  value={form.pincode}
                  onChangeText={set("pincode")}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <AppTextInput
              label="State"
              placeholder="Maharashtra"
              value={form.state}
              onChangeText={set("state")}
              leftIcon={
                <Ionicons
                  name="map-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
          </View>
        </Animated.View>

        {/* Tax info */}
        <Animated.View
          entering={FadeInDown.delay(160).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Tax Details (Optional)</Text>
          <View style={styles.card}>
            <AppTextInput
              label="GSTIN"
              placeholder="29ABCDE1234F1Z5"
              value={form.gstin}
              onChangeText={set("gstin")}
              error={errors.gstin}
              autoCapitalize="characters"
              leftIcon={
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
          </View>
        </Animated.View>

        <GradientButton
          title={isEdit ? "Update Customer" : "Save Customer"}
          onPress={handleSave}
          loading={loading}
          icon={
            <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
          }
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  content: { padding: SPACING.base, paddingBottom: 40, gap: SPACING.xl },
  section: { gap: SPACING.sm },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "700",
    letterSpacing: 1,
  },
  card: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    padding: SPACING.base,
    gap: SPACING.md,
  },
  row: { flexDirection: "row", gap: SPACING.md },
});
