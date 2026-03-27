import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import { formatCurrency, formatCurrencyCompact } from "../../utils/formatters";
import MiniChart from "../../components/dashboard/MiniChart";

const PERIODS = ["This Month", "Last 3 Months", "This Year"];

export default function ReportsScreen() {
  const { invoices, payments, customers, products, settings } = useAppStore();
  const [period, setPeriod] = useState("This Month");
  const sym = settings.currencySymbol;

  const stats = useMemo(() => {
    const paid = invoices.filter((inv) => inv.status === "paid");
    const pending = invoices.filter(
      (inv) => inv.status === "pending" || inv.status === "overdue",
    );
    const totalRevenue = paid.reduce((s, inv) => s + inv.total, 0);
    const totalPending = pending.reduce((s, inv) => s + inv.total, 0);
    const totalCgst = paid.reduce((s, inv) => s + inv.cgst, 0);
    const totalSgst = paid.reduce((s, inv) => s + inv.sgst, 0);
    const totalIgst = paid.reduce((s, inv) => s + (inv.igst ?? 0), 0);
    const avgInvoice = paid.length > 0 ? totalRevenue / paid.length : 0;

    return {
      totalRevenue,
      totalPending,
      totalCgst,
      totalSgst,
      totalIgst,
      avgInvoice,
      paidCount: paid.length,
    };
  }, [invoices]);

  // Top customers by revenue
  const topCustomers = useMemo(() => {
    const map: Record<
      string,
      { name: string; revenue: number; count: number }
    > = {};
    invoices
      .filter((inv) => inv.status === "paid")
      .forEach((inv) => {
        if (!map[inv.customerId])
          map[inv.customerId] = {
            name: inv.customerName,
            revenue: 0,
            count: 0,
          };
        map[inv.customerId].revenue += inv.total;
        map[inv.customerId].count += 1;
      });
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [invoices]);

  // Top products (by frequency in invoices)
  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> =
      {};
    invoices
      .filter((inv) => inv.status === "paid")
      .forEach((inv) =>
        inv.items.forEach((item) => {
          if (!map[item.productId ?? item.productName]) {
            map[item.productId ?? item.productName] = {
              name: item.productName,
              qty: 0,
              revenue: 0,
            };
          }
          map[item.productId ?? item.productName].qty += item.quantity;
          map[item.productId ?? item.productName].revenue += item.amount;
        }),
      );
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [invoices]);

  // Weekly chart data
  const weeklyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      const dayTotal = invoices
        .filter((inv) => {
          const invDate = new Date(inv.createdAt);
          return (
            inv.status === "paid" && invDate.toDateString() === d.toDateString()
          );
        })
        .reduce((s, inv) => s + inv.total, 0);
      return dayTotal;
    });
  }, [invoices]);

  const statCards = [
    {
      label: "Total Revenue",
      value: formatCurrencyCompact(stats.totalRevenue, sym),
      icon: "trending-up-outline",
      color: "#10B981",
      gradient: COLORS.gradients.success,
    },
    {
      label: "Pending",
      value: formatCurrencyCompact(stats.totalPending, sym),
      icon: "time-outline",
      color: "#F59E0B",
      gradient: COLORS.gradients.warning,
    },
    {
      label: "Paid Invoices",
      value: String(stats.paidCount),
      icon: "checkmark-circle-outline",
      color: COLORS.primary,
      gradient: COLORS.gradients.primary,
    },
    {
      label: "Avg Invoice",
      value: formatCurrencyCompact(stats.avgInvoice, sym),
      icon: "analytics-outline",
      color: "#06B6D4",
      gradient: COLORS.gradients.info,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>
        <Text style={styles.headerSub}>Business analytics overview</Text>

        {/* Period selector */}
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodChip,
                period === p && styles.periodChipActive,
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodText,
                  period === p && styles.periodTextActive,
                ]}
              >
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Stat cards grid */}
        <Animated.View entering={FadeInDown.springify()} style={styles.grid}>
          {statCards.map((card, i) => (
            <LinearGradient
              key={i}
              colors={["#12192B", "#12192B"]}
              style={styles.statCard}
            >
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: card.color + "22" },
                ]}
              >
                <Ionicons
                  name={card.icon as any}
                  size={16}
                  color={card.color}
                />
              </View>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </LinearGradient>
          ))}
        </Animated.View>

        {/* Weekly revenue chart */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Weekly Revenue</Text>
          <View style={styles.card}>
            <MiniChart data={weeklyData} />
          </View>
        </Animated.View>

        {/* GST Summary */}
        <Animated.View
          entering={FadeInDown.delay(160).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>GST Summary</Text>
          <View style={styles.card}>
            {[
              {
                label: "CGST Collected",
                value: stats.totalCgst,
                color: COLORS.primary,
              },
              {
                label: "SGST Collected",
                value: stats.totalSgst,
                color: "#8B5CF6",
              },
              {
                label: "IGST Collected",
                value: stats.totalIgst,
                color: "#06B6D4",
              },
              {
                label: "Total GST",
                value: stats.totalCgst + stats.totalSgst + stats.totalIgst,
                color: "#10B981",
                bold: true,
              },
            ].map((row, i) => (
              <View
                key={i}
                style={[
                  styles.gstRow,
                  i > 0 && styles.gstRowBorder,
                  row.bold && styles.gstRowTotal,
                ]}
              >
                <Text
                  style={[styles.gstLabel, row.bold && styles.gstLabelBold]}
                >
                  {row.label}
                </Text>
                <Text
                  style={[
                    styles.gstValue,
                    { color: row.color },
                    row.bold && styles.gstValueBold,
                  ]}
                >
                  {formatCurrency(row.value, sym)}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Top Customers */}
        <Animated.View
          entering={FadeInDown.delay(220).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Top Customers</Text>
          <View style={styles.card}>
            {topCustomers.length === 0 ? (
              <Text style={styles.emptyText}>No data yet</Text>
            ) : (
              topCustomers.map((c, i) => (
                <View
                  key={i}
                  style={[styles.rankRow, i > 0 && styles.rankRowBorder]}
                >
                  <View style={styles.rankNum}>
                    <Text style={styles.rankNumText}>#{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rankName}>{c.name}</Text>
                    <Text style={styles.rankSub}>{c.count} invoices</Text>
                  </View>
                  <Text style={styles.rankValue}>
                    {formatCurrencyCompact(c.revenue, sym)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </Animated.View>

        {/* Top Products */}
        <Animated.View
          entering={FadeInDown.delay(280).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Top Products</Text>
          <View style={styles.card}>
            {topProducts.length === 0 ? (
              <Text style={styles.emptyText}>No data yet</Text>
            ) : (
              topProducts.map((p, i) => (
                <View
                  key={i}
                  style={[styles.rankRow, i > 0 && styles.rankRowBorder]}
                >
                  <View
                    style={[styles.rankNum, { backgroundColor: "#06B6D422" }]}
                  >
                    <Text style={[styles.rankNumText, { color: "#06B6D4" }]}>
                      #{i + 1}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rankName}>{p.name}</Text>
                    <Text style={styles.rankSub}>Qty: {p.qty}</Text>
                  </View>
                  <Text style={styles.rankValue}>
                    {formatCurrencyCompact(p.revenue, sym)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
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
    marginBottom: SPACING.md,
  },
  periodRow: { flexDirection: "row", gap: SPACING.sm },
  periodChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  periodChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  periodText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "600",
  },
  periodTextActive: { color: "#fff" },
  scroll: { padding: SPACING.base, gap: SPACING.xl, paddingBottom: 100 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.md },
  statCard: {
    width: "47%",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    ...SHADOWS.dark.sm,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { color: "#fff", fontSize: FONTS.sizes.xl, fontWeight: "800" },
  statLabel: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs },
  section: { gap: SPACING.md },
  sectionTitle: {
    color: "#fff",
    fontSize: FONTS.sizes.base,
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    overflow: "hidden",
  },
  gstRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: SPACING.base,
  },
  gstRowBorder: { borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  gstRowTotal: { backgroundColor: "rgba(255,255,255,0.03)" },
  gstLabel: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm },
  gstLabelBold: { color: "#fff", fontWeight: "700" },
  gstValue: { fontSize: FONTS.sizes.sm, fontWeight: "600" },
  gstValueBold: { fontSize: FONTS.sizes.base, fontWeight: "800" },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    padding: SPACING.base,
  },
  rankRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  rankNum: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primary + "22",
    alignItems: "center",
    justifyContent: "center",
  },
  rankNumText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: "800",
  },
  rankName: { color: "#fff", fontSize: FONTS.sizes.sm, fontWeight: "600" },
  rankSub: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs, marginTop: 2 },
  rankValue: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: "700",
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    padding: SPACING.base,
  },
});
