import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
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
  formatCurrencyCompact,
  formatDate,
} from "../../utils/formatters";
import InvoiceCard from "../../components/invoice/InvoiceCard";
import MiniChart from "../../components/dashboard/MiniChart";

const { width } = Dimensions.get("window");
type Nav = StackNavigationProp<MainStackParamList>;

interface StatCardProps {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: string[];
  index: number;
  subtitle?: string;
}

function StatCard({
  label,
  value,
  icon,
  gradient,
  index,
  subtitle,
}: StatCardProps) {
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(index * 100, withSpring(1, { damping: 12 }));
    opacity.value = withDelay(index * 100, withTiming(1, { duration: 400 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{ flex: 1 }, style]}>
      <LinearGradient
        colors={gradient as [string, string]}
        style={styles.statCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statIcon}>
          <Ionicons name={icon} size={18} color="rgba(255,255,255,0.9)" />
        </View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
        {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { settings, invoices, customers, getDashboardStats, logout } =
    useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const shadow = isDark ? SHADOWS.dark : SHADOWS.light;
  const stats = getDashboardStats();
  const sym = settings.currencySymbol;
  const [refreshing, setRefreshing] = React.useState(false);

  const recentInvoices = invoices.slice(0, 5);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <LinearGradient
          colors={
            isDark
              ? (COLORS.gradients.darkCard as [string, string])
              : ([COLORS.primary, COLORS.primaryDark] as [string, string])
          }
          style={[
            styles.headerBg,
            { paddingTop: insets.top + 16, paddingBottom: 80 },
          ]}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Good Morning 👋</Text>
              <Text style={styles.businessName}>
                {settings.businessInfo.name}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate("Payments")}
                style={styles.headerBtn}
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color="rgba(255,255,255,0.9)"
                />
                {stats.pendingCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>
                      {stats.pendingCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={logout} style={styles.headerBtn}>
                <Ionicons
                  name="log-out-outline"
                  size={20}
                  color="rgba(255,255,255,0.9)"
                />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* Revenue Card - floats over header */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.revenueCardWrap}
        >
          <LinearGradient
            colors={COLORS.gradients.revenue as [string, string]}
            style={styles.revenueCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Pattern */}
            <View style={styles.patternCircle1} />
            <View style={styles.patternCircle2} />

            <View style={styles.revRow}>
              <View>
                <Text style={styles.revLabel}>Total Revenue</Text>
                <Text style={styles.revAmount}>
                  {formatCurrency(stats.totalRevenue, sym)}
                </Text>
                <View style={styles.revGrowthRow}>
                  <Ionicons name="trending-up" size={14} color="#6EE7B7" />
                  <Text style={styles.revGrowth}>+18.5% this month</Text>
                </View>
              </View>
              <MiniChart
                data={stats.weeklyData}
                gradient={["rgba(255,255,255,0.6)", "rgba(255,255,255,0.2)"]}
              />
            </View>

            {/* Sub stats */}
            <View
              style={[
                styles.revSubRow,
                { borderTopColor: "rgba(255,255,255,0.15)" },
              ]}
            >
              <View style={styles.revSubItem}>
                <Text style={styles.revSubValue}>{stats.paidCount}</Text>
                <Text style={styles.revSubLabel}>Paid</Text>
              </View>
              <View style={styles.revSubDivider} />
              <View style={styles.revSubItem}>
                <Text style={[styles.revSubValue, { color: "#FCD34D" }]}>
                  {stats.pendingCount}
                </Text>
                <Text style={styles.revSubLabel}>Pending</Text>
              </View>
              <View style={styles.revSubDivider} />
              <View style={styles.revSubItem}>
                <Text style={[styles.revSubValue, { color: "#FCA5A5" }]}>
                  {stats.overdueCount}
                </Text>
                <Text style={styles.revSubLabel}>Overdue</Text>
              </View>
              <View style={styles.revSubDivider} />
              <View style={styles.revSubItem}>
                <Text style={styles.revSubValue}>{stats.totalInvoices}</Text>
                <Text style={styles.revSubLabel}>Total</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.body}>
          {/* Stat cards row */}
          <View style={styles.statsRow}>
            <StatCard
              label="Pending Amount"
              value={formatCurrencyCompact(stats.pendingAmount, sym)}
              icon="time-outline"
              gradient={COLORS.gradients.warning}
              index={0}
              subtitle={`${stats.pendingCount} invoices`}
            />
            <StatCard
              label="Customers"
              value={String(customers.length)}
              icon="people-outline"
              gradient={COLORS.gradients.ocean}
              index={1}
              subtitle="active clients"
            />
          </View>

          {/* Quick Actions */}
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Quick Actions
            </Text>
            <View style={styles.actionsGrid}>
              {[
                {
                  icon: "document-text-outline" as const,
                  label: "New Invoice",
                  color: COLORS.primary,
                  action: () => navigation.navigate("CreateInvoice", {}),
                },
                {
                  icon: "person-add-outline" as const,
                  label: "Add Customer",
                  color: COLORS.accent,
                  action: () => navigation.navigate("AddCustomer", {}),
                },
                {
                  icon: "cube-outline" as const,
                  label: "Add Product",
                  color: COLORS.success,
                  action: () => navigation.navigate("AddProduct", {}),
                },
                {
                  icon: "bar-chart-outline" as const,
                  label: "Reports",
                  color: COLORS.warning,
                  action: () => navigation.navigate("Reports"),
                },
              ].map((item, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={item.action}
                  style={[
                    styles.actionItem,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.cardBorder,
                    },
                    shadow.sm,
                  ]}
                >
                  <View
                    style={[
                      styles.actionIcon,
                      { backgroundColor: item.color + "20" },
                    ]}
                  >
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={[styles.actionLabel, { color: theme.text }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          {/* Recent Invoices */}
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Recent Invoices
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("TabNavigator")}
              >
                <Text style={[styles.seeAll, { color: COLORS.primary }]}>
                  See all →
                </Text>
              </TouchableOpacity>
            </View>
            {recentInvoices.map((inv, i) => (
              <InvoiceCard
                key={inv.id}
                invoice={inv}
                index={i}
                onPress={() =>
                  navigation.navigate("InvoiceDetail", { invoiceId: inv.id })
                }
                onMarkPaid={() =>
                  useAppStore.getState().markInvoicePaid(inv.id, "upi")
                }
                onDelete={() => useAppStore.getState().deleteInvoice(inv.id)}
              />
            ))}
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBg: {
    paddingHorizontal: SPACING.base,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greeting: {
    fontSize: FONTS.sizes.sm,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 4,
  },
  businessName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: "#fff",
  },
  headerActions: { flexDirection: "row", gap: SPACING.sm },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  notifBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.error,
    alignItems: "center",
    justifyContent: "center",
  },
  notifBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  revenueCardWrap: {
    marginHorizontal: SPACING.base,
    marginTop: -56,
    zIndex: 10,
  },
  revenueCard: {
    borderRadius: BORDER_RADIUS.xxl,
    padding: SPACING.xl,
    overflow: "hidden",
  },
  patternCircle1: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.06)",
    right: -40,
    top: -40,
  },
  patternCircle2: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.04)",
    right: 20,
    bottom: -20,
  },
  revRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  revLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: FONTS.sizes.sm,
    marginBottom: 4,
  },
  revAmount: {
    color: "#fff",
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.extrabold,
    letterSpacing: -1,
  },
  revGrowthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  revGrowth: {
    color: "#6EE7B7",
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.medium,
  },
  revSubRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    marginTop: SPACING.base,
    paddingTop: SPACING.base,
  },
  revSubItem: { flex: 1, alignItems: "center", gap: 3 },
  revSubValue: {
    color: "#fff",
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
  },
  revSubLabel: { color: "rgba(255,255,255,0.6)", fontSize: FONTS.sizes.xs },
  revSubDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    marginHorizontal: 4,
  },
  body: { padding: SPACING.base, paddingTop: SPACING.xl, gap: SPACING.lg },
  statsRow: { flexDirection: "row", gap: SPACING.md },
  statCard: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    gap: 4,
    minHeight: 110,
    overflow: "hidden",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  statValue: {
    color: "#fff",
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.extrabold,
  },
  statLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.medium,
  },
  statSubtitle: { color: "rgba(255,255,255,0.5)", fontSize: 10 },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  seeAll: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.md },
  actionItem: {
    width: (width - SPACING.base * 2 - SPACING.md) / 2,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    alignItems: "center",
    gap: SPACING.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
});
