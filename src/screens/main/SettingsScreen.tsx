import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import AppTextInput from "../../components/common/AppTextInput";
import GradientButton from "../../components/common/GradientButton";

type Section = "business" | "invoice" | "bank" | null;

export default function SettingsScreen() {
  const { settings, updateSettings, updateBusinessInfo, toggleTheme, logout } =
    useAppStore();
  const [expanded, setExpanded] = useState<Section>("business");
  const [saving, setSaving] = useState(false);

  const [business, setBusiness] = useState({ ...settings.businessInfo });
  const [invoicePrefix, setInvoicePrefix] = useState(settings.invoicePrefix);
  const [currency, setCurrency] = useState(settings.currencySymbol);

  const toggle = (sec: Section) =>
    setExpanded((prev) => (prev === sec ? null : sec));

  const setBiz = (key: string) => (val: string) =>
    setBusiness((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      updateBusinessInfo(business);
      updateSettings({ invoicePrefix, currencySymbol: currency });
      Alert.alert("Saved", "Settings updated successfully!");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />

      {/* Header */}
      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSub}>
          Manage your business & app preferences
        </Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Business Info */}
        <Animated.View entering={FadeInDown.springify()}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => toggle("business")}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[
                  styles.sectionIcon,
                  { backgroundColor: COLORS.primary + "22" },
                ]}
              >
                <Ionicons
                  name="business-outline"
                  size={16}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.sectionTitle}>Business Information</Text>
            </View>
            <Ionicons
              name={expanded === "business" ? "chevron-up" : "chevron-down"}
              size={16}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          {expanded === "business" && (
            <View style={styles.sectionBody}>
              <AppTextInput
                label="Business Name"
                value={business.name}
                onChangeText={setBiz("name")}
              />
              <AppTextInput
                label="GSTIN"
                value={business.gstin ?? ""}
                onChangeText={setBiz("gstin")}
                autoCapitalize="characters"
              />
              <AppTextInput
                label="Email"
                value={business.email ?? ""}
                onChangeText={setBiz("email")}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <AppTextInput
                label="Phone"
                value={business.phone ?? ""}
                onChangeText={setBiz("phone")}
                keyboardType="phone-pad"
              />
              <AppTextInput
                label="Address"
                value={business.address ?? ""}
                onChangeText={setBiz("address")}
              />
              <AppTextInput
                label="City"
                value={business.city ?? ""}
                onChangeText={setBiz("city")}
              />
              <AppTextInput
                label="State"
                value={business.state ?? ""}
                onChangeText={setBiz("state")}
              />
              <AppTextInput
                label="PAN Number"
                value={business.panNumber ?? ""}
                onChangeText={setBiz("panNumber")}
                autoCapitalize="characters"
              />
            </View>
          )}
        </Animated.View>

        {/* Invoice Settings */}
        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => toggle("invoice")}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[styles.sectionIcon, { backgroundColor: "#8B5CF622" }]}
              >
                <Ionicons name="receipt-outline" size={16} color="#8B5CF6" />
              </View>
              <Text style={styles.sectionTitle}>Invoice Settings</Text>
            </View>
            <Ionicons
              name={expanded === "invoice" ? "chevron-up" : "chevron-down"}
              size={16}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          {expanded === "invoice" && (
            <View style={styles.sectionBody}>
              <AppTextInput
                label="Invoice Prefix"
                value={invoicePrefix}
                onChangeText={setInvoicePrefix}
                placeholder="e.g. INV-"
                leftIcon={
                  <Ionicons
                    name="code-outline"
                    size={16}
                    color={COLORS.textMuted}
                  />
                }
              />
              <AppTextInput
                label="Currency Symbol"
                value={currency}
                onChangeText={setCurrency}
                placeholder="e.g. ₹"
                leftIcon={
                  <Ionicons
                    name="pricetag-outline"
                    size={16}
                    color={COLORS.textMuted}
                  />
                }
              />
            </View>
          )}
        </Animated.View>

        {/* Bank Details */}
        <Animated.View entering={FadeInDown.delay(120).springify()}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => toggle("bank")}
          >
            <View style={styles.sectionHeaderLeft}>
              <View
                style={[styles.sectionIcon, { backgroundColor: "#10B98122" }]}
              >
                <Ionicons name="card-outline" size={16} color="#10B981" />
              </View>
              <Text style={styles.sectionTitle}>Bank Details</Text>
            </View>
            <Ionicons
              name={expanded === "bank" ? "chevron-up" : "chevron-down"}
              size={16}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          {expanded === "bank" && (
            <View style={styles.sectionBody}>
              <AppTextInput
                label="Bank Name"
                value={business.bankName ?? ""}
                onChangeText={setBiz("bankName")}
                placeholder="e.g. HDFC Bank"
              />
              <AppTextInput
                label="Account Number"
                value={business.bankAccount ?? ""}
                onChangeText={setBiz("bankAccount")}
                keyboardType="numeric"
              />
              <AppTextInput
                label="IFSC Code"
                value={business.bankIfsc ?? ""}
                onChangeText={setBiz("bankIfsc")}
                autoCapitalize="characters"
              />
              <AppTextInput
                label="Account Holder"
                value={business.bankHolder ?? ""}
                onChangeText={setBiz("bankHolder")}
              />
            </View>
          )}
        </Animated.View>

        {/* Appearance */}
        <Animated.View
          entering={FadeInDown.delay(160).springify()}
          style={styles.card}
        >
          <Text style={styles.cardGroupTitle}>Appearance</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View
                style={[styles.sectionIcon, { backgroundColor: "#F59E0B22" }]}
              >
                <Ionicons
                  name={
                    settings.theme === "dark" ? "moon-outline" : "sunny-outline"
                  }
                  size={16}
                  color="#F59E0B"
                />
              </View>
              <View>
                <Text style={styles.rowTitle}>Dark Mode</Text>
                <Text style={styles.rowSub}>
                  Currently {settings.theme === "dark" ? "dark" : "light"}
                </Text>
              </View>
            </View>
            <Switch
              value={settings.theme === "dark"}
              onValueChange={toggleTheme}
              trackColor={{ false: "#374151", true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
        </Animated.View>

        {/* About */}
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={styles.card}
        >
          <Text style={styles.cardGroupTitle}>About</Text>
          {[
            {
              icon: "information-circle-outline",
              label: "App Version",
              value: "1.0.0",
            },
            { icon: "shield-outline", label: "Privacy Policy", value: "" },
            {
              icon: "document-text-outline",
              label: "Terms of Service",
              value: "",
            },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.row, i > 0 && styles.rowBorder]}
            >
              <View style={styles.rowLeft}>
                <View
                  style={[styles.sectionIcon, { backgroundColor: "#1E2940" }]}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={16}
                    color={COLORS.textMuted}
                  />
                </View>
                <Text style={styles.rowTitle}>{item.label}</Text>
              </View>
              {item.value ? (
                <Text style={styles.rowValue}>{item.value}</Text>
              ) : (
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.textMuted}
                />
              )}
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Save button */}
        <GradientButton
          title="Save Settings"
          onPress={handleSave}
          loading={saving}
          icon={<Ionicons name="save-outline" size={18} color="#fff" />}
        />

        {/* Sign out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.base,
  },
  headerTitle: {
    color: "#fff",
    fontSize: FONTS.sizes["2xl"],
    fontWeight: FONTS.weights.bold,
  },
  headerSub: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    marginTop: 4,
  },
  scroll: { padding: SPACING.base, paddingBottom: 60, gap: SPACING.md },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "700" },
  sectionBody: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    gap: SPACING.md,
    marginTop: -SPACING.sm,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  card: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    padding: SPACING.base,
    gap: SPACING.md,
  },
  cardGroupTitle: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "700",
    letterSpacing: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowBorder: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  rowTitle: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "500" },
  rowSub: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  rowValue: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    padding: SPACING.base,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.danger + "44",
    backgroundColor: COLORS.danger + "11",
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: FONTS.sizes.sm,
    fontWeight: "700",
  },
});
