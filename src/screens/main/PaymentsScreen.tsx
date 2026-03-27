import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList, Payment } from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import { formatCurrency, formatDate } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import EmptyState from "../../components/common/EmptyState";
import Header from "../../components/common/Header";

type Nav = StackNavigationProp<MainStackParamList>;

const TABS = ["All", "Completed", "Pending"] as const;
type Tab = (typeof TABS)[number];

const METHOD_ICONS: Record<string, string> = {
  bank_transfer: "business-outline",
  upi: "phone-portrait-outline",
  cash: "cash-outline",
  cheque: "document-text-outline",
  card: "card-outline",
};

export default function PaymentsScreen() {
  const navigation = useNavigation<Nav>();
  const { payments, invoices, settings, updatePaymentStatus } = useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>("All");
  const sym = settings.currencySymbol;

  const filtered = useMemo(() => {
    if (activeTab === "All") return payments;
    const status = activeTab.toLowerCase() as Payment["status"];
    return payments.filter((p) => p.status === status);
  }, [payments, activeTab]);

  const summary = useMemo(
    () => ({
      total: payments.reduce((s, p) => s + p.amount, 0),
      completed: payments
        .filter((p) => p.status === "completed")
        .reduce((s, p) => s + p.amount, 0),
      pending: payments
        .filter((p) => p.status === "pending")
        .reduce((s, p) => s + p.amount, 0),
    }),
    [payments],
  );

  const getInvoiceNumber = (id: string) =>
    invoices.find((inv) => inv.id === id)?.invoiceNumber ?? id;

  const handleMarkComplete = (payment: Payment) => {
    Alert.alert(
      "Mark as Completed",
      `Confirm payment of ${formatCurrency(payment.amount, sym)}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => updatePaymentStatus(payment.id, "completed"),
        },
      ],
    );
  };

  const renderItem = ({ item, index }: { item: Payment; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate("InvoiceDetail", { invoiceId: item.invoiceId })
        }
        activeOpacity={0.85}
      >
        <View
          style={[
            styles.methodIcon,
            { backgroundColor: COLORS.primary + "22" },
          ]}
        >
          <Ionicons
            name={(METHOD_ICONS[item.method] ?? "wallet-outline") as any}
            size={18}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.invoiceNum}>
            {getInvoiceNumber(item.invoiceId)}
          </Text>
          <Text style={styles.meta}>
            {item.method
              .replace("_", " ")
              .replace(/\b\w/g, (c) => c.toUpperCase())}{" "}
            • {formatDate(item.date)}
          </Text>
          {item.transactionId ? (
            <Text style={styles.ref}>Ref: {item.transactionId}</Text>
          ) : null}
        </View>

        <View style={styles.right}>
          <Text style={styles.amount}>{formatCurrency(item.amount, sym)}</Text>
          <Badge status={item.status as any} />
          {item.status === "pending" ? (
            <TouchableOpacity
              style={styles.completeBtn}
              onPress={() => handleMarkComplete(item)}
            >
              <Text style={styles.completeBtnText}>Mark Done</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.header}>
        <Text style={styles.headerTitle}>Payments</Text>
        <Text style={styles.headerSub}>{payments.length} transactions</Text>

        {/* Summary bar */}
        <View style={styles.summaryRow}>
          {[
            { label: "Total", value: summary.total, color: "#fff" },
            { label: "Received", value: summary.completed, color: "#10B981" },
            { label: "Pending", value: summary.pending, color: "#F59E0B" },
          ].map((s, i) => (
            <View key={i} style={styles.summaryItem}>
              <Text style={[styles.summaryVal, { color: s.color }]}>
                {formatCurrency(s.value, sym)}
              </Text>
              <Text style={styles.summaryLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="wallet-outline"
            title="No payments"
            subtitle={`No ${activeTab.toLowerCase()} payments yet`}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.sm,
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
    marginTop: 2,
    marginBottom: SPACING.base,
  },
  summaryRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: SPACING.md,
    overflow: "hidden",
  },
  summaryItem: { flex: 1, alignItems: "center", padding: SPACING.md },
  summaryVal: { fontSize: FONTS.sizes.sm, fontWeight: "800" },
  summaryLabel: { color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  tabs: { flexDirection: "row", gap: SPACING.sm, marginBottom: SPACING.md },
  tab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "600",
  },
  tabTextActive: { color: "#fff" },
  list: { padding: SPACING.base, gap: SPACING.sm, paddingBottom: 100 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    ...SHADOWS.dark.sm,
  },
  methodIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 3 },
  invoiceNum: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "700" },
  meta: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs },
  ref: { color: COLORS.textMuted, fontSize: 10 },
  right: { alignItems: "flex-end", gap: 4 },
  amount: { color: "#10B981", fontSize: FONTS.sizes.base, fontWeight: "800" },
  completeBtn: {
    backgroundColor: COLORS.primary + "22",
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  completeBtnText: { color: COLORS.primary, fontSize: 10, fontWeight: "700" },
});
