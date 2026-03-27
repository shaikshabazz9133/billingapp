import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList, Customer } from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import {
  getInitials,
  getAvatarColor,
  formatCurrency,
} from "../../utils/formatters";
import EmptyState from "../../components/common/EmptyState";

type Nav = StackNavigationProp<MainStackParamList>;

export default function CustomersScreen() {
  const navigation = useNavigation<Nav>();
  const { customers, invoices, settings, deleteCustomer } = useAppStore();
  const [query, setQuery] = useState("");
  const sym = settings.currencySymbol;

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return q
      ? customers.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.phone.includes(q),
        )
      : customers;
  }, [customers, query]);

  const getCustomerRevenue = (id: string) =>
    invoices
      .filter((inv) => inv.customerId === id && inv.status === "paid")
      .reduce((sum, inv) => sum + inv.total, 0);

  const getCustomerInvoiceCount = (id: string) =>
    invoices.filter((inv) => inv.customerId === id).length;

  const handleDelete = (customer: Customer) => {
    Alert.alert(
      "Delete Customer",
      `Remove "${customer.name}"? This won't delete associated invoices.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteCustomer(customer.id),
        },
      ],
    );
  };

  const renderItem = ({ item, index }: { item: Customer; index: number }) => {
    const revenue = getCustomerRevenue(item.id);
    const count = getCustomerInvoiceCount(item.id);
    const avatarColor = getAvatarColor(item.name);
    const initials = getInitials(item.name);

    return (
      <Animated.View entering={FadeInDown.delay(index * 60).springify()}>
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            navigation.navigate("CustomerDetail", { customerId: item.id })
          }
          activeOpacity={0.85}
        >
          <View
            style={[styles.avatar, { backgroundColor: avatarColor[0] + "22" }]}
          >
            <Text style={[styles.avatarText, { color: avatarColor[0] }]}>
              {initials}
            </Text>
          </View>

          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {item.email}
            </Text>
            <View style={styles.meta}>
              <View style={styles.metaChip}>
                <Ionicons
                  name="receipt-outline"
                  size={10}
                  color={COLORS.textMuted}
                />
                <Text style={styles.metaText}>{count} invoices</Text>
              </View>
              {item.gstin ? (
                <View style={styles.metaChip}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={10}
                    color="#10B981"
                  />
                  <Text style={[styles.metaText, { color: "#10B981" }]}>
                    GST
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.right}>
            <Text style={styles.revenue}>{formatCurrency(revenue, sym)}</Text>
            <Text style={styles.revenueLabel}>earned</Text>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Customers</Text>
            <Text style={styles.headerSub}>{customers.length} total</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate("AddCustomer", {})}
          >
            <LinearGradient
              colors={COLORS.gradients.primary as [string, string]}
              style={styles.addBtnInner}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search customers..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Ionicons
                name="close-circle"
                size={16}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </LinearGradient>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No customers found"
            subtitle={
              query
                ? "Try a different search term"
                : "Add your first customer to get started"
            }
            actionLabel={query ? undefined : "Add Customer"}
            onAction={
              query ? undefined : () => navigation.navigate("AddCustomer", {})
            }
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
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.base,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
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
  },
  addBtn: { borderRadius: BORDER_RADIUS.md, overflow: "hidden" },
  addBtnInner: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  searchInput: { flex: 1, color: "#fff", fontSize: FONTS.sizes.sm },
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.bold },
  info: { flex: 1, gap: 3 },
  name: { color: "#fff", fontSize: FONTS.sizes.base, fontWeight: "600" },
  email: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs },
  meta: { flexDirection: "row", gap: SPACING.sm, marginTop: 4 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  metaText: { color: COLORS.textMuted, fontSize: 10 },
  right: { alignItems: "flex-end", gap: 2 },
  revenue: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: "700",
  },
  revenueLabel: { color: COLORS.textMuted, fontSize: 10 },
  deleteBtn: { marginTop: 6 },
});
