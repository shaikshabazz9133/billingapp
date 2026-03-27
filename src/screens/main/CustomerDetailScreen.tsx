import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList } from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import {
  formatCurrency,
  formatDate,
  getInitials,
  getAvatarColor,
} from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Header from "../../components/common/Header";

type Nav = StackNavigationProp<MainStackParamList>;
type Route = RouteProp<MainStackParamList, "CustomerDetail">;

export default function CustomerDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { customers, invoices, settings, deleteCustomer } = useAppStore();
  const customer = customers.find((c) => c.id === route.params.customerId);
  const sym = settings.currencySymbol;

  if (!customer) return null;

  const customerInvoices = invoices.filter(
    (inv) => inv.customerId === customer.id,
  );
  const totalRevenue = customerInvoices
    .filter((inv) => inv.status === "paid")
    .reduce((s, inv) => s + inv.total, 0);
  const pending = customerInvoices
    .filter((inv) => inv.status === "pending" || inv.status === "overdue")
    .reduce((s, inv) => s + inv.total, 0);

  const avatarColor = getAvatarColor(customer.name);
  const initials = getInitials(customer.name);

  const handleDelete = () => {
    Alert.alert("Delete Customer", `Remove "${customer.name}" permanently?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteCustomer(customer.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const stats = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue, sym),
      color: "#10B981",
    },
    { label: "Pending", value: formatCurrency(pending, sym), color: "#F59E0B" },
    {
      label: "Invoices",
      value: String(customerInvoices.length),
      color: COLORS.primary,
    },
  ];

  const infoRows = [
    { icon: "call-outline", label: "Phone", value: customer.phone },
    { icon: "mail-outline", label: "Email", value: customer.email },
    {
      icon: "location-outline",
      label: "Address",
      value: `${customer.address}, ${customer.city}, ${customer.state}`,
    },
    customer.gstin
      ? {
          icon: "shield-checkmark-outline",
          label: "GSTIN",
          value: customer.gstin,
        }
      : null,
    customer.panNumber
      ? { icon: "card-outline", label: "PAN", value: customer.panNumber }
      : null,
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Hero header */}
      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.hero}>
        <Header
          title=""
          showBack
          rightActions={[
            {
              icon: "create-outline",
              onPress: () =>
                navigation.navigate("AddCustomer", { customerId: customer.id }),
            },
            {
              icon: "trash-outline",
              onPress: handleDelete,
              color: COLORS.danger,
            },
          ]}
          transparent
        />

        <Animated.View
          entering={FadeInDown.springify()}
          style={styles.avatarSection}
        >
          <View
            style={[styles.avatar, { backgroundColor: avatarColor[0] + "33" }]}
          >
            <Text style={[styles.avatarText, { color: avatarColor[0] }]}>
              {initials}
            </Text>
          </View>
          <Text style={styles.customerName}>{customer.name}</Text>
          <Text style={styles.customerEmail}>{customer.email}</Text>
        </Animated.View>

        {/* Stats */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.statsRow}
        >
          {stats.map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={[styles.statValue, { color: s.color }]}>
                {s.value}
              </Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Contact info */}
        <Animated.View
          entering={FadeInDown.delay(150).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.card}>
            {infoRows.map((row, i) => (
              <View
                key={i}
                style={[styles.infoRow, i > 0 && styles.infoRowBorder]}
              >
                <View style={styles.infoIcon}>
                  <Ionicons
                    name={row.icon as any}
                    size={15}
                    color={COLORS.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>{row.label}</Text>
                  <Text style={styles.infoValue}>{row.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Invoices */}
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={styles.section}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Invoices ({customerInvoices.length})
            </Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("CreateInvoice", {
                  prefillCustomerId: customer.id,
                })
              }
            >
              <Text style={styles.newInvoice}>+ New</Text>
            </TouchableOpacity>
          </View>
          {customerInvoices.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="receipt-outline"
                size={32}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyText}>No invoices yet</Text>
            </View>
          ) : (
            <View style={styles.invoiceList}>
              {customerInvoices.map((inv, i) => (
                <TouchableOpacity
                  key={inv.id}
                  style={[styles.invoiceRow, i > 0 && styles.invoiceRowBorder]}
                  onPress={() =>
                    navigation.navigate("InvoiceDetail", { invoiceId: inv.id })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.invNumber}>{inv.invoiceNumber}</Text>
                    <Text style={styles.invDate}>
                      {formatDate(inv.createdAt)}
                    </Text>
                  </View>
                  <View style={styles.invRight}>
                    <Text style={styles.invAmount}>
                      {formatCurrency(inv.total, sym)}
                    </Text>
                    <Badge status={inv.status} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  hero: { paddingBottom: SPACING.xl },
  avatarSection: {
    alignItems: "center",
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  avatarText: { fontSize: 28, fontWeight: "800" },
  customerName: {
    color: "#fff",
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
  },
  customerEmail: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: SPACING.base,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  statItem: { flex: 1, alignItems: "center", padding: SPACING.md },
  statValue: { fontSize: FONTS.sizes.base, fontWeight: "800" },
  statLabel: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  body: { flex: 1 },
  bodyContent: { padding: SPACING.base, paddingBottom: 100, gap: SPACING.xl },
  section: { gap: SPACING.md },
  sectionTitle: {
    color: "#fff",
    fontSize: FONTS.sizes.base,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  newInvoice: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.md,
    padding: SPACING.base,
  },
  infoRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(99,102,241,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    marginBottom: 2,
  },
  infoValue: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "500" },
  emptyCard: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    alignItems: "center",
    padding: SPACING.xl,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  emptyText: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm },
  invoiceList: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  invoiceRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.base,
  },
  invoiceRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  invNumber: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "600" },
  invDate: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs, marginTop: 2 },
  invRight: { alignItems: "flex-end", gap: 4 },
  invAmount: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: "700",
  },
});
